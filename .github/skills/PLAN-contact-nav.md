# PLAN — "Contact us" must reach chapter 05 / portal from every route

Status: implemented
Skill used: [`next-dev-loop`](https://www.skills.sh/vercel/next.js/next-dev-loop) (vercel/next.js) — installed in
`.agents/skills/next-dev-loop/`, recorded in `.github/skills/SKILL.md`.

---

## 1. The defect, stated exactly

The shared layout mounts `<Navbar>` on **every** route. Its primary CTA is:

```tsx
// src/components/Navbar.tsx (before)
<button type="button" onClick={() => scrollToTarget("#contact", -20)}>
  {t.home.cta.contact}
</button>
```

`#contact` is chapter 05 of the **home page only**:

```tsx
// src/components/pages/HomeContent.tsx
<Chapter index={5} id="contact" label="Contact">
  … 05 / portal → "Ready to make future-ready decisions?" …
```

So on `/about`, `/policy`, `/products`, `/products/tecnoindicator`, `/blog`, `/blog/[slug]` and `/careers` the
query `document.querySelector("#contact")` returns `null`. `scrollToTarget()` returns silently (`if (!el) return`)
and the browser stays exactly where it was: a dead control.

Two secondary defects make the naive fix ("just make it a link to `/#contact`") fail as well:

1. `src/components/fx/SmoothScroll.tsx` calls `scrollToTop()` on **every** `pathname` change and never reads
   `window.location.hash`, so a cross-route fragment is thrown away the moment the new route commits.
   (This matches the known App Router behaviour: fragments are not reliably re-applied per route, and any
   custom scroller that owns scroll position — Lenis here — wins over the browser's native jump.)
2. The destination section mounts a frame or two after navigation, and the one-per-session `Preloader` holds
   `.no-scroll` (`overflow: hidden`) on `<html>` while it runs, so an immediate scroll would either miss the
   element or be swallowed by the scroll lock.

Global lock of the target: the CTA is also **not reachable at all on phones** — the desktop CTA is
`hidden sm:inline-flex` and the mobile overlay has no contact entry.

## 2. Fix design (contract)

| Route | CTA `href` | Click behaviour |
|-------|-----------|-----------------|
| `/` | `#contact` | `preventDefault()` → Lenis smooth scroll, `offset: -20` (unchanged feel) |
| any other route | `/#contact` | real navigation (`next/link`), then hash resolution on the home route |

Because the CTA is a real `<a>` (not a `<button>`), it also works without JS, on middle-click and on
"open in new tab", and Next prefetches `/` on hover.

Hash resolution contract (`scrollToId`, `src/lib/scroll.ts`):

- waits for `document.getElementById(id)` **and** for the `.no-scroll` lock to clear (rAF poll, bounded);
- is a no-op for an absent/invalid fragment and for a route that has no such anchor;
- re-runs one corrective pass after Lenis settles, because `ScrollTrigger.refresh()` and late images move
  the section while the tween is in flight;
- returns a cancel function so effect cleanup can abort it.

## 3. Workstreams

Each workstream is sized for one subagent, owns disjoint files, and has its own gate. They were executed
sequentially in this environment (no subagent runtime is exposed to this session); the file ownership and
gates below are unchanged.

### W1 — navigation contract (foundation, must land first)

Files: `src/lib/navigation.ts` (new), `src/lib/scroll.ts`.

- [x] `HOME_PATH`, `CONTACT_ID`, `CONTACT_HASH` (`#contact`), `CONTACT_HREF` (`/#contact`).
- [x] `isHomePath(pathname)` — tolerates `null`/`undefined` (prerender), trailing slash, query and hash.
- [x] `contactHref(pathname)` — `#contact` on home, `/#contact` everywhere else.
- [x] `hashId(hash)` — `"#contact"`/`"contact"` → `"contact"`, empty/compound → `null` (no selector injection).
- [x] `scrollToId(id, { offset, maxFrames, settle, settleDelay })` — the waiting/correcting scroller described above
      (it takes the resolved id, so `navigation.ts` stays the only place that parses fragments).

Gate: `npm test` (new unit tests, W3) green; no change to `scrollToTarget`/`scrollToTop` signatures.

### W2 — wire the chrome (depends on W1)

Files: `src/components/Navbar.tsx`, `src/components/fx/SmoothScroll.tsx`.

- [x] Desktop CTA becomes `<Link href={contactHref(pathname)} data-testid="nav-contact">`; on `/` it
      `preventDefault()`s and keeps the Lenis scroll with `-20` offset, elsewhere it lets the router navigate.
- [x] Mobile overlay gains the same CTA as a full-width button (`data-testid="nav-contact-mobile"`), closing
      the overlay on click — previously phones had no path to chapter 05 at all.
- [x] `SmoothScroll` route effect: `hashId(window.location.hash)` → `scrollToId(id, { offset: -20 })`, otherwise
      `scrollToTop()`; `ScrollTrigger.refresh()` still runs once per route.
- [x] The global in-page anchor handler now uses `scrollToTarget(hash, -20)` instead of `scrollIntoView`, so
      in-page anchors and the nav CTA cannot fight each other (Lenis owns both).

Gate: `/about` SSR HTML ships `<a href="/#contact" data-testid="nav-contact">`, `/` ships `href="#contact"`.

### W3 — guards (depends on W1+W2)

Files: `scripts/contact-nav.test.mjs` (new), `package.json` (`test:world` file list).

- [x] Unit: `isHomePath`, `contactHref`, `hashId` (the full route table above).
- [x] Behaviour: `scrollToId` refuses to scroll while `.no-scroll` is set, then scrolls exactly once with
      `{ offset: -20, duration: 1.2 }`; one corrective pass absorbs a late layout shift and backs off as soon as the
      visitor scrolls or presses a key; gives up on an absent section; cancel aborts the pending frame.
- [x] Source: the CTA is a link driven by `contactHref(pathname)` (no bare `<button onClick=…scrollToTarget…>`),
      the mobile CTA exists, `#contact` is defined by chapter 05 only, and `SmoothScroll` reads the hash.

Gate: `npm test` (102/102), `npm run typecheck`, `npm run lint`, `npm run build` all clean.

### W4 — documentation (depends on W1–W3)

Files: `README.md`, `.github/skills/SKILL.md` (new), `.github/skills/PLAN-contact-nav.md` (this file).

- [x] Tech-stack row for the cross-route navigation layer + the agent-skill tooling.
- [x] Project structure tree: `.agents/`, `.github/skills/`, `skills-lock.json`, `src/lib/navigation.ts`,
      `scripts/contact-nav.test.mjs`; regenerate the file count.
- [x] "The scroll contract" gains the deep-link rule and the CTA table.
- [x] Quality checks section updated with the new guard file and the verified counts.

Gate: README tree matches `find` output 1:1; no stale path in the README.

## 4. Runtime verification (next-dev-loop)

The skill pairs two views: `/_next/mcp` (framework truth) and `agent-browser` (browser truth).

- `/_next/mcp` — preflight passed: `get_compilation_issues` → `{"issues":[]}`, `get_routes` lists all 11 routes.
- `agent-browser` — installed (0.45.1) but **cannot be provisioned here**: Chrome for Testing is fetched from
  `googlechromelabs.github.io`, which this sandbox cannot reach. Browser-truth checks were therefore done on
  the server-rendered HTML (`curl` of every route) plus the DOM-level behavioural test above, and this is
  recorded in `.github/skills/SKILL.md` as the documented fallback.
