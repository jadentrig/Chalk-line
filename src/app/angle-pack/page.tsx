import type { Metadata } from "next";
import Link from "next/link";
import { Canonical } from "@/components/site";
import { AnglePack } from "@/components/angle-pack";

export const metadata: Metadata = {
  title: "Job-site angle-measuring pack",
  description:
    "Free angle pack: pitch to degrees, a tape-measure corner finder, 3-4-5 squaring, and a printable job-site cheat sheet.",
};

export const dynamic = "force-static";

export default function AnglePackPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/angle-pack" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Angle pack
      </p>
      <h1>Job-site angle-measuring pack</h1>
      <p className="lede">
        Free, with no signup. Convert pitch and degrees, find a corner angle with a tape, check a diagonal,
        and print the cheat sheet.
      </p>
      <AnglePack />
    </main>
  );
}
