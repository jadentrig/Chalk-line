import type { Metadata } from "next";
import Link from "next/link";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Chalk Line is written with AI assistance and reviewed by a working framer and carpenter in Palmdale, California.",
};

export const dynamic = "force-static";

export default function AboutPage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/about" />
      <h1>About Chalk Line</h1>
      <p>
        Chalk Line is a free, small notes site about job-site gear and the tools people buy as gifts. The
        angle is production framing and carpentry, not a general shopping blog.
      </p>
      <p>
        The articles are written with AI assistance and reviewed by a working framer and carpenter in
        Palmdale, California. He also drums and lifts weights. The review is there so the notes stay tied to
        how tools actually get used on a site: heat, dust, a truck that sits in the sun, and a day that is
        mostly layout, cutting, and nailing, not unboxing.
      </p>
      <p>
        Where a price, a rank, or a package detail appears, it is tied to a public source and a date. Those
        numbers change. If a figure was not checked, the note stays general instead of inventing a spec, a
        star rating, or a “we tested it” claim. This is not a lab, and it is not a substitute for the tool
        manual, the local building code, or an engineer when the work is structural.
      </p>
      <p>
        There are no affiliate links yet. If that changes, the{" "}
        <Link href="/disclosure">affiliate disclosure</Link> will say so on the same day, and any commission
        link will be marked. Recommendations are not paid placements.
      </p>
      <p>
        Page loads are counted with a public tally because this host cannot run a private one. What that
        request includes is on the <Link href="/privacy">privacy page</Link>.
      </p>
    </main>
  );
}
