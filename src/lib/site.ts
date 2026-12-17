export const siteName = "Chalk Line";

export const siteTagline =
  "Job-site notes for framers, carpenters, and the people buying them gifts.";

export const siteDescription =
  "Practical notes on job-site gear, cordless-tool gifts, and home punch-list work, reviewed by a working framer in Palmdale, California.";

/**
 * Public origin for absolute canonical, Open Graph, sitemap, and JSON-LD URLs.
 * No trailing slash. Leave empty until the published address is known so the
 * site does not advertise a host that is not live. Relative canonicals still
 * ship either way. Set this after publish, or set SITE_URL in the environment.
 */
export const SITE_ORIGIN = "";

export function resolveOrigin(): string {
  const fromEnv = process.env.SITE_URL?.trim() ?? "";
  const raw = fromEnv || SITE_ORIGIN;
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.origin;
  } catch {
    return "";
  }
}

export function absoluteUrl(path: string): string {
  const origin = resolveOrigin();
  if (!origin) return path;
  return `${origin}${path}`;
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
