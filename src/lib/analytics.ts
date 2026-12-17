import { createHash, randomBytes } from "node:crypto";
import { getArticles, publicPaths } from "./articles";
import { sql } from "./db";
import { VISITOR_COOKIE, logSafe } from "./guard";

const DEVICES = new Set(["mobile", "tablet", "desktop", "bot", "unknown"]);

export type Device = "mobile" | "tablet" | "desktop" | "bot" | "unknown";

let pathCache: { at: number; paths: Set<string> } | null = null;

export async function allowedPaths(): Promise<Set<string>> {
  const now = Date.now();
  if (pathCache && now - pathCache.at < 60_000) return pathCache.paths;
  const articles = await getArticles();
  const paths = new Set(publicPaths(articles));
  pathCache = { at: now, paths };
  return paths;
}

export function deviceFromUserAgent(userAgent: string): Device {
  const ua = userAgent.toLowerCase();
  if (!ua) return "unknown";
  if (/(bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora link|whatsapp|telegram)/.test(ua)) {
    return "bot";
  }
  if (ua.includes("ipad") || ua.includes("tablet") || (ua.includes("android") && !ua.includes("mobile"))) {
    return "tablet";
  }
  if (ua.includes("mobi") || ua.includes("iphone") || ua.includes("ipod") || ua.includes("android")) {
    return "mobile";
  }
  return "desktop";
}

export function countryFromHeaders(request: Request): string | null {
  const names = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country", "x-country-code"];
  for (const name of names) {
    const value = request.headers.get(name)?.trim().toUpperCase() ?? "";
    if (/^[A-Z]{2}$/.test(value) && value !== "XX" && value !== "T1") return value;
  }
  return null;
}

export function referrerDomain(raw: string, request: Request): string | null {
  if (!raw || raw.length > 500) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  if (!/^[a-z0-9.-]+$/.test(host) || host.length > 253 || !host.includes(".")) return null;
  if (host === "localhost" || host.endsWith(".local")) return null;

  const originHeader = request.headers.get("origin");
  if (originHeader) {
    try {
      const originHost = new URL(originHeader).hostname.toLowerCase().replace(/^www\./, "");
      if (originHost === host) return null;
    } catch {
      // Ignore a malformed Origin. The domain itself is still only a hostname.
    }
  }
  return host;
}

function utcDay(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

async function pepper(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_kv where key = $1", ["visitor_pepper"]);
  if (existing[0]?.value) return existing[0].value;
  const created = randomBytes(32).toString("hex");
  await sql("insert into app_kv (key, value) values ($1, $2) on conflict (key) do nothing", [
    "visitor_pepper",
    created,
  ]);
  const stored = await sql<{ value: string }>("select value from app_kv where key = $1", ["visitor_pepper"]);
  if (!stored[0]?.value) throw new Error("visitor pepper missing");
  return stored[0].value;
}

export function visitorHash(pepperValue: string, visitorId: string): string {
  return createHash("sha256").update(`${pepperValue}:${visitorId}`).digest("hex");
}

export function validVisitorId(value: string): boolean {
  return /^[a-f0-9]{32}$/.test(value);
}

export function newVisitorId(): string {
  return randomBytes(16).toString("hex");
}

export async function recordPageview(input: {
  path: string;
  visitorId: string;
  referrer: string | null;
  device: Device;
  country: string | null;
}): Promise<"stored" | "deduped" | "limited" | "ignored"> {
  if (!DEVICES.has(input.device)) return "ignored";
  const allowed = await allowedPaths();
  if (!allowed.has(input.path)) return "ignored";
  if (input.device === "bot") return "ignored";

  const hash = visitorHash(await pepper(), input.visitorId);
  const recent = await sql<{ n: number }>(
    "select count(*)::int as n from pageviews where visitor_hash = $1 and viewed_at > now() - interval '1 hour'",
    [hash],
  );
  if (Number(recent[0]?.n ?? 0) >= 30) return "limited";

  const duplicate = await sql<{ n: number }>(
    "select count(*)::int as n from pageviews where visitor_hash = $1 and path = $2 and viewed_at > now() - interval '20 seconds'",
    [hash, input.path],
  );
  if (Number(duplicate[0]?.n ?? 0) > 0) return "deduped";

  await sql(
    `insert into pageviews (day, path, referrer_domain, device, country, visitor_hash)
     values ($1::date, $2, $3, $4, $5, $6)`,
    [utcDay(), input.path, input.referrer, input.device, input.country, hash],
  );

  if (Math.random() < 0.02) {
    await sql("delete from pageviews where day < current_date - 400").catch((error: unknown) => logSafe(error));
  }
  return "stored";
}

export function visitorCookieHeader(value: string, secure: boolean): string {
  const parts = [
    `${VISITOR_COOKIE}=${encodeURIComponent(value)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 400}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
