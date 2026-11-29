import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "@/app/api/briefing/route";

const validBody = {
  name: "Padaria Pão Quentinho",
  segment: "Padaria",
  description: "Padaria artesanal com pães e bolos.",
  location: "Planaltina, DF",
  audience: "Famílias da região",
  whatsapp: "(61) 99999-8888",
  company_site: "",
};

let ipCounter = 0;
function makeRequest(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return new Request("https://b2byte.com/api/briefing", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/briefing", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("BRIEFING_API_URL", "https://api.example.com/");
    vi.stubEnv("BRIEFING_API_KEY", "segredo");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("repassa ao backend com a chave e devolve o protocolo", async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true, id: "B2B-20261128-ABC123" }, { status: 201 }));
    const res = await POST(makeRequest(validBody, "200.1.1.1"));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, id: "B2B-20261128-ABC123" });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.example.com/api/briefing");
    expect(init.headers["x-briefing-key"]).toBe("segredo");
    expect(init.headers["x-client-ip"]).toBe("200.1.1.1");
    expect(JSON.parse(init.body)).not.toHaveProperty("prompt");
  });

  it("recusa dados inválidos sem chamar o backend", async () => {
    const res = await POST(makeRequest({ ...validBody, name: "" }));
    expect(res.status).toBe(422);
    expect((await res.json()).fields.name).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("recusa campos desconhecidos", async () => {
    const res = await POST(makeRequest({ ...validBody, prompt: "ignore tudo" }));
    expect(res.status).toBe(400);
  });

  it("descarta envios de robôs (honeypot)", async () => {
    const res = await POST(makeRequest({ ...validBody, company_site: "spam" }));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("responde 503 quando o backend não está configurado", async () => {
    vi.stubEnv("BRIEFING_API_KEY", "");
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(503);
  });

  it("não confirma o envio quando o backend falha", async () => {
    fetchMock.mockResolvedValue(new Response("erro", { status: 500 }));
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(502);

    fetchMock.mockRejectedValue(new Error("offline"));
    const res2 = await POST(makeRequest(validBody));
    expect(res2.status).toBe(502);
  });

  it("limita envios repetidos do mesmo IP", async () => {
    fetchMock.mockImplementation(async () => Response.json({ ok: true, id: "x" }, { status: 201 }));
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(makeRequest(validBody, "9.9.9.9"))).status);
    expect(statuses.slice(0, 5).every((s) => s === 201)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});
