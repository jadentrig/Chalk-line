import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical } from "@/components/site";
import { MiterCalculator } from "@/components/miter-calculator";

export const metadata: Metadata = {
  title: "Miter and bevel cut calculator",
  description:
    "Split an odd corner into a miter saw setting, and get crown molding miter and bevel angles from spring angle and wall corner.",
};

export const dynamic = "force-static";

export default function MiterPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/miter-bevel" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Miter and bevel
      </p>
      <h1>Miter and bevel cut calculator</h1>
      <p className="lede">
        Measure the corner. The flat-miter setting is half of how far that corner is from a straight line.
        Crown adds a bevel because the molding is sprung.
      </p>
      <MiterCalculator />
      <p className="fine">
        No protractor on the truck? The <Link href="/angle-pack">tape-measure angle finder</Link> gets the
        corner angle from two legs and a chord.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
