import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Canonical } from "@/components/site";
import { STATS_COOKIE, logSafe, sessionMatches, statsDevOpen, statsToken } from "@/lib/guard";
import type { CountStat, StatsReport } from "@/lib/stats";
import { clampRange, loadStats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Stats",
  description: "Private pageview stats for Chalk Line.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  nomatch: "That token does not match.",
  limited: "Too many tries. Wait a few minutes and try again.",
  unavailable: "Stats storage is not ready yet.",
};

function CountTable({ rows, empty }: { rows: CountStat[]; empty: string }) {
  if (rows.length === 0) return <p className="fine">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Pageviews</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{row.pageviews.toLocaleString("en-US")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({ report }: { report: StatsReport }) {
  const max = Math.max(1, ...report.byDay.map((day) => day.pageviews));
  return (
    <>
      <div className="stats-head">
        <div>
          <h1>Pageviews</h1>
          <p className="fine">
            {report.startDay} through today, UTC. Distinct browsers are counted inside the range, so they
            are not the sum of the daily unique counts.
          </p>
        </div>
        <nav className="range" aria-label="Range">
          {[7, 30, 90].map((days) => (
            <a key={days} href={`/stats?days=${days}`} aria-current={report.rangeDays === days ? "true" : undefined}>
              {days} days
            </a>
          ))}
        </nav>
      </div>
      <div className="numbers">
        <div className="number">
          <b>{report.totals.pageviews.toLocaleString("en-US")}</b>
          <span>Pageviews in this range</span>
        </div>
        <div className="number">
          <b>{report.totals.uniques.toLocaleString("en-US")}</b>
          <span>Distinct browsers in this range</span>
        </div>
      </div>
      <section className="panel">
        <h2>Pageviews and uniques by day</h2>
        {report.totals.pageviews === 0 ? (
          <p>No pageviews yet. Open a public note in another browser and reload this page.</p>
        ) : (
          <div className="bars">
            {report.byDay.map((day) => (
              <div className="bar-row" key={day.day}>
                <span>{day.day.slice(5)}</span>
                <div className="bar-track" aria-hidden="true">
                  <div className="bar-fill" style={{ width: `${(day.pageviews / max) * 100}%` }} />
                </div>
                <span>
                  {day.pageviews} / {day.uniques}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
      <div className="split">
        <section className="panel">
          <h2>Top pages</h2>
          <CountTable rows={report.topPages} empty="No pages yet." />
        </section>
        <section className="panel">
          <h2>Top referrers</h2>
          <CountTable rows={report.topReferrers} empty="No external referrers yet." />
        </section>
      </div>
      <div className="split">
        <section className="panel">
          <h2>Devices</h2>
          <CountTable rows={report.devices} empty="No devices yet." />
        </section>
        <section className="panel">
          <h2>Countries</h2>
          <CountTable rows={report.countries} empty="No country was provided on these requests." />
        </section>
      </div>
      <p className="fine">
        Machine-readable copy: <a href={`/api/stats?days=${report.rangeDays}`}>JSON for this range</a>. A
        script can send the same token as <code>Authorization: Bearer</code> instead of using this browser
        session. Generated {report.generatedAt}.
      </p>
      <form method="post" action="/api/stats/logout">
        <button type="submit">Lock stats</button>
      </form>
    </>
  );
}

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; e?: string }>;
}) {
  const query = await searchParams;
  const code = query.e && errors[query.e] ? query.e : "";
  const token = statsToken();
  const devOpen = statsDevOpen();
  const jar = await cookies();
  const session = jar.get(STATS_COOKIE)?.value ?? "";
  const unlocked = devOpen || (token !== "" && session !== "" && sessionMatches(session, token));

  let report: StatsReport | null = null;
  let storageError = false;
  if (unlocked) {
    try {
      report = await loadStats(clampRange(query.days ?? null));
    } catch (error) {
      logSafe(error);
      storageError = true;
    }
  }

  return (
    <main id="content" className="wrap page" style={{ maxWidth: "54rem" }}>
      <Canonical path="/stats" />
      <p className="meta">
        <span className="chip">Private</span>
        <span>Not part of the public notes</span>
      </p>
      {devOpen ? (
        <p className="note">
          Local preview only. No stats token is set, and this page is open because{" "}
          <code>CHALKLINE_STATS_DEV_OPEN=1</code> on a machine that is not the published app. The published
          site does not open without the generated token.
        </p>
      ) : null}
      {!unlocked && token === "" ? (
        <>
          <h1>Stats token is not on this app yet</h1>
          <p>
            Copy <code>CHALKLINE_STATS_TOKEN</code> from the Secrets card in the chat that published Chalk
            Line, or from Apps, then App Secrets. The published app reads that value itself. Do not paste the
            token into chat. Reload this page after the secret is on the app.
          </p>
        </>
      ) : null}
      {!unlocked && token !== "" ? (
        <>
          <h1>Open stats</h1>
          <p>
            Enter the generated <code>CHALKLINE_STATS_TOKEN</code>. It is checked on the server and is not
            stored in the page.
          </p>
          {code ? <p className="warn">{errors[code]}</p> : null}
          <form className="form" method="post" action="/api/stats/unlock">
            <label htmlFor="token">Stats token</label>
            <input id="token" name="token" type="password" autoComplete="off" required maxLength={500} />
            <button type="submit">Open stats</button>
          </form>
        </>
      ) : null}
      {unlocked && storageError ? (
        <>
          <h1>Stats</h1>
          <p className="warn">Stats storage is not ready yet.</p>
        </>
      ) : null}
      {report ? <Dashboard report={report} /> : null}
    </main>
  );
}
