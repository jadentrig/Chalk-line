import type { Metadata } from "next";
import { Canonical } from "@/components/site";
import { counterGetUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Chalk Line counts page loads with a public counter. It does not run its own server and it does not store names.",
};

export const dynamic = "force-static";

export default function PrivacyPage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/privacy" />
      <h1>Privacy</h1>
      <p>
        Chalk Line is a static site on GitHub Pages. There is no account, no comment box, and no server of
        ours that can store a visit. There is no advertising pixel.
      </p>
      <h2>The page-load tally</h2>
      <p>
        When a public page loads in a normal browser, the page asks{" "}
        <a href="https://abacus.jasoncameron.dev">abacus.jasoncameron.dev</a> to add one to a public counter.
        That request is how the tally works, because a static host cannot write a database. We do not receive
        the request and we do not store an IP address, a name, or a user agent. The counter operator can see
        a normal web request, which includes an IP address, on their side. We do not get that log.
      </p>
      <p>The counter stores a number under a public name. It does not store the path of the referring site.</p>
      <ul>
        <li>the home page and each note have their own number</li>
        <li>one extra number, <code>all</code>, adds those page loads together</li>
        <li>a second load of the same page in the same tab does not add again</li>
        <li>this privacy page is counted; the visits page is not</li>
      </ul>
      <p>
        The totals are public. Anyone can open{" "}
        <a href={counterGetUrl()}>{counterGetUrl()}</a> and read them. Anyone who can guess that address can
        also add to the number, so it is a rough tally, not a private analytics account.
      </p>
      <h2>What this site itself keeps</h2>
      <p>
        GitHub Pages serves the files. GitHub has its own logs as the host. This project does not copy those
        logs, and it does not set a cookie.
      </p>
      <p>This page was last updated on December 17, 2026.</p>
    </main>
  );
}
