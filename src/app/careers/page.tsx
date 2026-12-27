import type { Metadata } from "next";
import { CareersContent } from "@/components/pages/CareersContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, webPageSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("careers");

export default function CareersPage() {
  return (
    <>
      <JsonLd data={webPageSchema("careers")} />
      <CareersContent />
    </>
  );
}
