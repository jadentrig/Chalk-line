import type { MetadataRoute } from "next";
import { resolveOrigin } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const origin = resolveOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    ...(origin
      ? { sitemap: `${origin}/sitemap.xml`, host: "https://jadentrig.github.io" }
      : {}),
  };
}
