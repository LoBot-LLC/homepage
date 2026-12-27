import type { MetadataRoute } from "next";
import { ALLOWED_CRAWLERS, ROBOTS_DISALLOW, SITE_URL, absoluteUrl } from "@/lib/seo";

/**
 * Crawl policy. Search engines *and* AI agents are welcome on public pages
 * (product marketing depends on discoverability); JSON APIs are not content and
 * are disallowed. The sitemap URL is absolute, as crawlers require.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [...ALLOWED_CRAWLERS],
        allow: "/",
        disallow: [...ROBOTS_DISALLOW],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
