import type { Metadata } from "next";
import { Canonical } from "@/components/site";
import { VisitTotal } from "@/components/visit-total";
import { COUNTER_ALL_KEY, COUNTER_NAMESPACE, counterGetUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Visits",
  description: "Public page-load tally for Chalk Line. Reading this URL does not require a token.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-static";

export default function StatsPage() {
  const totalUrl = counterGetUrl(COUNTER_ALL_KEY);
  return (
    <main id="content" className="wrap page">
      <Canonical path="/stats" />
      <h1>Visits</h1>
      <VisitTotal />
      <p>
        GitHub Pages only serves files, so the old private counter cannot run here. Each public page asks a
        free counter, Abacus, to add one. There is no account and no token. The number is public: anyone who
        knows the address can read it, and anyone can add to it. Treat it as a rough page-load tally, not as
        unique people.
      </p>
      <h2>Read the total</h2>
      <p>This request does not add a visit. The body is JSON, <code>{`{"value": 12}`}</code>.</p>
      <p>
        <a href={totalUrl}>{totalUrl}</a>
      </p>
      <p>
        A missing counter answers <code>404</code> with <code>{`{"error":"Key not found"}`}</code>. That means
        zero.
      </p>
      <h2>Read one page</h2>
      <p>
        Use the same address with a different key. The home page is <code>home</code>. Any other path drops
        the slashes for hyphens, so the stocking-stuffer note is{" "}
        <code>articles-stocking-stuffers-for-a-framer-under-30</code>.
      </p>
      <p>
        <code>{`https://abacus.jasoncameron.dev/get/${COUNTER_NAMESPACE}/home`}</code>
      </p>
      <p>
        Do not call the <code>/hit/</code> form when you only want the number. That form adds one.
      </p>
    </main>
  );
}
