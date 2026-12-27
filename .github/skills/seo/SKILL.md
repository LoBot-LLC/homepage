# SEO skill (imported + adapted for this repo)

Source: `addyosmani/web-quality-skills` → `skills/seo/SKILL.md` (v2.0, MIT), fetched from
<https://github.com/addyosmani/web-quality-skills/blob/main/skills/seo/SKILL.md> on 2026-12-25 and
adapted to the Next.js 16 App Router codebase in this repository. A second reference,
`coreyhaines31/marketingskills → seo-audit`, informed the audit-to-action routing below.

## When to use

Any request to improve search visibility, fix/extend meta tags, add structured data, audit crawl
controls, or make a page social-shareable.

## Non-negotiables

1. **Evidence first.** Inspect the rendered HTML/headers (`curl -s <url> | grep`), `robots.txt`,
   sitemap coverage and canonical consistency *before* editing. Fix the source, re-run the same checks.
2. **Never promise rankings.** Lighthouse SEO scores and valid markup are necessary, not sufficient.
   Report indexation/ranking outcomes as pending search-engine validation.
3. **Metadata is per route, not per site.** Every indexable route needs its own title, description,
   canonical, OG and Twitter data.
4. **Describe visible content only.** No schema type, keyword or claim that the page does not show.

## Next.js App Router (this repo's stack)

| Need | Correct API | Trap |
| --- | --- | --- |
| Static meta | `export const metadata: Metadata` | never together with `generateMetadata` in one segment |
| Dynamic meta (slug, DB) | `export async function generateMetadata()` — Server Components only | metadata is render output; do not export from Client Components |
| Relative canonical/OG | `metadataBase` in the **root layout** | without it the build fails / URL is not absolute |
| Title suffix | `title: { default, template: "%s \| LoBot LLC" }` at the root | a child `title` string is templated; use `title.absolute` to opt out |
| Social images | `opengraph-image.tsx` (1200×630, `alt`, `size`) via `next/og` | an explicit `openGraph.images` **overrides** the file; `images: []` suppresses it |
| Canonical | `alternates: { canonical: "/path" }` | paginated pages canonicalise to themselves |
| `next/head` | **forbidden** in App Router | only `metadata` / file conventions |
| Sitemap | `app/sitemap.ts` (`MetadataRoute.Sitemap`) | cannot coexist with `public/sitemap.xml` |
| Robots | `app/robots.ts` (`MetadataRoute.Robots`) | cannot coexist with `public/robots.txt` |
| JSON-LD | `<script type="application/ld+json">` from a Server Component | escape `<` → `\u003c` |

**Shallow merge**: child `openGraph` replaces the parent object wholesale. Spread a shared
`BASE_OPEN_GRAPH` (siteName, locale, alternateLocale) in every page-level object.

## Content rules (linting proxies, not laws)

- Title: unique, topic first, brand where it helps; ~50–60 chars including the suffix. Google may
  rewrite the title link from on-page headings — keep `<h1>` and `<title>` consistent.
- Description: unique, 120–160 chars, page-specific benefit + call to action. Google may choose
  on-page text instead; never duplicate the same sentence across routes.
- Headings: one `<h1>` per page, no skipped levels, descriptive.
- Images: descriptive filename + `alt`, sized, `loading="lazy"` below the fold.
- Internal links: descriptive anchors ("Browse TecnoIndicator forecasts"), never "click here".

## Structured data

Use the most specific type that matches visible content: `Organization`, `WebSite`,
`Product` (flagship), `BlogPosting` (articles), `BreadcrumbList` (hierarchy). Stable absolute URLs
in `@id`. Validate with the Rich Results Test; valid syntax ≠ eligible rich result.

## Crawl controls

- `robots.txt`: allow public pages, disallow `/api/`, reference the absolute sitemap URL.
- Do **not** block `_next/static` (rendering needs it).
- AI crawlers are product-specific (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `Claude-SearchBot`,
  `PerplexityBot`, `Google-Extended`); allow/deny each deliberately, never with a blanket rule.
- `llms.txt` is optional and experimental — keep it accurate or drop it; it is not a ranking factor.
- 404s: keep them `noindex`, never soft-404 into a 200 page.

## International

`hreflang` requires **distinct URLs** per language. This site translates client-side on one URL, so it
must not emit invented `/es|/vi` alternates; express translations via `openGraph.alternateLocale` and
`<html lang>` instead.

## Audit output format

Group findings as **Critical / High / Medium / Low**, each with: evidence (command + output),
affected routes, fix, and how it was re-verified. Keep crawl/index findings separate from content
authority; do not invent ranking weights.
