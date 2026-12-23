import type { Metadata } from "next";
import Link from "next/link";
import { Canonical } from "@/components/site";
import { counterGetUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Chalk Line counts page loads with a public counter. This page also covers cookies and future third-party advertising.",
};

export const dynamic = "force-static";

export default function PrivacyPage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/privacy" />
      <h1>Privacy</h1>
      <p>
        Chalk Line is a static site on GitHub Pages. There is no account, no comment box, and no server of
        ours that can store a visit. Advertising is not running on this site today.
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
        <li>the home page and each public page have their own number</li>
        <li>one extra number, <code>all</code>, adds those page loads together</li>
        <li>
          the browser keeps a session note so a second load of the same page in the same tab does not add
          again
        </li>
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
        logs, and it does not set an advertising cookie.
      </p>
      <h2>Advertising, cookies, and opting out</h2>
      <p>
        If third-party advertising is added later, including Google AdSense, this page will be updated in the
        same change that turns the ads on. Those vendors may use cookies or similar technology to serve ads,
        measure them, and limit how often an ad is shown. Google and its partners may use those cookies to
        show ads based on earlier visits to this site or other sites.
      </p>
      <p>
        You can opt out of personalized advertising from Google at{" "}
        <a href="https://adssettings.google.com">Google Ads Settings</a>. You can also review opt-out choices
        for participating vendors at{" "}
        <a href="https://optout.aboutads.info">aboutads.info</a> and{" "}
        <a href="https://www.youronlinechoices.com">youronlinechoices.com</a>. Browser controls can block or
        delete cookies. Blocking cookies may change how ads, if they are added, are shown. It does not stop
        the public page-load tally unless the browser also blocks that request.
      </p>
      <p>
        Google’s use of advertising cookies is described in{" "}
        <a href="https://policies.google.com/technologies/ads">How Google uses cookies in advertising</a> and{" "}
        <a href="https://policies.google.com/technologies/partner-sites">
          How Google uses information from sites or apps that use its services
        </a>
        .
      </p>
      <h2>Questions</h2>
      <p>
        Privacy questions can go through the <Link href="/contact">contact page</Link>. This page was last
        updated on December 23, 2026.
      </p>
    </main>
  );
}
