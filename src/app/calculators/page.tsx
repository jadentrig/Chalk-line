import type { Metadata } from "next";
import Link from "next/link";
import { Canonical, JsonLd } from "@/components/site";
import { absoluteUrl, resolveOrigin } from "@/lib/site";

export const metadata: Metadata = {
  title: "Framing calculators",
  description:
    "Free calculators for framing, siding, concrete, deck boards, and sheathing. Runs in the browser, with no signup.",
};

export const dynamic = "force-static";

const tools = [
  {
    href: "/calculators/stud-plate-board-foot",
    title: "Stud, plate, and board-foot calculator",
    text: "Wall length, 16 or 24 inch spacing, waste, and openings, turned into a stud count, plate length, and a short material list.",
  },
  {
    href: "/calculators/stair-stringer",
    title: "Stair stringer calculator",
    text: "Total rise, target riser, and tread depth, turned into step count, exact riser height, run, stringer length, and stair angle.",
  },
  {
    href: "/calculators/roof-pitch-rafter",
    title: "Roof pitch, rafter, and angle calculator",
    text: "Pitch or rise and run, plus the rafter run, turned into degrees, plumb and seat cuts, and common rafter length.",
  },
  {
    href: "/calculators/miter-bevel",
    title: "Miter and bevel cut calculator",
    text: "Odd corners and crown molding: the miter saw setting, and the bevel for a nested crown cut.",
  },
  {
    href: "/calculators/siding-rip-reveal",
    title: "Siding and board rip / reveal calculator",
    text: "Wall height, board width, and reveal or overlap, turned into full courses, a top rip, an equal reveal, and story-pole marks.",
  },
  {
    href: "/calculators/concrete",
    title: "Concrete volume and bag calculator",
    text: "Slabs, footings, sonotubes, and steps, turned into cubic yards, cubic feet, and 40, 60, or 80 lb bag counts.",
  },
  {
    href: "/calculators/deck-board-spacing",
    title: "Deck board spacing and materials calculator",
    text: "Deck size, board width, gap, and joist spacing, turned into board count, linear feet, fasteners, and the end rip.",
  },
  {
    href: "/calculators/sheathing-siding-quantity",
    title: "Sheathing and siding quantity calculator",
    text: "Walls, gables, and openings, turned into sheathing sheets or siding squares, housewrap rolls, and nails.",
  },
  {
    href: "/angle-pack",
    title: "Job-site angle-measuring pack",
    text: "Pitch converter, tape-measure angle finder, 3-4-5 diagonal, and a cheat sheet you can print or save as a PDF.",
  },
];

export default function CalculatorsPage() {
  const origin = resolveOrigin();
  const path = "/calculators";
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path={path} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Framing calculators",
          description: metadata.description,
          ...(origin ? { url: absoluteUrl(path) } : {}),
        }}
      />
      <p className="crumbs">
        <Link href="/">Notes</Link> / Calculators
      </p>
      <h1>Framing calculators</h1>
      <p className="lede">
        These pages do the arithmetic a tape and a square still have to confirm. They run in the browser.
        Nothing is uploaded, and there is no account.
      </p>
      <ul className="card-list">
        {tools.map((tool) => (
          <li className="card" key={tool.href}>
            <Link className="title" href={tool.href}>
              {tool.title}
            </Link>
            <p>{tool.text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
