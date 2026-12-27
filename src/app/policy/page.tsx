import type { Metadata } from "next";
import { PolicyContent } from "@/components/pages/PolicyContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("policy");

export default function PolicyPage() {
  return (
    <>
      <JsonLd data={webPageSchema("policy")} />
      <PolicyContent />
    </>
  );
}
