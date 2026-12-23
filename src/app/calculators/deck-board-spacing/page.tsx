import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateBox } from "@/components/affiliate-box";
import { DeckCalculator } from "@/components/deck-calculator";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Deck board spacing and materials calculator",
  description:
    "Count deck boards, linear feet, hidden fasteners, and the end-board rip from deck size, board width, gap, and joist spacing.",
};

export const dynamic = "force-static";

export default function DeckPage() {
  return (
    <main id="content" className="wrap tool-page">
      <Canonical path="/calculators/deck-board-spacing" />
      <p className="crumbs">
        <Link href="/calculators">Calculators</Link> / Deck board spacing
      </p>
      <h1>Deck board spacing and materials calculator</h1>
      <p className="lede">
        Enter the deck size, the board width, the gap, and the joist spacing. The takeoff covers boards,
        linear feet, fasteners, and the rip on the last board.
      </p>
      <DeckCalculator />
      <p className="fine">
        A 12 ft wide deck with 5-1/2 inch boards and a 1/8 inch gap needs 26 boards across, and the last
        board rips to 3-3/8 inches.
      </p>
      <AffiliateBox kind="gear" />
    </main>
  );
}
