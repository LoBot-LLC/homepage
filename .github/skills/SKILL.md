# Skills used for the TecnoIndicator launch video + "LoBot 2026 Recap"

Date: 2026-12-26

## `frontend-design` (fetched)

- Source: https://skills.sh/anthropics/skills/frontend-design
- Repository: `anthropics/skills`
- Path: `skills/frontend-design/SKILL.md`
- Commit: `719bc4d770751e89b8937629f83a2f87bcdef070` (`git ls-remote https://github.com/anthropics/skills HEAD`)
- SHA-256 of the fetched markdown: `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`
- Lockfile: `skills-lock.json` → `skills.frontend-design`

### What it prescribes

- Design like a design lead at a studio: make deliberate, opinionated choices for
  the specific brief instead of templated defaults. Ground the design in the
  subject matter and its audience.
- Treat typography as the personality of the page: one or two clearly distinct
  families, a clear type scale, default line lengths under ~80 characters.
  Avoid generic tells such as single-word accenting in headlines, all-caps
  labels, and unneeded labels above content.
- Visual structure is information: borders, outlines, numbering and dividers
  must encode something real, not decorate.
- Be restrained with non-user-triggered motion. One orchestrated reveal beats
  scattered fade-and-slide entrances on every section.
- Spend boldness in one place; keep everything around it quiet. Build to a
  quality floor without announcing it: responsive down to mobile, visible
  keyboard focus, reduced motion respected, accessible contrast.
- Write copy from the end user's perspective, in plain language, with active
  verbs and consistent action names.
- Work in two passes: plan (colour, type, layout, principles), review the plan
  against the brief, then build and self-critique with screenshots where
  possible.

### How it was applied here

- **TecnoIndicator launch video section** (`src/components/pages/ProductContent.tsx`):
  placed between the illustrative `ScenarioChart` dashboard (`</PageHero>`) and
  the "Core problem" chapter. It reuses the existing `Section`, `SectionHead`
  (`index="00"`) and `Reveal` components, the rounded
  `aspect-video` frame with the product's teal-tinted edge
  (`rounded-[1.8rem] border-teal-400/20 bg-black`), and the black video
  canvas so the footage reads as the single focal element without competing
  chrome.
- **Blog video renderer** (`src/components/pages/BlogContent.tsx`): the
  `__VIDEO__:` marker renders inside a `<figure className="my-10">` with a
  `rounded-2xl border border-[var(--edge)] bg-black` frame and the same mono
  uppercase caption style as `__IMAGE__:`, so it sits in the established
  editorial rhythm of the article.
- **Copy**: all video titles, descriptions and aria labels live in
  `en.ts`, `es.ts` and `vi.ts` under `product.launchVideo` (and the blog body
  in each locale), so no language falls back to English silently and every
  label is written for the reader.
- **Accessibility / quality floor**: `controls`, `playsInline`,
  explicit `width={1280} height={720}`, `aria-label`, `preload="metadata"`,
  and `loading="lazy"` on below-the-fold video.

## Local skills used

### `modern-web-guidance` (guide: `lazy-load-video-and-audio`)

- Pair `loading="lazy"` with explicit integer `width` and `height` attributes to
  reserve layout space and avoid layout shift.
- Include `controls` so users keep full playback control, and
  `preload="metadata"` so duration/poster metadata loads without downloading
  the whole file.
- Keep a progressive-enhancement fallback (`<source type="video/mp4">`) and
  never autoplay video with sound.
- Applied in both the ProductContent launch video and the BlogContent
  `__VIDEO__:` renderer. `loading` is passed via
  `{...({ loading: "lazy" } as Record<string, string>)}` because the installed
  React `VideoHTMLAttributes` type does not declare `loading` on `<video>`;
  the attribute still ships in SSR HTML.

### `writing-plans`

- Used to structure this work as the plan at
  `docs/plans/2026-12-26-tecnoindicator-video-and-lobot-2026-recap.md`:
  exact files, interfaces, tests first, then implementation, followed by full
  verification (`npm test`).

## `seo` (fetched) — 2026-12-25

