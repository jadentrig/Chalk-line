import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { ConcreteCalculator } from "@/components/concrete-calculator";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Concrete volume and bag calculator",
  description:
    "Figure concrete for a slab, footing, sonotube, or steps in cubic yards, cubic feet, and 40, 60, or 80 lb bags.",
};

export const dynamic = "force-static";

export default function ConcretePage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/concrete" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Concrete
      </p>
      <h1>Concrete volume and bag calculator</h1>
      <p className="lede">
        Enter a slab, footing, sonotube, or set of steps. The result is cubic feet, cubic yards, and a bag
        count with waste.
      </p>
      <ConcreteCalculator />
      <p className="fine">
        A 10 ft by 10 ft slab, 4 inches thick, is 33.33 cubic feet, or 1.23 cubic yards, before waste.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
