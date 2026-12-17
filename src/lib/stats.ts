import { sql } from "./db";

export type DayStat = { day: string; pageviews: number; uniques: number };
export type CountStat = { label: string; pageviews: number };

export type StatsReport = {
  generatedAt: string;
  rangeDays: number;
  startDay: string;
  totals: { pageviews: number; uniques: number };
  byDay: DayStat[];
  topPages: CountStat[];
  topReferrers: CountStat[];
  devices: CountStat[];
  countries: CountStat[];
};

const RANGES = new Set([7, 30, 90]);

export function clampRange(value: string | null): number {
  const parsed = Number(value);
  if (RANGES.has(parsed)) return parsed;
  return 30;
}

function asNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function dayKey(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : String(value).slice(0, 10);
}

function fillDays(startDay: string, rows: DayStat[]): DayStat[] {
  const map = new Map(rows.map((row) => [row.day, row]));
  const out: DayStat[] = [];
  const cursor = new Date(`${startDay}T00:00:00Z`);
  const end = new Date().toISOString().slice(0, 10);
  while (cursor.toISOString().slice(0, 10) <= end) {
    const day = cursor.toISOString().slice(0, 10);
    const row = map.get(day);
    out.push({ day, pageviews: row?.pageviews ?? 0, uniques: row?.uniques ?? 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return out;
}

export async function loadStats(rangeDays: number): Promise<StatsReport> {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - (rangeDays - 1));
  const startDay = start.toISOString().slice(0, 10);

  const days = await sql<{ day: string; pageviews: number; uniques: number }>(
    `select day::text as day,
            count(*)::int as pageviews,
            count(distinct visitor_hash)::int as uniques
     from pageviews
     where day >= $1::date
     group by day
     order by day`,
    [startDay],
  );
  const totals = await sql<{ pageviews: number; uniques: number }>(
    `select count(*)::int as pageviews,
            count(distinct visitor_hash)::int as uniques
     from pageviews
     where day >= $1::date`,
    [startDay],
  );
  const pages = await sql<{ label: string; pageviews: number }>(
    `select path as label, count(*)::int as pageviews
     from pageviews
     where day >= $1::date
     group by path
     order by pageviews desc, path
     limit 20`,
    [startDay],
  );
  const referrers = await sql<{ label: string; pageviews: number }>(
    `select referrer_domain as label, count(*)::int as pageviews
     from pageviews
     where day >= $1::date and referrer_domain is not null
     group by referrer_domain
     order by pageviews desc, referrer_domain
     limit 20`,
    [startDay],
  );
  const devices = await sql<{ label: string; pageviews: number }>(
    `select device as label, count(*)::int as pageviews
     from pageviews
     where day >= $1::date
     group by device
     order by pageviews desc`,
    [startDay],
  );
  const countries = await sql<{ label: string; pageviews: number }>(
    `select country as label, count(*)::int as pageviews
     from pageviews
     where day >= $1::date and country is not null
     group by country
     order by pageviews desc
     limit 12`,
    [startDay],
  );

  return {
    generatedAt: new Date().toISOString(),
    rangeDays,
    startDay,
    totals: {
      pageviews: asNumber(totals[0]?.pageviews),
      uniques: asNumber(totals[0]?.uniques),
    },
    byDay: fillDays(
      startDay,
      days.map((row) => ({
        day: dayKey(row.day),
        pageviews: asNumber(row.pageviews),
        uniques: asNumber(row.uniques),
      })),
    ),
    topPages: pages.map((row) => ({ label: row.label, pageviews: asNumber(row.pageviews) })),
    topReferrers: referrers.map((row) => ({ label: row.label, pageviews: asNumber(row.pageviews) })),
    devices: devices.map((row) => ({ label: row.label, pageviews: asNumber(row.pageviews) })),
    countries: countries.map((row) => ({ label: row.label, pageviews: asNumber(row.pageviews) })),
  };
}

export async function tooManyUnlockFailures(): Promise<boolean> {
  const rows = await sql<{ n: number }>(
    `select count(*)::int as n
     from stats_unlock_attempts
     where succeeded = false and attempted_at > now() - interval '15 minutes'`,
  );
  return Number(rows[0]?.n ?? 0) >= 8;
}

export async function recordUnlockAttempt(succeeded: boolean): Promise<void> {
  await sql("insert into stats_unlock_attempts (succeeded) values ($1)", [succeeded]);
  if (Math.random() < 0.05) {
    await sql("delete from stats_unlock_attempts where attempted_at < now() - interval '2 days'");
  }
}
