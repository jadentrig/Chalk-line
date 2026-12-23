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
      lastModified:
        article?.updated ??
        (path === "/contact" ||
        path === "/privacy" ||
        path === "/disclosure" ||
        path === "/calculators/concrete" ||
        path === "/calculators/deck-board-spacing" ||
        path === "/calculators/sheathing-siding-quantity"
          ? "2026-12-23"
          : path.startsWith("/calculators") || path === "/angle-pack"
            ? "2026-12-22"
            : "2026-12-17"),
    };
  });
}
