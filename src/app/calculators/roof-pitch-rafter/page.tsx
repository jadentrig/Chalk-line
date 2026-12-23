import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical } from "@/components/site";
import { RoofCalculator } from "@/components/roof-calculator";

export const metadata: Metadata = {
  title: "Roof pitch, rafter, and angle calculator",
  description:
    "Convert roof pitch or rise and run into degrees, plumb and seat cuts, common rafter length, and regular hip notes.",
};

export const dynamic = "force-static";

export default function RoofPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/roof-pitch-rafter" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Roof pitch and rafters
      </p>
      <h1>Roof pitch, rafter, and angle calculator</h1>
      <p className="lede">
        Enter a pitch such as 6/12, or a measured rise and run. The rafter run is the horizontal length, not
        the rafter itself.
      </p>
      <RoofCalculator />
      <p className="fine">
        To turn that pitch into a Speed Square mark, use the <Link href="/angle-pack">angle pack</Link>.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
