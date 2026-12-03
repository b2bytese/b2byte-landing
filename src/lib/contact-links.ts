const INSTAGRAM_HANDLE_PATTERN = /^[a-zA-Z0-9._]{1,30}$/;
const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com"]);

export function buildWhatsAppUrl(
  phone?: string | null,
  message?: string
): string | null {
  if (!phone) return null;

  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  const base = `https://wa.me/${digits}`;
  const trimmedMessage = message?.trim();
  if (!trimmedMessage) {
    return base;
  }

  return `${base}?text=${encodeURIComponent(trimmedMessage)}`;
}

export function resolveInstagramUrl(raw?: string | null): string | null {
  const cleaned = raw?.trim();
  if (!cleaned) return null;

  if (!cleaned.includes("://") && !cleaned.includes(":")) {
    const candidate = cleaned.replace(/^@+/, "").replace(/^\/+|\/+$/g, "");
    if (!INSTAGRAM_HANDLE_PATTERN.test(candidate)) {
      return null;
    }
    return `https://www.instagram.com/${candidate}/`;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") {
      return null;
    }
    if (!INSTAGRAM_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    const [segment] = parsed.pathname.split("/").filter(Boolean);
    if (!segment || !INSTAGRAM_HANDLE_PATTERN.test(segment)) {
      return null;
    }
    return `https://www.instagram.com/${segment}/`;
  } catch {
    return null;
  }
}

export function formatInstagramHandle(
  raw?: string | null,
  fallback = "@b2byte.se"
): string {
  const url = resolveInstagramUrl(raw);
  if (!url) return fallback;

  const parsed = new URL(url);
  const [segment] = parsed.pathname.split("/").filter(Boolean);
  return segment ? `@${segment}` : fallback;
}

export function resolveNonEmptyString(
  raw: string | null | undefined,
  fallback: string
): string {
  const cleaned = raw?.trim();
  return cleaned ? cleaned : fallback;
}

export function resolveInstagramTarget(
  rawUrl?: string | null,
  rawHandle?: string | null,
  defaultHandle = "@b2byte.se"
): { href: string; handle: string } {
  const defaultHref =
    resolveInstagramUrl(defaultHandle) ?? "https://www.instagram.com/b2byte.se/";
  const resolvedHref =
    resolveInstagramUrl(rawUrl) ??
    resolveInstagramUrl(rawHandle) ??
    defaultHref;

  return {
    href: resolvedHref,
    handle: formatInstagramHandle(resolvedHref, defaultHandle),
  };
}
