import type { Metadata } from "next";
import { Canonical } from "@/components/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Chalk Line counts pageviews on its own server. It does not store IP addresses, names, or full user agents.",
};

export const dynamic = "force-static";

export default function PrivacyPage() {
  return (
    <main id="content" className="wrap page">
      <Canonical path="/privacy" />
      <h1>Privacy</h1>
      <p>
        Chalk Line is a content site with its own pageview counter. There is no third-party analytics
        account, no advertising pixel, and no sale of visitor data.
      </p>
      <h2>What a pageview stores</h2>
      <p>When your browser runs the small first-party script on a public page, the server may store:</p>
      <ul>
        <li>the time of the view, and the UTC date</li>
        <li>the path only, such as <code>/about</code>, with the query string removed</li>
        <li>the referring site’s domain, such as <code>reddit.com</code>, not the full URL</li>
        <li>a coarse device type: mobile, tablet, or desktop</li>
        <li>a two-letter country code, only if the host already provides one on the request</li>
        <li>
          a hash of a random visitor id, so the stats can count distinct browsers without storing a name
        </li>
      </ul>
      <h2>What is not stored</h2>
      <ul>
        <li>IP addresses</li>
        <li>your name, email, or account</li>
        <li>the full user-agent string</li>
        <li>the full referring URL, which can contain search terms or tracking codes</li>
        <li>anything you type, because the public pages have no account and no comment box</li>
      </ul>
      <p>
        The random visitor id lives in a first-party cookie named <code>cl_vid</code>. It is an HTTP-only
        cookie, so page scripts cannot read it. It is not tied to your name. Blocking cookies means each
        visit can look like a new browser in the unique-visitor count. The cookie lasts about 400 days.
      </p>
      <p>
        Browsers that do not run the script are not counted. The stats page itself is not counted.
      </p>
      <h2>The private stats page</h2>
      <p>
        Aggregate counts are shown on a private stats page. Opening it sets a separate cookie,
        <code> cl_stats</code>, after a generated token is checked on the server. That cookie is the session
        for the dashboard. It is not set for ordinary reading. The stats page is not linked from the public
        notes.
      </p>
      <h2>How long views are kept</h2>
      <p>Pageview rows older than 400 days are deleted. Unlock attempts on the stats page are kept only briefly and do not include an IP address or the token you typed.</p>
      <p>This page was last updated on December 17, 2026.</p>
    </main>
  );
}
