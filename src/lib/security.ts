import type { QueryExecutor } from "./db";

const ALLOWED_HTTP_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Validates and sanitizes an external or internal URL to prevent javascript:/data:/vbscript: XSS.
 * Permits http:, https:, root-relative paths (/...), and hash anchors (#...).
 */
export function sanitizeHttpUrl(
  raw: unknown,
  fallback = ""
): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // Reject ASCII control characters (CR, LF, TAB, NUL, etc.)
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return fallback;

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  // Allow root-relative paths, but disallow protocol-relative URLs (//evil.com)
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Validates an image URL (http:, https:, or root-relative /... path).
 */
export function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("#")) return "";
  return sanitizeHttpUrl(trimmed, "");
}

/**
 * Strict email validation that rejects header/parameter injection characters (?, &, #, whitespace, control chars).
 */
export function isValidEmail(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const email = raw.trim();
  if (email.length < 3 || email.length > 254) return false;
  if (/[\u0000-\u001F\u007F\s?&#<>]/.test(email)) return false;
  return /^[a-zA-Z0-9.!#$%'*+/=^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    email
  );
}

/**
 * Builds a safe mailto: href, returning "#" if the email is invalid.
 */
export function safeMailtoHref(raw: unknown): string {
  if (!isValidEmail(raw)) return "#";
  return `mailto:${encodeURIComponent(raw.trim())}`;
}

/**
 * Validates an IANA timezone string safely without throwing.
 */
export function isValidTimezone(tz: unknown): tz is string {
  if (typeof tz !== "string" || !tz.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts best-effort client IP from reverse proxy headers for rate limiting & audit logs.
 */
export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

/**
 * Determines whether the incoming request arrived over HTTPS.
 */
export function isSecureRequest(req: Request): boolean {
  if (process.env.NODE_ENV === "production") {
    return true;
  }
  return (
    req.headers.get("x-forwarded-proto") === "https" ||
    req.url.startsWith("https://")
  );
}

/**
 * CSRF defense-in-depth: verifies that the Origin (or Referer) header on state-changing
 * requests matches the request's Host header.
 */
export function verifyOrigin(req: Request): boolean {
  const host =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host")?.trim();

  if (!host) return false;

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }

  // Reject cross-site fetch metadata if explicitly cross-site
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  return true;
}

/**
 * PostgreSQL-backed sliding/fixed window rate limiter (serverless-safe across Vercel instances).
 */
export async function checkRateLimit(
  executor: QueryExecutor,
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  const nextReset = now + windowMs;

  const res = await executor.query<{ count: number; reset_at: string }>(
    `INSERT INTO rate_limits (key, count, reset_at)
     VALUES ($1, 1, $2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE
         WHEN rate_limits.reset_at <= $3 THEN 1
         ELSE rate_limits.count + 1
       END,
       reset_at = CASE
         WHEN rate_limits.reset_at <= $3 THEN $2
         ELSE rate_limits.reset_at
       END
     RETURNING count, reset_at::text`,
    [key, nextReset, now]
  );

  const row = res.rows[0];
  const count = Number(row?.count ?? 1);
  const resetAt = Number(row?.reset_at ?? nextReset);

  // Opportunistic cleanup of expired keys (~5% of calls)
  if (Math.random() < 0.05) {
    executor
      .query("DELETE FROM rate_limits WHERE reset_at <= $1", [now])
      .catch(() => undefined);
  }

  if (count > maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export type VerifiedImageType = {
  mime: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
  ext: ".png" | ".jpg" | ".webp" | ".gif";
};

/**
 * Inspects file magic bytes to verify actual raster image format regardless of client MIME header.
 */
export function detectImageMagicBytes(buf: Buffer): VerifiedImageType | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: "image/png", ext: ".png" };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }

  // GIF: GIF87a or GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return { mime: "image/gif", ext: ".gif" };
  }

  // WEBP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }

  return null;
}

/**
 * Escapes a string value per RFC 6350 / RFC 2426 vCard specification to prevent CRLF/property injection.
 */
export function escapeVCardValue(raw: string): string {
  return raw
    .replace(/[\r\n]+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .trim();
}

/**
 * Emits structured JSON security audit logs (never include passwords, cookies, or secrets).
 */
export function auditLog(
  event: string,
  details: Record<string, unknown> = {}
): void {
  const entry = {
    type: "SECURITY_AUDIT",
    event,
    timestamp: new Date().toISOString(),
    ...details,
  };
  console.info(JSON.stringify(entry));
}
