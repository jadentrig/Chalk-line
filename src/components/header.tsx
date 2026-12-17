"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Notes"],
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
            const current = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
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
