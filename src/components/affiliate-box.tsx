import Link from "next/link";
import {
  AFFILIATES_ENABLED,
  affiliateGear,
  affiliateToolsMentioned,
  type AffiliateItem,
} from "@/lib/affiliates";

export function AffiliateBox({
  kind,
}: {
  kind: "gear" | "tools";
}) {
  if (!AFFILIATES_ENABLED) return null;
  const items: AffiliateItem[] = kind === "gear" ? affiliateGear : affiliateToolsMentioned;
  const ready = items.filter((item) => item.name && /^https:\/\//.test(item.href));
  if (ready.length === 0) return null;

  const title = kind === "gear" ? "Recommended Job-Site Gear" : "Tools Mentioned";
  return (
    <aside className="affiliate-box" aria-label={title}>
      <p className="affiliate-kicker">Affiliate links</p>
      <h2>{title}</h2>
      <p className="fine">
        As an Amazon Associate I earn from qualifying purchases. A commission does not change the price you
        pay. See the <Link href="/disclosure">affiliate disclosure</Link>.
      </p>
      <ul>
        {ready.map((item) => (
          <li key={item.href}>
            <a href={item.href} rel="sponsored noopener noreferrer">
              {item.name}
            </a>
            {item.note ? <span>{item.note}</span> : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}
