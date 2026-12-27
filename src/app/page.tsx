import type { Metadata } from "next";
import { HomeContent } from "@/components/pages/HomeContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("home");

export default function HomePage() {
  return <HomeContent />;
}
