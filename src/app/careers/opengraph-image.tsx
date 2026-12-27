import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";
import { ROUTE_SEO } from "@/lib/seo";

export const alt = ROUTE_SEO.careers.ogAlt;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  const route = ROUTE_SEO.careers;
  return ogCard({ eyebrow: "Careers", title: route.title, subtitle: route.description });
}
