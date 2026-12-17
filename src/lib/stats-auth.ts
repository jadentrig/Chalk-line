import {
  STATS_COOKIE,
  readCookie,
  sessionMatches,
  statsDevOpen,
  statsToken,
  tokenMatches,
} from "./guard";

export type StatsAuth =
  | { ok: true }
  | { ok: false; status: number; error: "unconfigured" | "unauthorized" };

export function authorizeStats(request: Request): StatsAuth {
  if (statsDevOpen()) return { ok: true };
  const expected = statsToken();
  if (!expected) return { ok: false, status: 401, error: "unconfigured" };

  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (bearer && tokenMatches(bearer, expected)) return { ok: true };

  const session = readCookie(request, STATS_COOKIE);
  if (session && sessionMatches(session, expected)) return { ok: true };
  return { ok: false, status: 401, error: "unauthorized" };
}
