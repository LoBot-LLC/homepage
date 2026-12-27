/**
 * Route-aware navigation targets.
 *
 * Some anchors only exist on one route. The clearest case is the "Contact us"
 * CTA in the shared `<Navbar>`: chapter 05 of the home page
 * (`#contact` → "05 / portal" → "Ready to make future-ready decisions?") is the
 * only place in the site that defines it. The navbar renders on every route, so
 * it has to know whether the *current* route owns that anchor:
 *
 *   on  `/`        → `#contact`   (smooth in-page scroll, Lenis owns it)
 *   on  `/about`   → `/#contact`  (a real navigation, then hash resolution)
 *
 * Everything here is pure so it can be unit-tested (see
 * `scripts/contact-nav.test.mjs`) without a browser.
 */

export const HOME_PATH = "/";
export const CONTACT_ID = "contact";
export const CONTACT_HASH = `#${CONTACT_ID}`;
/** Absolute form, for routes that have to travel back to the home page first. */
export const CONTACT_HREF = `${HOME_PATH}${CONTACT_HASH}`;

/**
 * True when `pathname` is the home route. Tolerates `null`/`undefined`
 * (the router report before hydration), a trailing slash, and a query/hash
 * suffix so a hand-built string still resolves correctly.
 */
export function isHomePath(pathname: string | null | undefined): boolean {
  if (pathname == null) return true;
  const path = pathname.split(/[?#]/)[0];
  return path === "" || path === HOME_PATH;
}

/** What a click on the "Contact us" CTA has to do on the current route. */
export type ContactAction = { kind: "scroll"; hash: string } | { kind: "navigate"; href: string };

/**
 * The one decision behind the CTA: on the home route the anchor is already on
 * the page, so the click is an in-page scroll; on any other route it is a real
 * navigation to `/#contact` (which `SmoothScroll` then resolves).
 *
 * Keeping it here — instead of inline in the handler — means the click contract
 * is unit-tested against the same code the navbar runs.
 */
export function contactAction(pathname: string | null | undefined): ContactAction {
  return isHomePath(pathname)
    ? { kind: "scroll", hash: CONTACT_HASH }
    : { kind: "navigate", href: CONTACT_HREF };
}

/**
 * The `href` the "Contact us" CTA must carry on `pathname`.
 * Home: a bare fragment (in-page). Everywhere else: `/#contact`.
 */
export function contactHref(pathname: string | null | undefined): string {
  const action = contactAction(pathname);
  return action.kind === "scroll" ? action.hash : action.href;
}

/**
 * Normalise a fragment to a DOM id. `"#contact"` and `"contact"` both give
 * `"contact"`; an empty fragment or anything that is not a plain id gives
 * `null`, so the value can never leak into a selector it does not belong in.
 */
export function hashId(hash: string | null | undefined): string | null {
  if (!hash) return null;
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  return /^[A-Za-z0-9][\w:.-]*$/.test(raw) ? raw : null;
}
