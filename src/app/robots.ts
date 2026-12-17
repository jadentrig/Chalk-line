import type { MetadataRoute } from "next";
import { resolveOrigin } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const origin = resolveOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/stats", "/api/"],
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml`, host: origin } : {}),
  };
}
