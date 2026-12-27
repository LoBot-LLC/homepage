import { permanentRedirect } from "next/navigation";

/**
 * Permanent alias for the flagship product page.
 *
 * 308 (not the old 307) so crawlers transfer signals from `/products` to
 * `/products/tecnoindicator`, which is the canonical URL in `ROUTE_SEO.product`.
 */
export default function ProductsIndex() {
  permanentRedirect("/products/tecnoindicator");
}
