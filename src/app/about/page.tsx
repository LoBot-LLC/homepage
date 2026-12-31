import type { Metadata } from "next";
import { AboutContent } from "@/components/pages/AboutContent";
import { getCommunityStats } from "@/lib/github";

export const metadata: Metadata = { title: "About company" };
// Regenerate the page every 60s so the GitHub stats stay live; matches the fetch
// revalidate window in src/lib/github.ts.
export const revalidate = 60;

export default async function AboutPage() {
  const stats = await getCommunityStats();
  return <AboutContent stats={stats} />;
}
