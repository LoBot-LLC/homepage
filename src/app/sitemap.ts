import type { MetadataRoute } from "next";
import { listPosts } from "@/lib/blog";
import { absoluteUrl, sitemapEntries } from "@/lib/seo";

/**
 * Generated sitemap: every canonical static route from `ROUTE_SEO` plus every
 * published article (PostgreSQL with the seed fallback), so new posts appear
 * without hand-editing XML. `/products` is absent on purpose — it 308-redirects.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPosts();

  const staticRoutes: MetadataRoute.Sitemap = sitemapEntries().map((entry) => ({
    url: entry.url,
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const articleRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: post.publishedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...articleRoutes];
}
