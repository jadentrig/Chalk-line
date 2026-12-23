import Link from "next/link";
import { absoluteUrl } from "@/lib/site";

export function Canonical({ path }: { path: string }) {
  return <link rel="canonical" href={absoluteUrl(path)} />;
}

export function JsonLd({ data }: { data: unknown }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p>
          Written with AI assistance and reviewed by a working framer in Palmdale, California. No affiliate
          links yet.
        </p>
        <div className="footer-links">
          <Link href="/calculators">Calculators</Link>
          <Link href="/angle-pack">Angle pack</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/disclosure">Affiliate disclosure</Link>
        </div>
      </div>
    </footer>
  );
}
