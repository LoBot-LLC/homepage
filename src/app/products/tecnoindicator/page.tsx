import type { Metadata } from "next";
import { ProductContent } from "@/components/pages/ProductContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { ROUTE_SEO, breadcrumbSchema, pageMetadata, productSchema } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("product");

const crumbs = breadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "TecnoIndicator", path: ROUTE_SEO.product.path },
]);

export default function TecnoIndicatorPage() {
  return (
    <>
      <JsonLd data={[productSchema(), crumbs]} />
      <ProductContent />
    </>
  );
}
