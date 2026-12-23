import type { Metadata } from "next";
import Link from "next/link";
import { Canonical } from "@/components/site";
import { AFFILIATES_ENABLED } from "@/lib/affiliates";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description:
    "Chalk Line affiliate links are off until real program IDs are added. The Amazon Associate disclosure is ready for that change.",
};

export const dynamic = "force-static";

export default function DisclosurePage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/disclosure" />
      <h1>Affiliate disclosure</h1>
      {AFFILIATES_ENABLED ? (
        <p>As an Amazon Associate I earn from qualifying purchases.</p>
      ) : (
        <p>
          Affiliate links are not enabled on this site today. No product mention is a paid placement, and
          clicking a source link does not pay the site.
        </p>
      )}
      <p>
        The Federal Trade Commission expects a clear disclosure when a link can earn a commission. When
        Amazon Associates links are enabled, Chalk Line will display this sentence:
      </p>
      <p>
        <strong>As an Amazon Associate I earn from qualifying purchases.</strong>
      </p>
      <p>
        The same change will name any other program in use, such as Acme Tools, and will label the
        recommendation box. A commission would come from a qualifying purchase made through that link. It
        would not raise the price you pay. It also would not be a promise that a tool is the right one for
        the job. Battery platforms, fastener sizes, and site conditions still decide that.
      </p>
      <p>
        Until those links are enabled, the recommendation boxes stay off. The site does not show placeholder
        products or dead commission links.
      </p>
      <p>
        Source links in the notes point at public pages used for a dated price, a rank, or a market note.
        Those publishers may run their own affiliate programs. That is their disclosure, not a link this site
        is paid for.
      </p>
      <p>
        Questions about a link or a correction can go through the <Link href="/contact">contact page</Link>.
        This page was last updated on December 23, 2026.
      </p>
    </main>
  );
}
