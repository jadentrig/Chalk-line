import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical } from "@/components/site";
import { SidingCalculator } from "@/components/siding-calculator";

export const metadata: Metadata = {
  title: "Siding rip and reveal calculator",
  description:
    "Lay out lap siding or boards from wall height, board width, and reveal. Get the top rip, an equal reveal, and story-pole marks.",
};

export const dynamic = "force-static";

export default function SidingPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/siding-rip-reveal" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Siding rip and reveal
      </p>
      <h1>Siding and board rip / reveal calculator</h1>
      <p className="lede">
        Enter the wall height, the board width, and either the reveal or the overlap. The layout shows the
        full courses, the ripped top course, and the marks for a story pole.
      </p>
      <SidingCalculator />
      <p className="fine">
        A 96 inch wall with 8-1/4 inch lap siding and a 7 inch reveal is the check: 13 full courses cover 91
        inches, the top course shows 5 inches, and the ripped board is 6-1/4 inches wide because of the
        1-1/4 inch lap.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
