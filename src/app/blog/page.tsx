import type { Metadata } from "next";
import { BlogList } from "@/components/pages/BlogContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { listPosts } from "@/lib/blog";
import { pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("blog");
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await listPosts();
  return (
    <>
      <JsonLd data={webPageSchema("blog")} />
      <BlogList posts={posts} />
    </>
  );
}
