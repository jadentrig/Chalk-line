import type { Metadata } from "next";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description:
    "Chalk Line has no affiliate links yet. If commission links are added later, they will be labeled on this page.",
};

export const dynamic = "force-static";

export default function DisclosurePage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/disclosure" />
      <h1>Affiliate disclosure</h1>
      <p>
        Chalk Line does not use affiliate links today. No product mention on this site is a paid placement,
        and clicking a source link does not pay the site.
      </p>
      <p>
        That may change. If the site is accepted into a program such as Amazon Associates, or any other
        affiliate program, this page will be updated in the same change that adds the links. A commission
        link will be identifiable, and the articles will still say when a price was checked and that prices
        change.
      </p>
      <p>
        A commission, if one exists later, would come from a purchase made through that link. It would not
        raise the price you pay. It also would not be a promise that a tool is the right one for your job.
        Battery platforms, fastener sizes, and site conditions still decide that.
      </p>
      <p>
        Source links in the notes point at public pages used for a dated price, a rank, or a market note.
        Those publishers may run their own affiliate programs. That is their disclosure, not a link this
        site is paid for.
      </p>
      <p>This page was last updated on December 17, 2026.</p>
    </main>
  );
}
