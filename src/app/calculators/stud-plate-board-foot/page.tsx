import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical } from "@/components/site";
import { StudCalculator } from "@/components/stud-calculator";

export const metadata: Metadata = {
  title: "Stud, plate, and board-foot calculator",
  description:
    "Count studs, plates, and nominal board feet from wall length, 16 or 24 inch spacing, waste, and openings.",
};

export const dynamic = "force-static";

export default function StudPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/stud-plate-board-foot" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Studs and plates
      </p>
      <h1>Stud, plate, and board-foot calculator</h1>
      <p className="lede">
        A takeoff for one wall. Change the length, the spacing, or the openings and the list updates. It is a
        starting count, not a substitute for the plan.
      </p>
      <StudCalculator />
      <p className="fine">
        Need a corner checked before the wall goes up? Use the <Link href="/angle-pack">angle pack</Link>.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
