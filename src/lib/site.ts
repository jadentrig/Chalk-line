export const siteName = "Chalk Line";

export const siteTagline =
  "Job-site notes for framers, carpenters, and the people buying them gifts.";

export const siteDescription =
  "Practical notes on job-site gear, cordless-tool gifts, and home punch-list work, reviewed by a working framer in Palmdale, California.";

/** Repository name, which GitHub Pages uses as the project-site base path. */
export const SITE_BASE_PATH = "/Chalk-line";

/**
 * Live site root, no trailing slash. The path keeps the repository's capital C.
 * GitHub's API reports the repo as jadentrig/Chalk-line, so the Pages path is
 * /Chalk-line/, not a lowercased copy.
 */
export const SITE_ORIGIN = "https://jadentrig.github.io/Chalk-line";

/** Public Abacus counter. No account and no token. Anyone can read or increment it. */
export const COUNTER_NAMESPACE = "jadentrig-chalk-line";
export const COUNTER_ALL_KEY = "all";

export function counterGetUrl(key: string = COUNTER_ALL_KEY): string {
  return `https://abacus.jasoncameron.dev/get/${COUNTER_NAMESPACE}/${key}`;
}

export function counterHitUrl(key: string): string {
  return `https://abacus.jasoncameron.dev/hit/${COUNTER_NAMESPACE}/${key}`;
}

export function counterKeyForPath(pathname: string): string {
  let path = pathname || "/";
  if (path === SITE_BASE_PATH || path.startsWith(`${SITE_BASE_PATH}/`)) {
    path = path.slice(SITE_BASE_PATH.length) || "/";
  }
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  if (!trimmed) return "home";
  return trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function resolveOrigin(): string {
  const fromEnv = process.env.SITE_URL?.trim() ?? "";
  const raw = fromEnv || SITE_ORIGIN;
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    const path = url.pathname.replace(/\/$/, "");
    return `${url.origin}${path}`;
  } catch {
    return "";
  }
}

export function canonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  const withLead = path.startsWith("/") ? path : `/${path}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

export function absoluteUrl(path: string): string {
  const origin = resolveOrigin();
  const canon = canonicalPath(path);
  if (!origin) return canon;
  return canon === "/" ? `${origin}/` : `${origin}${canon}`;
}

export function sitePath(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const hashAt = path.indexOf("#");
  const hash = hashAt === -1 ? "" : path.slice(hashAt);
  const before = hashAt === -1 ? path : path.slice(0, hashAt);
  const canon = canonicalPath(before || "/");
  const prefixed = canon === "/" ? `${SITE_BASE_PATH}/` : `${SITE_BASE_PATH}${canon}`;
  return `${prefixed}${hash}`;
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
