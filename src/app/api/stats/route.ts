import { logSafe } from "@/lib/guard";
import { authorizeStats } from "@/lib/stats-auth";
import { clampRange, loadStats } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = authorizeStats(request);
  if (!auth.ok) {
    return Response.json(
      { error: auth.error },
      { status: auth.status, headers: { "cache-control": "private, no-store" } },
    );
  }

  try {
    const days = clampRange(new URL(request.url).searchParams.get("days"));
    const report = await loadStats(days);
    return Response.json(report, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    logSafe(error);
    return Response.json(
      { error: "unavailable" },
      { status: 500, headers: { "cache-control": "private, no-store" } },
    );
  }
}
