# PLAN — Per-route SEO & metadata (task 3)

Branch: `arena/90c4ebc7-lobot-homepage` · base `35fbbbd` · owner: agent + subagent workstreams
Skill used: `.github/skills/seo/SKILL.md` (imported from `addyosmani/web-quality-skills/skills/seo`, MIT)
Reference docs fetched: Next.js 16 `generateMetadata`, `opengraph-image`, `sitemap.xml`, `robots.txt` conventions.

## 1. Audit (what exists today)

| Rule | State |
| --- | --- |
| `metadataBase` | **missing** → every relative canonical/OG URL would fail |
| Title template | present in root layout (`%s | LoBot LLC`) + `default` |
| Per-route `description` | **missing** on `/`, `/about`, `/blog`, `/careers`, `/policy` |
| Canonical (`alternates.canonical`) | **missing** everywhere |
| OpenGraph | **missing** everywhere |
| Twitter card | **missing** everywhere |
| OG image | **missing** everywhere |
| Structured data (JSON-LD) | **missing** (`Organization`, `WebSite`, `Product`, `BlogPosting`) |
| `sitemap.xml` | static hand-written file, 7 entries, stale `lastmod`, no auto-inclusion of DB posts |
| `robots.txt` | static, correct-ish (allows everything incl. `/api/`) but has no absolute sitemap URL and duplicates the `User-agent: *` block |
| Favicon | **missing** (`src/app/icon.png`) |
| `/products` index | `redirect()` → `307` temporary instead of `308` permanent |
| `next/head` | not used ✔ (App Router — `next/head` must never be reintroduced) |

## 2. Decisions

1. **One metadata factory** — `src/lib/seo.ts` is the single source of truth: `SITE_URL`, `ROUTE_SEO`
   registry (path, title, description, priority, changeFrequency) and `pageMetadata(key, overrides)`.
   Pages never hand-roll partial metadata objects; they call the factory so canonical/OG/Twitter/robots
   can never drift apart again.
2. **`metadataBase` once in the root layout**, from `NEXT_PUBLIC_SITE_URL` with a validated fallback.
   Relative canonicals then serialise to absolute URLs.
3. **File-based OG images** (`opengraph-image.tsx` per route, rendered with `next/og` `ImageResponse`,
   1200×630) rather than hand-listed `openGraph.images`: file metadata wins, gets a content-hashed URL
   and is cache-busted on deploy. Because a page-level `openGraph.images` would *override* the file,
   `pageMetadata()` intentionally never sets `images`.
4. **Shallow-merge guard**: `openGraph`/`twitter` are built by spreading `BASE_OPEN_GRAPH` so the child
   object keeps `siteName`, `locale`, `alternateLocale` instead of dropping them.
5. **No `hreflang`**: the language switcher is client-side on a single URL (`document.documentElement.lang`
   is patched at runtime), so invented `/es/...` alternates would be dead links. `openGraph.alternateLocale`
   documents the translations instead. Revisit only if real localised routes are added.
6. **`sitemap.ts` / `robots.ts` replace the static files** in `public/` (Next.js forbids both forms at the
   same path). Sitemap pulls live posts via `listPosts()` (DB with seed fallback) so new articles appear
   without editing XML.
7. **JSON-LD**: `<JsonLd>` server component + builders in `src/lib/seo.ts`
   (`organizationSchema`, `websiteSchema`, `productSchema`, `blogPostingSchema`, `breadcrumbSchema`).
   Only describes visible content; escaped with `<` → `\u003c`.
8. `/products` becomes `permanentRedirect` (308) — it is a permanent alias for the flagship product page.

## 3. Workstreams

| # | Workstream | Files |
| --- | --- | --- |
| W1 | Metadata core | `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/icon.png` |
| W2 | Per-route metadata + OG cards | `app/page.tsx`, `about/`, `blog/`, `blog/[slug]/`, `careers/`, `policy/`, `products/tecnoindicator/` (+ `opengraph-image.tsx` each), `src/lib/og.tsx` |
| W3 | Crawl surface | `src/app/sitemap.ts`, `src/app/robots.ts`, delete `public/{robots.txt,sitemap.xml}`, `src/app/products/page.tsx` |
| W4 | Structured data | `src/components/seo/JsonLd.tsx`, layout + product + blog post + home |
| W5 | Guards | `scripts/seo.test.mjs`, `package.json` (`test:seo`, `test`), README |

## 4. Acceptance criteria

- `npm test` green (existing 82 + new SEO suite), `npm run typecheck`, `npm run lint`, `npm run build` clean.
- Served HTML for `/`, `/about`, `/blog`, `/blog/<slug>`, `/careers`, `/policy`, `/products/tecnoindicator`:
  `<title>`, `<meta name="description">`, `<link rel="canonical">` (absolute, self-referencing),
  `og:title`, `og:description`, `og:url`, `og:image` (absolute, reachable, `image/png`),
  `twitter:card=summary_large_image`, `twitter:title`, plus JSON-LD `Organization` + `WebSite`.
- `/products/tecnoindicator` also emits `Product` JSON-LD; `/blog/<slug>` emits `BlogPosting`.
- Titles unique and ≤ 60 chars incl. template; descriptions unique, 120–160 chars.
- `/robots.txt` and `/sitemap.xml` served by route handlers, sitemap lists every indexable route + all posts.
- `/products` → 308 to `/products/tecnoindicator`; unknown route → 404 with `noindex`.
- README documents the SEO layer, new files, env var and verification commands.
