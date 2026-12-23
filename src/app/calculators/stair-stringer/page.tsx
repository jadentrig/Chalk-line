import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical } from "@/components/site";
import { StairCalculator } from "@/components/stair-calculator";

export const metadata: Metadata = {
  title: "Stair stringer calculator",
  description:
    "Turn total rise, target riser height, and tread depth into step count, exact riser, run, stringer length, and stair angle.",
};

export const dynamic = "force-static";

export default function StairPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/stair-stringer" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Stair stringer
      </p>
      <h1>Stair stringer calculator</h1>
      <p className="lede">
        Measure the total rise from finished floor to finished floor. The calculator splits that rise into
        equal risers and draws the stringer.
      </p>
      <StairCalculator />
      <AffiliateBox kind="gear" />
    </main>
  );
}
