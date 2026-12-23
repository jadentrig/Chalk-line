import type { Metadata } from "next";
import Link from "next/link";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Chalk Line about a correction, a calculator result, or a business inquiry. Feedback goes through the public GitHub repository.",
};

export const dynamic = "force-static";

export default function ContactPage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/contact" />
      <h1>Contact</h1>
      <p>
        Use this page for a correction, a calculator that looks wrong, or a business inquiry. Chalk Line does
        not publish an email address or a phone number.
      </p>
      <h2>Corrections and calculator feedback</h2>
      <p>
        Open an issue on the public repository and say which page you mean, what you measured, and what the
        page showed. A framing or layout note is easier to check when it includes the dimensions.
      </p>
      <p>
        <a href="https://github.com/jadentrig/Chalk-line/issues">GitHub issues for Chalk Line</a>
      </p>
      <h2>Business inquiries</h2>
      <p>
        Advertising, affiliate, or other business notes can go in the same issue tracker. Mark the issue as a
        business inquiry so it is not treated as a correction. The repository is{" "}
        <a href="https://github.com/jadentrig/Chalk-line">github.com/jadentrig/Chalk-line</a>.
      </p>
      <p>
        What the site counts, and what a future ad network could collect, is on the{" "}
        <Link href="/privacy">privacy page</Link>. Commission links, when they are enabled, are covered on the{" "}
        <Link href="/disclosure">affiliate disclosure</Link>.
      </p>
    </main>
  );
}
