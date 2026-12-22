"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function normalize(value: string): string {
  if (!value || value === "/") return "/";
  return value.replace(/\/$/, "");
}

const links = [
  ["/", "Notes"],
  ["/calculators", "Calculators"],
  ["/angle-pack", "Angle pack"],
  ["/about", "About"],
  ["/privacy", "Privacy"],
  ["/disclosure", "Disclosure"],
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" href="/">
          <span className="brand-mark">Chalk Line</span>
          <span className="brand-tag">Job-site notes from Palmdale</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {links.map(([href, label]) => {
            const path = normalize(pathname ?? "");
            const current =
              href === "/calculators"
                ? path === "/calculators" || path.startsWith("/calculators/")
                : path === normalize(href);
            return (
              <Link key={href} href={href} aria-current={current ? "page" : undefined}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
