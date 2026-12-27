import type { Metadata } from "next";
import { AboutContent } from "@/components/pages/AboutContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCommunityStats } from "@/lib/github";
import { pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("about");
export const revalidate = 3600;

export default async function AboutPage() {
  const stats = await getCommunityStats();
  return (
    <>
      <JsonLd data={webPageSchema("about")} />
      <AboutContent stats={stats} />
    </>
  );
}
