import type { MetadataRoute } from "next";
import { getArticles, publicPaths } from "@/lib/articles";
import { absoluteUrl, resolveOrigin } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();
  const origin = resolveOrigin();
  return publicPaths(articles).map((path) => {
    const article = articles.find((item) => path === `/articles/${item.slug}`);
    return {
      url: origin ? absoluteUrl(path) : path,
      lastModified: article?.updated ?? "2026-12-17",
    };
  });
}
