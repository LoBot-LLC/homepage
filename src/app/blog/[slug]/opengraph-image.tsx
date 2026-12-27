import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";
import { SITE_NAME, clampDescription, ROUTE_SEO } from "@/lib/seo";
import { getPost } from "@/lib/blog";

export const alt = "LoBot LLC blog article";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/**
 * Per-article social card. `params` is a Promise in the App Router (v16) — same
 * data source as the page, so the card can never describe a different post.
 */
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  const fallback = ROUTE_SEO.blog;

  if (!post) {
    return ogCard({ eyebrow: "Blog", title: fallback.title, subtitle: fallback.description });
  }

  return ogCard({
    eyebrow: "Blog",
    title: post.translations.en.title,
    subtitle: clampDescription(post.translations.en.excerpt, 140),
    footer: `${post.author} · ${post.publishedAt} · ${SITE_NAME}`,
  });
}
