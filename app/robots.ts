import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Everything not disallowed is crawlable. /api/og stays allowed because
      // it serves every page's og:image and some link-preview bots (e.g.
      // X/Twitter) honor robots.txt. No "Allow: /" line: parsers that use the
      // first matching rule would let it override the Disallow lines.
      allow: "/api/og",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: "https://www.fiscalio.app/sitemap.xml",
  };
}
