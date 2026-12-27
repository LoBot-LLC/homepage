import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/pages/BlogContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPost } from "@/lib/blog";
import { ROBOTS_NOINDEX, blogPostingSchema, breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found", robots: ROBOTS_NOINDEX };

  const { title, excerpt } = post.translations.en;
  return pageMetadata("blog", {
    title,
    description: excerpt,
    path: `/blog/${slug}`,
    type: "article",
    publishedTime: post.publishedAt,
    authors: [post.author],
  });
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();

  const crumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.translations.en.title, path: `/blog/${slug}` },
  ]);

  return (
    <>
      <JsonLd data={[blogPostingSchema(post), crumbs]} />
      <BlogArticle post={post} />
    </>
  );
}
