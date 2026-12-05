# LoBot TecnoIndicator v1.0 Launch Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a new, short trilingual blog article announcing the official launch of LoBot TecnoIndicator v1.0, with a cover image, two contextual inline images, and two same-tab call-to-action buttons.

**Architecture:** The blog is a seeded editorial data pipeline: `SEED_POSTS` in `src/lib/blog.ts` is synced into PostgreSQL (`blog_posts`) by `ensureReady()` and exposed through `/api/blog`, `/blog`, and `/blog/[slug]`. `BlogContent.tsx` interprets body sentinel strings (`__SUBTITLE__:`, `__IMAGE__:`, `__CTA__`, `__CAREERS_CTA__`); this plan adds one new sentinel, `__LAUNCH_CTA__`, dedicated to this launch article. All UI strings come from `src/i18n/{en,es,vi}.ts`, so existing translated button labels are reused.

**Tech Stack:** Next.js 16.4.5 App Router, React 19.2.6, TypeScript 5.9, Tailwind CSS 4.1.17, Drizzle ORM 0.45.2 + PostgreSQL, ESLint 9, npm.

**Spec:** The user request delivered with this task (verbatim requirements below).

## Global Constraints

- Article date of writing: **2026-12-04** (`publishedAt: "2026-12-04"`); author exactly **"LoBot LLC Team"** (`author` field; UI prepends `By` via `t.blog.by`).
- Estimated reading time is already rendered automatically by `BlogArticle` from body word count (`readingTime()` in `BlogContent.tsx`); do not hard-code it.
- All three locales required: `en`, `es`, `vi`. Vietnamese copy must follow Vietnamese newspaper convention (VNExpress/Tuoi Tre/Bao Thanh Nien): short declarative lead, active voice, concrete figures, correct tone marks and grammar, no English-style padding.
- Article structure: exactly three main parts — introduction of the announcement, main feature sets, meaning for business owners and logistics managers — followed by a strong closing CTA paragraph.
- Cover image: `/images/blog/lobot tecnoindicator release v1.0.png`.
- Inline images (verbatim paths): `/images/blog/lobot tecnoindicator energy forecast.png` in the features part; `/images/blog/business contract.png` in the business/logistics impact part. Use `__IMAGE__:<path>|<alt>|<caption>` markers with locale-specific alt/caption text.
- Buttons (exact visible labels, from i18n keys `t.blog.tryTecnoIndicator` / `t.blog.applyNow`): "Try TecnoIndicator" → `<a>` to **https://tecnoindicator-lobot.vercel.app** with **no `target="_blank"`** (same tab); "Apply now!" → `<Link href="/careers#apply">` (same page/tab, landing on the careers application box with `id="apply"`).
- Use native `<a>` for URL navigation, with accessible names equal to visible text; no ARIA role overrides, no `tabindex`, no added dependencies.
- Do not change dependency versions or add packages. Do not create git commits; the coordinator handles the single final commit/push after all verification.
- Research facts already verified against the live product site (https://tecnoindicator-lobot.vercel.app) and GitHub repo: 10-year forecasts for oil, electricity and water; low/average/high scenario bands; five regions (Americas, Europe, Asia, Africa, Oceania); 12 key drivers with an 8-factor correlation matrix; AI-curated strategies; price-threshold alerts with in-app notifications; PNG/CSV/Markdown exports; transparent, publicly sourced data and in-browser computation.

## Review Focus

- Sentinel not rendered as literal text: `__LAUNCH_CTA__` must be filtered out of the body just like `__CAREERS_CTA__`; otherwise readers see raw marker text. Task 2 test: rendered article HTML contains no `__LAUNCH_CTA__`.
- Default CTA duplication: `BlogArticle` must show only the two launch buttons for this post, not the generic careers CTAs. Task 2 test: article HTML contains exactly one `https://tecnoindicator-lobot.vercel.app` link and one `/careers#apply` link.
- Same-tab behavior: `target="_blank"` must be absent from both launch buttons. Task 2 test: grep rendered HTML/button markup for `target="_blank"`.
- Newest-first ordering and locale fallback: new post must be first on `/blog` and `/api/blog`; all three translations fully populated. Tasks 1 and 4 test: API JSON ordering plus `translations.en/es/vi` keys present with non-empty bodies.
- Broken image paths: image markers must reference existing files in `public/images/blog` including spaces. Task 4 test: `next/image` requests return HTTP 200 for all three image paths.
- Stale documentation: README tech stack / structure must be regenerated from actual files after all edits. Task 4 test: compare README entries against `package.json`, `find` output, and sitemap.

---

### Task 1: Trilingual launch article seed post

**Files:**
- Modify: `src/lib/blog.ts` (prepend one entry to `SEED_POSTS`; no other edits)

**Interfaces:**
- Consumes: existing `PublicPost` / `BlogTranslations` types from `src/db/schema.ts`; image files already committed under `public/images/blog/`.
- Produces: post with `slug = "lobot-tecnoindicator-v1-0-official-launch"`, `author = "LoBot LLC Team"`, `coverEmoji = "🚀"`, `coverImage = "/images/blog/lobot tecnoindicator release v1.0.png"`, `publishedAt = "2026-12-04"`, `translations.en/es/vi`, and a body ending in the exact sentinel `__LAUNCH_CTA__`.

- [ ] **Step 1: Add the new post object at the top of `SEED_POSTS` in `src/lib/blog.ts`**

  Follow the neighbouring milestone post's shape (`satisfies BlogTranslations`). Each locale's `body` array must contain, in order:
  1. `__SUBTITLE__:<localized "The announcement">`
  2. one short energizing announcement paragraph (version 1.0, official launch, what it is)
  3. `__SUBTITLE__:<localized "What v1.0 delivers">`
  4. one short paragraph naming the feature sets from Global Constraints (forecasts, scenario bands, five regions, key drivers/correlation, AI strategies, alerts, exports)
  5. `__IMAGE__:/images/blog/lobot tecnoindicator energy forecast.png|<localized alt>|<localized caption>`
  6. `__SUBTITLE__:<localized "What it means for your business">`
  7. one short paragraph addressed to business owners and logistics managers (plan fuel, power and water costs before contracts and routes are locked; fewer surprises, faster decisions)
  8. `__IMAGE__:/images/blog/business contract.png|<localized alt>|<localized caption>`
  9. one strong closing CTA sentence (e.g. "Open the forecast studio now and plan your next contract with confidence.")
  10. `__LAUNCH_CTA__`

  Titles/excerpts must name the product and "version 1.0" in each language. Keep total body text short: roughly 120–180 words per locale excluding markers. No `references` array (the article is a short announcement, not a cited feature).

- [ ] **Step 2: Verify locale and sentinel integrity**

  Run: `grep -n "lobot-tecnoindicator-v1-0-official-launch\|__LAUNCH_CTA__\|2026-12-04" src/lib/blog.ts`
  Expected: one new post slug, the date, and exactly three `__LAUNCH_CTA__` entries (one per locale).

- [ ] **Step 3: Do not touch any other file**

  Leave `BlogContent.tsx`, `site.ts`, `schema.ts`, README and public assets untouched — other tasks own them.

---

### Task 2: Same-tab launch CTA rendering

**Files:**
- Modify: `src/components/pages/BlogContent.tsx`
- Modify: `src/lib/site.ts`
- Modify: `src/db/schema.ts` (comment only)

**Interfaces:**
- Consumes: `t.blog.tryTecnoIndicator` and `t.blog.applyNow` (already defined in all three `src/i18n/*.ts`); `Link` from `next/link`; `TECNO_LAUNCH_URL` exported by this task.
- Produces: `export const TECNO_LAUNCH_URL = "https://tecnoindicator-lobot.vercel.app";` in `src/lib/site.ts`; support for the exact body sentinel `__LAUNCH_CTA__` producing two same-tab links.

- [ ] **Step 1: Add the launch URL constant in `src/lib/site.ts`**

  Add `TECNO_LAUNCH_URL` with the exact value `https://tecnoindicator-lobot.vercel.app` (no trailing slash). Leave the legacy `TECNO_URL` constant unchanged (other pages still use it).

- [ ] **Step 2: Teach `renderBodyBlock` to suppress the sentinel**

  In `src/components/pages/BlogContent.tsx`, add `if (block === "__LAUNCH_CTA__") return null;` alongside the existing `__CAREERS_CTA__` check.

- [ ] **Step 3: Add the launch CTA branch in `BlogArticle`**

  Import `TECNO_LAUNCH_URL`. Compute `hasLaunchCta = tr.body.some((b) => b === "__LAUNCH_CTA__")`. When true, render (instead of the existing generic CTA blocks) exactly:

  ```
  <div className="mt-12 flex flex-wrap gap-3">
    <a href={TECNO_LAUNCH_URL} className="btn-primary">{t.blog.tryTecnoIndicator}</a>
    <Link href="/careers#apply" className="btn-secondary">{t.blog.applyNow}</Link>
  </div>
  ```

  No `target` attribute on either control. Preserve the existing `__CTA__` and `__CAREERS_CTA__` branches and the Cathay Cargo exception unchanged for other posts.

- [ ] **Step 4: Document the sentinel in `src/db/schema.ts`**

  Add one comment line to the `body` sentinel list: `"__LAUNCH_CTA__" — renders same-tab launch buttons (exact match)`.

- [ ] **Step 5: Verify compile-level correctness**

  Run: `npm run typecheck`
  Expected: no errors. Do not edit `src/lib/blog.ts`.

---

### Task 3: SEO and discoverability for the launch post

**Files:**
- Modify: `public/sitemap.xml`
- Modify: `public/llms.txt`

**Interfaces:**
- Consumes: slug `lobot-tecnoindicator-v1-0-official-launch` and date `2026-12-04` from Task 1. `src/app/blog/[slug]/page.tsx` already exports `generateMetadata` and is `force-dynamic`, so no route change is required — verify only.

- [ ] **Step 1: Add the new URL entry to `public/sitemap.xml`**

  Insert a `<url>` block for `https://lobotllc.vercel.app/blog/lobot-tecnoindicator-v1-0-official-launch` with `<lastmod>2026-12-04</lastmod>`, `<changefreq>monthly</changefreq>`, `<priority>0.7</priority>`. Update the existing `/blog` `<lastmod>` to `2026-12-04`. Keep XML well-formed and existing entries intact.

- [ ] **Step 2: Update `public/llms.txt`**

  Add a one-line "Latest release" entry pointing to `/blog/lobot-tecnoindicator-v1-0-official-launch` describing the v1.0 launch, and set `Last Updated: 2026-12-04`. Leave all other entries unchanged.

- [ ] **Step 3: Verify**

  Run: `python3 -c "import xml.etree.ElementTree as ET; ET.parse('public/sitemap.xml'); print('sitemap ok')"` and `grep -n "tecnoindicator-v1-0\|Last Updated" public/llms.txt`
  Expected: `sitemap ok` and the new entries present.

---

### Task 4: README refresh and full repository verification

**Files:**
- Modify: `README.md`
- Verify only: all source/config files, public assets, `docs/superpowers/plans/2026-12-04-tecnoindicator-v1-launch-blog.md`

**Interfaces:**
- Consumes: final state of Tasks 1–3. No code edits allowed; if a defect is found, report it to the coordinator instead of editing another task's files.

- [ ] **Step 1: Refresh the README tech stack table**

  Re-read `package.json` and reconcile the `🛠 Tech Stack` table (framework, React, TypeScript, Tailwind/PostCSS, Drizzle/pg, drizzle-kit, dotenv, Node, ESLint config, CI workflows, analytics). Record actual installed versions; note new project files such as the plan document if present.

- [ ] **Step 2: Refresh `📁 Project Structure` and blog documentation**

  Add the three new blog image files to `public/images/blog/`, add `docs/superpowers/plans/` to the tree, add the new post as the newest row in the seeded-articles table (2026-12-04, `lobot-tecnoindicator-v1-0-official-launch`, launch announcement with trilingual copy, cover + two inline images and same-tab launch CTAs), document the `__LAUNCH_CTA__` sentinel in the article features and in the `src/db/schema.ts` line, and update the sitemap description to mention the new post URL. Keep existing formatting and tone.

- [ ] **Step 3: Run the full quality gate**

  Run in order with a per-command timeout under 4 minutes: `npm run typecheck`, `npm run lint`, `npm run build`.
  Expected: all three exit 0. If a command fails, report the exact error to the coordinator; do not fix files outside `README.md`.

- [ ] **Step 4: Runtime smoke test**

  Start `npm run dev` in the background, capture the reported port, then request `/blog`, `/blog/lobot-tecnoindicator-v1-0-official-launch`, `/api/blog`, `/api/blog/lobot-tecnoindicator-v1-0-official-launch`, `/careers`, and each of the three image URLs with `curl -s -o /dev/null -w "%{http_code}"`. Expected: 200 for all pages/API/images. In the article HTML, confirm `https://tecnoindicator-lobot.vercel.app`, `href="/careers#apply"`, the three translated titles (switch `lobot-lang` cookie to en/es/vi), no literal `__LAUNCH_CTA__`, and no `target="_blank"` on the two launch buttons. Stop the dev server when done.

- [ ] **Step 5: Report, do not commit**

  Summarize file changes, command results, and any residual risk. Do not run `git commit` or `git push`; the coordinator performs the single final commit/push after integration.
