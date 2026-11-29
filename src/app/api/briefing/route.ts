import { NextResponse } from "next/server";
import { parseBriefingPayload, validateBriefing } from "@/lib/briefing";
import { createRateLimiter, extractClientIp } from "@/lib/rate-limit";

/**
 * Recebe o briefing do formulário /briefing e repassa ao backend
 * (b2bytese/b2byte-briefing, hospedado no Render).
 *
 * O navegador só fala com esta rota. A URL e a chave do backend ficam em
 * variáveis de ambiente do servidor, e o prompt é montado apenas no backend.
 *
 * BRIEFING_API_URL  ex.: https://b2byte-briefing-api.onrender.com
 * BRIEFING_API_KEY  segredo compartilhado com o backend (API_KEY lá)
 */

const MAX_PAYLOAD_BYTES = 16_000;
// O backend no plano free do Render "dorme" sem uso e leva até ~50 s para acordar.
const UPSTREAM_TIMEOUT_MS = 55_000;

export const maxDuration = 60;

const briefingRateLimiter = createRateLimiter({
  windowMs: 10 * 60_000,
  limit: 5,
  maxEntries: 1_000,
});

function fail(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error, ...extra }, { status });
}

export async function POST(request: Request) {
  const contentLength = Number.parseInt(request.headers.get("content-length") ?? "", 10);
  if (!Number.isNaN(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
    return fail(413, "payload_too_large");
  }

  const ip = extractClientIp(request.headers);
  if (!briefingRateLimiter.check(ip)) {
    return fail(429, "rate_limited");
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return fail(400, "invalid_json");
  }
  if (Buffer.byteLength(rawBody, "utf8") > MAX_PAYLOAD_BYTES) {
    return fail(413, "payload_too_large");
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return fail(400, "invalid_json");
  }

  const parsed = parseBriefingPayload(body);
  if (!parsed) return fail(400, "invalid_json");

  // Honeypot preenchido: responde como sucesso e descarta.
  if (parsed.honeypot) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const fields = validateBriefing(parsed.data);
  if (Object.keys(fields).length > 0) {
    return fail(422, "validation", { fields });
  }

  const apiUrl = process.env.BRIEFING_API_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.BRIEFING_API_KEY?.trim();
  if (!apiUrl || !apiKey) {
    console.error("[briefing/route] BRIEFING_API_URL ou BRIEFING_API_KEY não configurados");
    return fail(503, "unavailable");
  }

  try {
    const upstream = await fetch(`${apiUrl}/api/briefing`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "x-briefing-key": apiKey,
        "x-client-ip": ip,
      },
      body: JSON.stringify({ ...parsed.data, company_site: "" }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });

    let result: unknown = null;
    try {
      result = await upstream.json();
    } catch {
      // corpo inválido é tratado abaixo
    }
    const payload = (result ?? {}) as { ok?: unknown; id?: unknown; fields?: unknown };

    if (upstream.ok && payload.ok === true) {
      return NextResponse.json(
        { ok: true, id: typeof payload.id === "string" ? payload.id : undefined },
        { status: 201 }
      );
    }
    if (upstream.status === 422 && payload.fields && typeof payload.fields === "object") {
      return fail(422, "validation", { fields: payload.fields });
    }
    if (upstream.status === 429) return fail(429, "rate_limited");

    console.error("[briefing/route] backend respondeu", upstream.status);
    return fail(502, "upstream_error");
  } catch (err) {
    console.error("[briefing/route] falha ao contatar o backend:", err);
    return fail(502, "upstream_unreachable");
  }
}
