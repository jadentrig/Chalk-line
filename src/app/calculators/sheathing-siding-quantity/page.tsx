import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { SheathingCalculator } from "@/components/sheathing-calculator";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Sheathing and siding quantity calculator",
  description:
    "Turn wall area, gables, and openings into sheathing sheets or siding squares, housewrap rolls, and a nail estimate.",
};

export const dynamic = "force-static";

export default function SheathingPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/sheathing-siding-quantity" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Sheathing and siding
      </p>
      <h1>Sheathing and siding quantity calculator</h1>
      <p className="lede">
        Add the walls and gables, subtract the openings, and choose sheets or siding squares. Waste, housewrap,
        and nails are included.
      </p>
      <SheathingCalculator />
      <p className="fine">
        40 ft of 8 ft wall, plus one 24 ft gable with a 6 ft rise, minus a 36 by 80 inch door and two 36 by
        48 inch windows, is 348 sq ft before waste.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
