import type { Metadata } from "next";
import { SiteHeader } from "@/components/header";
import { SiteFooter } from "@/components/site";
import { ViewBeacon } from "@/components/view-beacon";
import { absoluteUrl, resolveOrigin, siteDescription, siteName } from "@/lib/site";
import "./globals.css";

const origin = resolveOrigin();

export const metadata: Metadata = {
  metadataBase: origin ? new URL(`${origin}/`) : undefined,
  title: {
    default: "Chalk Line — job-site notes for framers and carpenters",
    template: "%s · Chalk Line",
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName }],
  openGraph: {
    type: "website",
    siteName: siteName,
    title: "Chalk Line — job-site notes for framers and carpenters",
    description: siteDescription,
    locale: "en_US",
    ...(origin ? { url: absoluteUrl("/") } : {}),
  },
  twitter: {
    card: "summary",
    title: "Chalk Line — job-site notes for framers and carpenters",
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <ViewBeacon />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
