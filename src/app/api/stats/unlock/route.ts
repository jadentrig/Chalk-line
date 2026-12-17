import {
  STATS_COOKIE,
  cookieHeader,
  logSafe,
  requestIsSecure,
  sameOriginWrite,
  statsSessionValue,
  statsToken,
  tokenMatches,
} from "@/lib/guard";
import { recordUnlockAttempt, tooManyUnlockFailures } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function redirect(location: string, setCookies: string[] = []): Response {
  const headers = new Headers({
    location,
    "cache-control": "private, no-store",
  });
  for (const cookie of setCookies) headers.append("set-cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export async function POST(request: Request) {
  if (!sameOriginWrite(request)) {
    return new Response(null, { status: 403, headers: { "cache-control": "no-store" } });
  }

  const expected = statsToken();
  if (!expected) return redirect("/stats?e=unconfigured");

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 4000) return redirect("/stats?e=nomatch");

  let provided = "";
  try {
    const form = await request.formData();
    const token = form.get("token");
    if (typeof token !== "string" || token.length > 500) return redirect("/stats?e=nomatch");
    provided = token;
  } catch {
    return redirect("/stats?e=nomatch");
  }

  try {
    if (await tooManyUnlockFailures()) return redirect("/stats?e=limited");
    const ok = tokenMatches(provided, expected);
    await recordUnlockAttempt(ok);
    if (!ok) return redirect("/stats?e=nomatch");
    const secure = requestIsSecure(request);
    return redirect("/stats", [cookieHeader(STATS_COOKIE, statsSessionValue(expected), 60 * 60 * 24 * 30, secure)]);
  } catch (error) {
    logSafe(error);
    return redirect("/stats?e=unavailable");
  }
}
