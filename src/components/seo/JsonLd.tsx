import type { JsonLdNode } from "@/lib/seo";

/**
 * Renders JSON-LD structured data from a Server Component.
 *
 * `<` is escaped to `\u003c` so a post title/excerpt containing markup can never
 * terminate the script element early (the classic `</script>` injection).
 */
export function JsonLd({ data }: { data: JsonLdNode | JsonLdNode[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
