import { STATS_COOKIE, clearCookieHeader, requestIsSecure, sameOriginWrite } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginWrite(request)) {
    return new Response(null, { status: 403, headers: { "cache-control": "no-store" } });
  }
  const headers = new Headers({
    location: "/stats",
    "cache-control": "private, no-store",
  });
  headers.append("set-cookie", clearCookieHeader(STATS_COOKIE, requestIsSecure(request)));
  return new Response(null, { status: 303, headers });
}
