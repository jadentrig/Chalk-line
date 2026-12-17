import Link from "next/link";
import { Canonical, JsonLd } from "@/components/site";
import { getArticles } from "@/lib/articles";
import { absoluteUrl, formatDate, resolveOrigin, siteDescription, siteName } from "@/lib/site";

export const dynamic = "force-static";

export default async function HomePage() {
  const articles = await getArticles();
  const origin = resolveOrigin();
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    description: siteDescription,
    ...(origin ? { url: absoluteUrl("/") } : {}),
  };

  return (
    <main id="content" className="wrap">
      <Canonical path="/" />
      <JsonLd data={website} />
      <section className="hero">
        <h1>Notes from the cut line, not the ad circular.</h1>
        <p className="lede">
          Chalk Line is a small set of practical notes on job-site gear, cordless-tool gifts, and the home
          projects worth doing before you buy another tool.
        </p>
        <p className="fine">
          The writing is done with AI assistance and reviewed by a working framer and carpenter in Palmdale,
          California. Nothing here is a paid placement.{" "}
          <Link href="/disclosure">Affiliate disclosure</Link>.
        </p>
      </section>
      <ul className="card-list">
        {articles.map((article) => (
          <li className="card" key={article.slug}>
            <p className="meta">
              <span className="chip">{article.intent}</span>
              <time dateTime={article.date}>{formatDate(article.date)}</time>
            </p>
            <Link className="title" href={`/articles/${article.slug}`}>
              {article.title}
            </Link>
            <p>{article.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
