import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const STATS_COOKIE = "cl_stats";
export const VISITOR_COOKIE = "cl_vid";

export function publishedApp(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export function statsToken(): string {
  return process.env.CHALKLINE_STATS_TOKEN?.trim() ?? "";
}

/** Local preview only. Never open on a published app, and never in production by default. */
export function statsDevOpen(): boolean {
  return (
    !publishedApp() &&
    process.env.NODE_ENV !== "production" &&
    process.env.CHALKLINE_STATS_DEV_OPEN === "1" &&
    statsToken() === ""
  );
}

export function tokenMatches(provided: string, expected: string): boolean {
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

export function statsSessionValue(secret: string): string {
  return createHmac("sha256", secret).update("chalkline-stats-v1").digest("base64url");
}

export function sessionMatches(provided: string, secret: string): boolean {
  const expected = statsSessionValue(secret);
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function logSafe(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  if (/postgres:\/\/|password|DATABASE_URL|CHALKLINE_STATS_TOKEN/i.test(message)) {
    console.error("db error (details redacted)");
    return;
  }
  console.error(message);
}

export function requestIsSecure(request: Request): boolean {
  if (publishedApp()) return true;
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded === "https") return true;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function sameOriginWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}

export function cookieHeader(name: string, value: string, maxAge: number, secure: boolean): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearCookieHeader(name: string, secure: boolean): string {
  const parts = [`${name}=`, "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function readCookie(request: Request, name: string): string {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}