- Source: <https://www.skills.sh/addyosmani/web-quality-skills/seo>
- Repository: `addyosmani/web-quality-skills`, path `skills/seo/SKILL.md`, MIT
- Commit: `afa8da942115f2961fdbfa80807ea0b232ff6c00` (`git ls-remote https://github.com/addyosmani/web-quality-skills HEAD`)
- SHA-256 of the fetched markdown: `57cd16566c2c706186b643644dec2884da89c42f296843364c65a40a4d566ae6`
- Lockfile: `skills-lock.json` → `skills.seo`
- Verbatim copy: `.github/skills/seo/upstream-SKILL.md`; repo-adapted procedure:
  `.github/skills/seo/SKILL.md`; plan + acceptance criteria:
  `.github/skills/seo/PLAN-SEO-METADATA.md`
- Second reference (audit routing): <https://www.skills.sh/coreyhaines31/marketingskills/seo-audit>

### What it prescribes

- Work evidence-first: inspect the rendered HTML, response headers, `robots.txt`, sitemap
  coverage and canonical consistency **before** editing; fix the source and re-run the same
  checks. Separate crawl/index findings from content authority, and never promise rankings.
- Titles are unique, topic-first, ~50–60 characters as a linting proxy; descriptions are unique,
  ~150–160 characters; headings are a single unambiguous `<h1>` with no skipped levels.
- Canonicals are self-referencing and absolute; one URL form per page; paginated pages
  canonicalise to themselves; `/robots.txt` allows public pages, blocks API paths, references an
  absolute sitemap; sitemaps carry `lastmod`/`changefreq`/`priority` and only canonical URLs.
- Structured data should use the most specific accurate type (Organization, Article, Product,
  FAQ, Breadcrumb), describe visible content, keep stable absolute `@id`s, and be validated in a
  Rich Results test rather than assumed from syntax.
- `hreflang` requires distinct URLs per language; `llms.txt` is optional and experimental;
  crawler controls are product-specific and must be audited per user agent.

### How it was applied here

- **`src/lib/seo.ts`** — one registry (`SITE_URL`, `ROUTE_SEO`, `pageMetadata()`, sitemap/robots
  data, JSON-LD builders). Six indexable routes, unique titles inside the 62-character template
  budget (`%s | LoBot LLC`), unique 120–158-character descriptions clipped at word boundaries,
  absolute self-referencing canonicals and `og:url`.
- **`src/app/layout.tsx`** — `metadataBase`, `title.default`/`title.template`, default
  OpenGraph/Twitter copy, `formatDetection`, viewport `themeColor`, and `Organization` +
  `WebSite` JSON-LD once for the whole tree. `robots` deliberately lives per page so the 404's
  automatic `noindex` is never contradicted by a layout-level `index, follow`.
- **Per-route metadata** — `/`, `/about`, `/blog`, `/blog/[slug]` (article type, published /
  modified dates, author), `/careers`, `/policy`, `/products/tecnoindicator`, each spreading the
  shared `BASE_OPEN_GRAPH` because Next merges metadata shallowly.
- **Social cards as files** — `opengraph-image.tsx` per route (1200×630, `next/og`, shared
  `src/lib/og.tsx` renderer, per-article card driven by the same `getPost()` lookup). Metadata
  never sets `openGraph.images`, because an explicit array would override the generated card.
- **Crawl surface** — `src/app/robots.ts` (absolute `Sitemap:`/`Host:`, `Disallow: /api/`,
  explicit allow rules for search *and* AI agents) and `src/app/sitemap.ts` (registry + live
  posts, hourly revalidation) replace the old static `public/robots.txt` / `public/sitemap.xml`.
  `public/llms.txt` stays as the optional manifest.
- **Internal linking / semantics** — `/products` became a **308** (was 307) so crawlers
  consolidate it with `/products/tecnoindicator`; the favicon now ships through the `app/icon.png`
  convention.
- **No `hreflang`** — the site translates in place on a single URL, so invented `/es|/vi`
  alternates would be dead links; translations are declared via
  `openGraph.alternateLocale` until real localised routes exist.
- **Guards** — `scripts/seo.test.mjs` (38 tests, `npm run test:seo`, part of `npm test`) asserts
  every rule above at source level, so metadata cannot drift silently.
- **Still open** — search-engine indexation, Rich Results eligibility and Lighthouse SEO scores
  require a live crawl of the deployed domain; only the rendered output and the guards are proven
  locally.
