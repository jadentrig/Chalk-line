import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateBox } from "@/components/affiliate-box";
import { Canonical, JsonLd } from "@/components/site";
import { getArticle, getArticles } from "@/lib/articles";
import { renderMarkdown } from "@/lib/markdown";
import { absoluteUrl, formatDate, resolveOrigin, siteName } from "@/lib/site";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Note not found" };
  const origin = resolveOrigin();
  const path = `/articles/${article.slug}`;
  return {
    title: article.title,
    description: article.description,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      publishedTime: article.date,
      modifiedTime: article.updated,
      ...(origin ? { url: absoluteUrl(path) } : {}),
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const all = await getArticles();
  const related = article.related
    .map((relatedSlug) => all.find((item) => item.slug === relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const origin = resolveOrigin();
  const path = `/articles/${article.slug}`;
  const url = absoluteUrl(path);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.title,
        description: article.description,
        datePublished: article.date,
        dateModified: article.updated,
        inLanguage: "en-US",
        ...(origin ? { mainEntityOfPage: url, url } : {}),
        author: {
          "@type": "Organization",
          name: siteName,
          description:
            "Notes written with AI assistance and reviewed by a working framer in Palmdale, California.",
        },
        publisher: { "@type": "Organization", name: siteName },
      },
      {
        "@type": "FAQPage",
        ...(origin ? { url } : {}),
        mainEntity: article.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <main id="content" className="wrap">
      <Canonical path={path} />
      <JsonLd data={graph} />
      <article className="article-sheet">
        <p className="crumbs">
          <Link href="/">Notes</Link> / <span>{article.title}</span>
        </p>
        <p className="meta">
          <span className="chip">{article.intent}</span>
          <time dateTime={article.date}>Published {formatDate(article.date)}</time>
          {article.updated !== article.date ? (
            <time dateTime={article.updated}>Updated {formatDate(article.updated)}</time>
          ) : null}
        </p>
        <h1>{article.title}</h1>
        <p className="note">
          Prices and ranks are tied to a public source and a date. They move. This is job-site judgment from
          framing work, not a lab test, and there are no affiliate links on this page.
        </p>
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(article.body) }} />
        <section className="faq">
          <h2>Questions people ask</h2>
          {article.faqs.map((faq) => (
            <div className="faq-item" key={faq.q}>
              <h3>{faq.q}</h3>
              <p>{faq.a}</p>
            </div>
          ))}
        </section>
        <AffiliateBox kind="tools" />
        {related.length > 0 ? (
          <section className="related">
            <h2>Related notes</h2>
            <ul>
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/articles/${item.slug}`}>{item.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </main>
  );
}
