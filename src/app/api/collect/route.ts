import {
  countryFromHeaders,
  deviceFromUserAgent,
  newVisitorId,
  recordPageview,
  referrerDomain,
  validVisitorId,
  visitorCookieHeader,
} from "@/lib/analytics";
import { VISITOR_COOKIE, logSafe, readCookie, requestIsSecure, sameOriginWrite } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginWrite(request)) {
    return new Response(null, { status: 403, headers: { "cache-control": "no-store" } });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    return new Response(null, { status: 413, headers: { "cache-control": "no-store" } });
  }

  let path = "";
  let referrer = "";
  try {
    const body = JSON.parse(raw) as { path?: unknown; referrer?: unknown };
    if (typeof body.path !== "string" || (body.referrer != null && typeof body.referrer !== "string")) {
      return new Response(null, { status: 400, headers: { "cache-control": "no-store" } });
    }
    path = body.path;
    referrer = typeof body.referrer === "string" ? body.referrer : "";
  } catch {
    return new Response(null, { status: 400, headers: { "cache-control": "no-store" } });
  }

  if (!path.startsWith("/") || path.length > 200 || /[?\\]|\.\./.test(path)) {
    return new Response(null, { status: 400, headers: { "cache-control": "no-store" } });
  }

  const existing = readCookie(request, VISITOR_COOKIE);
  const visitorId = validVisitorId(existing) ? existing : newVisitorId();
  const headers = new Headers({ "cache-control": "no-store" });
  if (!validVisitorId(existing)) {
    headers.append("set-cookie", visitorCookieHeader(visitorId, requestIsSecure(request)));
  }

  try {
    await recordPageview({
      path,
      visitorId,
      referrer: referrerDomain(referrer, request),
      device: deviceFromUserAgent(request.headers.get("user-agent") ?? ""),
      country: countryFromHeaders(request),
    });
  } catch (error) {
    logSafe(error);
    return new Response(null, { status: 500, headers });
  }

  return new Response(null, { status: 204, headers });
}
