# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native startup building logistics and business solutions that help organizations of every size make future-ready strategic decisions. The site pairs a trilingual editorial blog and policy center with a spatial 3D interface built from procedural Three.js worlds, CSS-3D primitives and GSAP scroll choreography.

<img width="2048" height="1152" alt="lobotintro" src="https://github.com/user-attachments/assets/562df521-125c-4a42-96c2-513a49e4c1be" />

## 🏢 About LoBot LLC

LoBot LLC is a fast-moving, AI-native company founded in October 2026. Our mission is simple:

- **Empower businesses** of every size with robust logistics and productivity solutions
- **Accelerate innovation** with AI built on open-source foundations
- **Keep open source at our core** — driving transparency, collaboration, and community-driven development
- **Design architectures that scale** from startups to large enterprises

Our flagship product is **LoBot TecnoIndicator** — an open-source web application that delivers real-time, AI-powered 10-year forecasts for global oil, electricity, and water prices with scenario analysis, dynamic factor insights, and actionable recommendations.

Visit our homepage **HERE**: https://lobotllc.vercel.app/

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** latest LTS (v22+ recommended)
- **Next.js** latest (currently v16.4.5)
- **PostgreSQL** database (local or managed like Neon, Supabase, etc.)

### Installation

```bash
# Clone the repository
git clone https://github.com/LoBot-LLC/homepage.git
cd homepage

# Install locked dependencies (reproducible builds)
npm ci
```

### Environment Variables

Create a `.env.local` file in the project root with the following variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | For persistence/health | PostgreSQL connection string (e.g., `postgresql://postgres:postgres@localhost:5432/app_db`); blog routes can use seed posts without a reachable database |

> **Note**: The database is required at runtime for persisted blog posts and the health endpoint. If unreachable, the blog gracefully falls back to seed posts and only the health endpoint returns 500. During CI/build, a placeholder URL is used because Next.js imports the database module during compilation but does not connect to it (all DB routes are `dynamic = "force-dynamic"`).

### Database Setup

The app uses Drizzle ORM with PostgreSQL. The database schema is managed via Drizzle Kit (`drizzle.config.json`). The blog tables (e.g., `blog_posts`) are created automatically on first use via the idempotent `ensureReady()` logic in `src/lib/blog.ts` — no manual migration step is required for basic local setup.

A local PostgreSQL instance is recommended for development; alternatively, use any managed PostgreSQL provider (Neon, Supabase, AWS RDS, etc.).

### Development

```bash
# Start development server with Turbopack
npm run dev
```

Visit `http://localhost:3000` to see the site.

### Production Build

```bash
# Type-check, lint, and build for production
npm run typecheck
npm run lint
npm run build

# Start production server
npm run start
```

---

## 📡 API Endpoints

All API routes are server-rendered (`force-dynamic`). Blog routes fall back to `SEED_POSTS` when PostgreSQL is unavailable; only `/api/health` returns 500 for an unreachable database. Unknown article slugs return 404.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | `GET` | Health check — returns `{ ok: true }` if DB is reachable, `{ ok: false }` with 500 otherwise |
| `/api/blog` | `GET` | List all blog posts (newest first) |
| `/api/blog/[slug]` | `GET` | Get a single blog post by slug |

### Example Response

**GET /api/blog**
```json
{
  "posts": [
    {
      "slug": "lobot-tecnoindicator-fully-restored",
      "author": "LoBot LLC Team",
      "coverEmoji": "✅",
      "coverImage": "/images/blog/lobot tecnoindicator restored.png",
      "publishedAt": "2026-12-22",
      "translations": {
        "en": { "title": "...", "excerpt": "...", "body": ["..."] },
        "es": { ... },
        "vi": { ... }
      }
    }
  ]
}
```

**GET /api/health**
```json
{ "ok": true }
```

---

## 📝 Blog

The blog is powered by a seeded editorial data pipeline (`src/lib/blog.ts`). Posts live in PostgreSQL (table `blog_posts`, auto-created on first use) and are kept in sync from the `SEED_POSTS` array — no manual migrations for editorial changes.

**Seeded articles** (newest first):

| Published | Slug | Topic |
|-----------|-----------------------|-------|
| 2026-12-22 | `lobot-tecnoindicator-fully-restored` | LoBot TecnoIndicator fully restored after a Vercel infrastructure accident — trilingual announcement with a restored cover, tribute to the Technology Department, and same-tab "Try TecnoIndicator" / "Apply now!" launch CTAs |
| 2026-12-04 | `lobot-tecnoindicator-v1-0-official-launch` | Official launch of LoBot TecnoIndicator version 1.0 — trilingual announcement with a cover image, one ten-year energy forecast inline image per locale, and same-tab "Try TecnoIndicator" / "Apply now!" launch CTAs |
| 2026-11-30 | `lobot-first-milestone` | LoBot's first milestone — every repository has passed 500 commits and 100 pull requests, with credit to the Technology, R&D, Operations and MarCom teams (incl. a Careers call-to-action) |
| 2026-11-18 | `lobots-stance-on-user-privacy-and-security` | LoBot's stance on user privacy and security — Big Tech data practices, vendor lock-in, hidden fees and censorship-by-protection (incl. documented data misuse cases cited via [13]–[16]), and LoBot's alternative: minimal sign-in, open and portable software, public data, honest pricing and a 100% refund guarantee |
| 2026-11-13 | `how-cathay-cargo-terminal-powers-hkia-daily-logistics` | How Cathay Cargo Terminal powers the daily logistics of HKIA, the world’s busiest cargo airport — import/export flows, exception handling, live-animal care, and the HKIA Cargo Data Platform |
| 2026-11-07 | `how-operation-epic-fury-inspired-lobot-tecnoindicator` | How the 2026 Middle East conflict inspired LoBot TecnoIndicator |
| 2026-10-28 | `introducing-lobot-llc` | Company introduction |

**Article features** (all rendered by `src/components/pages/BlogContent.tsx`):

- **Cover image** — high-resolution image displayed on a floating 3D cover slab at the top of the article (e.g. `cathay cargo terminal.jpg` for the HKIA logistics article), falling back to the `LoBotMark` brand mark when no cover image is set. (`coverEmoji` remains in the stored post schema/API only; no emoji tiles are rendered.)
- **Inline images** — body paragraphs can embed an image via the `__IMAGE__:/images/blog/<name>|<alt>|<caption>` marker.
- **Section subtitles** — a body entry of the exact form `__SUBTITLE__:text` is rendered as an editorial `<h2>` subheading with an accent rule (see `src/components/pages/BlogContent.tsx`). The privacy post uses 5 such subtitles (the data bargain, the cost of leaving, your data their weapon, a different model, a personal stake) in all three languages.
- **Launch call-to-action** — a body entry of exactly `__LAUNCH_CTA__` (used by the v1.0 launch and fully restored articles) is suppressed in the body and instead renders two same-tab buttons: "Try TecnoIndicator" as a native `<a href="https://tecnoindicator-lobot.vercel.app">` and "Apply now!" as `<Link href="/careers#apply">`. It replaces the generic CTA block for those posts; no `target="_blank"` is added.
- **IEEE-style references** — where present, numbered citations such as `[1]`, `[2]` inside paragraphs are clickable and jump to the matching entry in the **References** section at the end of the article, where every reference links out to its source URL. Reference lists are optional per locale; the privacy and security post has 16 references in every language, each one cited in the body, while the fully restored post has none.
- **Localized references** — where present, the reference labels follow IEEE conventions in each language (`[Online]. Available:` for English, `[En línea]. Disponible:` for Spanish, `[Trực tuyến]. Có tại:` for Vietnamese).
- **Metadata** — every article shows the author (`By LoBot LLC Team`), the publication date, and an automatic estimated reading time in all supported languages.
- **Immersive presentation** — the blog index is a 3D editorial magazine/shelf: a full-bleed `PageHero3D` opener with the sculptural `BlogScene` world (floating holographic magazine slab + curved shelf of monoliths), the newest post as a large layered `HoloPanel` magazine slab, and the remaining posts on a pinned horizontal 3D shelf (vertical stack on mobile/reduced motion). Articles open on a dark `BlogScene` stage with a tilted floating cover slab (`TiltCard`), huge display title, and body content inside a layered prism `HoloPanel` reading deck with a sticky chapter rail and GSAP 3D reveals; inline images render as framed 3D slabs. All content stays fully crawlable and readable without JavaScript or WebGL.

Every seeded post is fully translated into the **3 supported languages** (`en`, `es`, `vi`) — titles, excerpts, and bodies, plus image alt/captions and references where present.

---

## 🔍 SEO & Header Meta

- **Root layout** — `src/app/layout.tsx` exports `metadata` with the site title template (`%s | LoBot LLC`) and default description, plus a pre-paint `<script>` in `<head>` that applies the saved/system theme and sets `document.documentElement.lang` from the saved `lobot-lang` localStorage value. It also mounts the fixed `WorldBackground` WebGL layer behind the `.spatial-shell relative z-10` content wrapper (left-rail/top-strip offset Navbar, skip-to-content link, `main`, 3D horizon Footer) and keeps Analytics and Speed Insights intact.
- **Per-page metadata** — each page exports `metadata` (or `generateMetadata`) for the title and description: homepage, `/about`, `/careers`, `/policy`, `/products/tecnoindicator`, `/blog`, and `/blog/[slug]` (which uses the post's English title and excerpt).
- **Crawlers** — `public/robots.txt` allows all search engines and AI crawlers (GPTBot, ClaudeBot, etc.) and points to `/sitemap.xml`.
- **Sitemap** — `public/sitemap.xml` lists the homepage, `/products/tecnoindicator`, about, policy, careers, the blog index and `/blog/lobot-tecnoindicator-fully-restored` post (`lastmod` 2026-12-22), the v1.0 launch post (`lastmod` 2026-12-04), and the `introducing-lobot-llc` post with per-URL `lastmod`, `changefreq`, and `priority`.
- **llms.txt** — `public/llms.txt` exposes site sections (including `/policy`), a "Latest release" entry for the v1.0 launch post, and a "Latest update" entry for the fully restored post to LLM crawlers (`Last Updated: 2026-12-22`).

---

## 🛠 Tech Stack

The About page stack (`STACK` in `src/components/pages/AboutContent.tsx`) reflects the full cross-repository LoBot ecosystem across `LoBot-LLC/homepage`, `LoBot-LLC/TecnoIndicator`, and the organization profile. The table below separates homepage-specific dependencies from technologies used in TecnoIndicator or shared organization integrations.

| Category | Technology |
|----------|------------|
| Framework | Next.js 16.4.5 (App Router, Turbopack) — homepage; Next.js ^16.4.6 — TecnoIndicator |
| UI Library | React 19.2.6 (react-dom 19.2.6) — homepage and TecnoIndicator |
| Language | TypeScript ^5.9.3, JavaScript — homepage, TecnoIndicator, and org tooling |
| Type Declarations | `@types/node` ^22.19.15, `@types/pg` 8.18.0, `@types/react` 19.2.14, `@types/react-dom` 19.2.3, `@types/three` ^0.188.0 — homepage |
| Styling | Tailwind CSS 4.1.17, `@tailwindcss/postcss` 4.1.17, PostCSS 8.5.8 — homepage and TecnoIndicator. Spatial design system in `src/app/globals.css` (display type scale, `.kicker`, `.chapter-num`, `.text-extrude`, `.spatial-shell`, `.bento-grid`, `.holo-panel` variants, `.monolith`, `.icon3d`, `.orbital-ring`, `.beam-line`, `.stage-fullbleed`, `.grid-floor`, `.pin-scene`/`.pin-viewport`, `.h-scroll-*`, reduced-motion overrides) plus self-contained CSS module `src/components/policy/Policy.module.css`; HTML / CSS |
| 3D / WebGL | Three.js ^0.188.0 + `@types/three` ^0.188.0 — homepage (no new dependencies beyond `three`, `gsap`, `@types/three`). Procedural scenes only (no remote models/textures): fixed global `WorldBackground` (terrain grid, monoliths, network, fog, scroll-scrubbed camera path), reusable `ThreeStage` with DPR cap 2, `IntersectionObserver`/tab-visibility pause, WebGL fallback, reduced-motion static frame, theme-awareness and full geometry/material/renderer disposal; per-page scenes `HeroScene`, `ProblemScene`, `HorizonScene`, `ForecastMiniScene`, `AboutScene`, `ProductScene`, `CareersScene`, `BlogScene`, `NotFoundScene`, plus WebGL `RoleEmblem3D` for applicant roles. Visual UI graphics are CSS-3D primitives: `HoloPanel`, `Icon3D` (extruded icon tokens, 39 glyphs, no emoji tiles), `PageHero3D`, `BentoGrid`/`BentoCard`, `ScrollProgress` |
| Animation | GSAP ^3.15.1 (ScrollTrigger, `matchMedia`, `quickTo`, `gsap.context`) — homepage. Scroll-scrubbed camera/bar/rail timelines, `Reveal`/`useReveal` 3D stagger entrances (`y`, `rotateX`/`rotateY`, `scale`, `z`), `useHorizontalScroll` pinned horizontal rails (About milestones, Blog shelf), Home pinned `#problem` shard-arc scrub, `ScrollProgress` status strip rail, `TiltCard`/`HoloPanel`/role-monolith pointer tilt, `FlowPipeline` 3D beam rail, stepped 3D requirement timeline/mindmap connectors; every effect has a reduced-motion fallback and cleanup (no pre-hidden content, no-JS readable) |
| UI Utilities | lucide-react, clsx, tailwind-merge, flags — TecnoIndicator UI |
| Database | PostgreSQL (`pg` 8.20.0) + Drizzle ORM 0.45.2 — homepage; Supabase/PostgreSQL data — TecnoIndicator |
| Database Tooling | Drizzle Kit 0.31.10 (`drizzle.config.json`) — homepage |
| Data & Cache | Supabase, `@supabase/ssr`, `@supabase/supabase-js`, Upstash Redis — TecnoIndicator |
| Charts | Chart.js — TecnoIndicator |
| Data Formats | JSON / YAML, Markdown — configuration, content, and documentation |
| Forecast & Data Integrations | TinyFish, GDELT, Google News RSS, ExchangeRate-API, Frankfurter — TecnoIndicator market signals, news, and FX data |
| AI Gateway | Kilo Gateway — TecnoIndicator AI inference |
| Environment | dotenv 17.3.1 — homepage; dotenv ^18.0.7 — TecnoIndicator |
| Runtime | Node.js 22+ (homepage) and Node.js 26.x (TecnoIndicator) |
| Package Manager | npm (with `package-lock.json` for reproducibility) — homepage; pnpm — TecnoIndicator |
| Deployment | Vercel — homepage and TecnoIndicator; OpenNext Cloudflare, Cloudflare Workers, Wrangler — TecnoIndicator edge fallback |
| Analytics | Vercel Analytics (`@vercel/analytics` ^2.0.1) + Vercel Speed Insights (`@vercel/speed-insights` ^2.1.0) — homepage |
| CI/CD | GitHub Actions (`.github/workflows/nextjs.yml`, `nodejs.yml`) — Node.js `latest`, `npm ci`, typecheck/lint/build with a placeholder `DATABASE_URL` |
| GitHub Integration | GitHub API for live community statistics (repos, contributors, commits, MAD, Most Active Project) and org automation |
| Testing & Scripts | Playwright, tsx — TecnoIndicator test and tooling scripts |
| Linting | ESLint ^9.39.5 + eslint-config-next 16.2.6 — homepage |

### About Page Stack & Milestones

The About page renders all **42** unique technology chips from the cross-repository stack above, alongside a localized journey timeline (`about.milestones.items` in `src/i18n/{en,es,vi}.ts`):

| Period | Milestone | Spanish (`es`) | Vietnamese (`vi`) |
|--------|-----------|----------------|-------------------|
| Sep 2026 | TecnoIndicator is born | Sep 2026 · Nace TecnoIndicator | Th9 2026 · TecnoIndicator ra đời |
| Oct 2026 | LoBot LLC is founded | Oct 2026 · Se funda LoBot LLC | Th10 2026 · Thành lập LoBot LLC |
| Nov 2026 | LoBot reached >500 commits and >100 pull requests (PRs) | Nov 2026 · LoBot acumuló más de 500 commits y más de 100 pull requests (PR) | Th11 2026 · LoBot đạt hơn 500 commit và hơn 100 pull request (PR) |
| Dec 2026 | LoBot TecnoIndicator v1.0 is released and fully restored | Dic 2026 · LoBot TecnoIndicator v1.0 se lanza y queda completamente restablecido | Th12 2026 · LoBot TecnoIndicator v1.0 ra mắt và được khôi phục hoàn toàn |
| Dec 2026 – Present | Continuous improvement | Dic 2026 – Presente · Mejora continua | Th12 2026 – Nay · Cải tiến liên tục |

The final "Continuous improvement" entry is highlighted with the pulsing timeline marker, and the timeline remains chronological across all three languages. The milestones render as a pinned horizontal 3D rail on desktop (`AboutTimeline` + `useHorizontalScroll`, GSAP-scrubbed progress beam) that collapses to a vertical, fully readable list on mobile and under reduced motion.

---

## ✨ Immersive 3D & Motion Experience

The interface is a genuinely spatial 3D redesign over the same crawlable HTML — no remote 3D assets are loaded, the palette stays within the existing teal brand ramp/slate and emerald/sky/rose/amber accents in light and dark themes, and every page stays readable without JavaScript or WebGL.

- **Spatial shell & navigation** — `Navbar.tsx` replaces the old top pill bar with a fixed **left vertical command rail** (88px: brand mark, icon + vertical-label links, 3D active indicator prism, theme/language dropdowns) and a slim **top status strip** (page title + `ScrollProgress` rail) on desktop; mobile keeps a compact floating top bar with a full-screen glass overlay menu that reuses the same nav nodes (no duplicated test ids). `.spatial-shell` offsets the content for the rail/strip, and `Footer.tsx` is a 3D horizon footer with an oversized extruded wordmark, orbital rings, beam lines and bento link columns. All existing links, dropdowns, aria behavior and test ids are preserved.
- **Global 3D world** — `src/components/three/WorldBackground.tsx` is mounted once in the root layout as a fixed, pointer-events-none layer behind the `.spatial-shell relative z-10` content wrapper: a perspective terrain/horizon grid, floating teal monoliths with emissive edges, a connected logistics network of orbiting nodes and link lines, tilted orbital rings, wireframe artefacts, a particle field and depth fog. A GSAP ScrollTrigger scrubs a camera path across the whole document, the pointer adds parallax, a `MutationObserver` on `<html class>` swaps the light/dark palette, and reduced motion renders one composed static frame.
- **Spatial design system** — `src/app/globals.css` adds the shared system: `.display-xl`/`.display-lg`/`.display-md`, `.kicker`, `.chapter-num`, `.text-extrude`, `.spatial-shell`/`.spatial-container`/`.spatial-section`, `.chapter-rail`, `.divider-slant`, `.bento-grid`/`.bento-span-*`, `.holo-panel` (+ `--glass`/`--solid`/`--prism` and layered `translateZ` edge/glare/bracket pseudo-elements), `.monolith`, `.icon3d`, `.orbital-ring`, `.beam-line`, `.stage-fullbleed`, `.grid-floor`, `.pin-scene`/`.pin-viewport`, `.h-scroll-*`, `.progress-rail` and `.marquee`. `src/components/spatial/` provides the reusable primitives: `PageHero3D` (full-bleed asymmetric hero with scene slot, display `<h1>`, chapter watermark and vertical meta labels), `HoloPanel` (prism surface with GSAP `quickTo` pointer tilt and glare), `Icon3D` (39 extruded CSS-3D icon tokens replacing every emoji tile), `BentoGrid`/`BentoCard`, and `ScrollProgress`. `src/components/ui.tsx` re-exports these while keeping legacy `Section`/`SectionHeader`/`NumberBadge`/`PageHero` APIs working (restyled to the editorial system).
- **Motion utilities & cleanup** — `src/lib/motion.ts` registers GSAP ScrollTrigger once and exposes `registerGsap()`, `prefersReducedMotion()`, `isFinePointer()`, `useReveal()` (3D offsets: `y`, `x`, `z`, `rotateX`, `rotateY`, `scale`, stagger), `useHorizontalScroll()` (pinned vertical→horizontal rail with `matchMedia` fallback and cleanup), and re-exported `gsap`/`ScrollTrigger`. `src/components/motion/Reveal.tsx` animates with `gsap.from()` at runtime only (never CSS pre-hidden, `gsap.context()` revert on unmount). `TiltCard`, `HoloPanel` and the policy role monoliths use GSAP `quickTo` tilt disabled on touch/coarse pointers and reduced motion. `FlowPipeline.tsx` is the home AI-core 3D beam flow rail.
- **Pinned & horizontal scroll chapters** — the Home `#problem` chapter pins a 3D `ProblemScene` stage while GSAP ScrollTrigger scrubs a rotating shard cluster and shard arc (desktop `matchMedia` only); the About milestones rail (`AboutTimeline`) and Blog shelf use `useHorizontalScroll` so vertical scroll drives horizontal movement with scrubbed progress/tilted holo cards. `.pin-scene`/`.h-scroll-*` classes and `matchMedia` collapse each chapter to a normal vertical, fully readable stack on mobile and under `prefers-reduced-motion: reduce`.
- **Per-page scenes & spatial layouts** —
  - **Home** (`HomeContent.tsx`): full-viewport `HeroScene` with masked display-type reveal and floating holographic forecast deck; pinned `#problem` fault-line chapter with `ProblemScene` + rose-lit 3D shards and `Icon3D`; `#solution` stepped 3D bento; `#ecosystem` full-bleed portal with `ForecastMiniScene`; `#ai-core` sticky `HorizonScene` + 3D helix/bento modules + `FlowPipeline`; 3D portal `#contact` CTA.
  - **About** (`AboutContent.tsx`): `PageHero3D` with `AboutScene`; anthem `AudioPlayer` in a holo sound deck; mission/values bento with `Icon3D`; 42-chip stack as a fanned prism wall; pinned horizontal `AboutTimeline`; asymmetric 3D community stat monoliths; culture bento.
  - **Product** (`ProductContent.tsx`): `ProductScene` hero (energy bars/wave over terrain); stacked pressure slabs; bento feature constellation; holographic comparison table with 3D row lift and mobile horizontal scroll; orbital audience bento; CTA portal.
  - **Careers** (`CareersContent.tsx`): `CareersScene` hero; 3D belief/operate bento slabs; role portals with `RoleLogo`, level/track `aria-pressed` toggles and mailto subjects; 3D staircase hiring steps; apply deck with `careers-email` and `CopyButton`.
  - **Blog** (`BlogContent.tsx`): `BlogScene` sculptural world (floating holographic magazine slab, curved shelf of monoliths, orbiting cards, constellation); `PageHero3D` opener; featured post as a layered holo magazine slab; pinned horizontal shelf of staggered tilted cards; article header with floating cover slab (`TiltCard`) and body in a prism reading deck with sticky chapter rail and 3D reveals; images as framed slabs.
  - **404** (`src/app/not-found.tsx`): full-bleed `NotFoundScene` — a chunky extruded 3D "404" bar sculpture in broken orbit rings with shards, constellation and floor grid — behind an editorial layout with the giant extruded `404`, orbital rings and a holo message panel with the home link.
- **Reusable stage** — `src/components/three/ThreeStage.tsx` wraps every per-page WebGL canvas: DPR capped at 2, transparent clear colour, resize handling, animation loop paused when offscreen (`IntersectionObserver`) or the tab is hidden, a CSS fallback when WebGL is unavailable, one static composed frame under `prefers-reduced-motion`, and full disposal of geometries, materials and renderer on unmount. `sceneUtils.ts` provides the seeded PRNG, damping, shared palette, object disposal and theme `MutationObserver`.
- **Accessibility & performance** — decorative canvases are `aria-hidden` and non-interactive, DOM motion uses transform/opacity with ease-out entrances and sub-300ms UI hover transitions, touch devices skip hover transforms/tilt, interactive targets meet 44px minimums, semantic headings and focus-visible styles are preserved, and `prefers-reduced-motion: reduce` disables animation, tilt, parallax, pinning and scroll scrubbing while keeping all content visible and composed static scenes rendered.

---

## 🧭 Policy — For new applications

The `/policy` page (`src/components/pages/PolicyContent.tsx`) keeps the existing employee rules and adds an accessible tabbed applicant experience driven by the `policy.tabs` and `policy.applications` keys in all three locales (`en`, `es`, `vi`). It is styled by a self-contained spatial 3D system in `src/components/policy/Policy.module.css` (teal ramp + existing role accents, light/dark variables, reduced-motion overrides) so it does not depend on global CSS additions:

- **Spatial hero** — `PolicyHero.tsx` renders a full-bleed dark-teal/deep-space hero with CSS-3D orbital rings, a glowing core, all 7 `RoleLogo` satellites orbiting deterministically, an oversized extruded index/chapter mark and display title, plus a scroll-scrubbed depth parallax and GSAP entrance (static under reduced motion).
- **Prism tabs** — `Policy` and `For new applications` are a 3D prism segmented control (`role="tablist"` / `role="tab"` / `role="tabpanel"`, arrow/Home/End/Enter keyboard support, `data-testid="policy-tab-policy|applicants"`) with a sliding GSAP indicator, chapter index/label aside, and both panels always rendered (`hidden` on the inactive one) so SSR contains all benches. Active tab and role are synced with the URL hash: `#applicants` opens the role menu, `#applicants/<role-id>` opens a role's requirements, and `#employees` returns to the Policy tab.
- **Employee rules deck** — `PolicyRulesDeck.tsx` lays out all 7 employee rules as an asymmetric fanned monolith bento (7+5 / 4+4+4 / 6+6 spans, staggered drop offsets, oversized outline chapter numerals) with extruded CSS-3D glyph tokens from `RuleGlyph3D.tsx` (`respect`, `tasks`, `no-smoke`, `no-weapons`, `no-hacking`, `no-secrets`, `fun` — no emoji) and GSAP scroll reveals.
- **Role monoliths** — `RoleMonolithGrid.tsx` renders all 7 LoBot roles (`software-engineer`, `devops-engineer`, `hr-specialist`, `external-relations-coordinator`, `market-research-analyst`, `content-manager`, `graphic-designer`) as tall 3D holographic role monoliths with perspective poses, unique `RoleLogo` SVG emblem and accent colour from `src/components/RoleLogos.tsx` (`ROLE_IDS`, `RoleLogo`, `ROLE_ACCENTS`), pointer tilt/glow (fine pointers only), keyboard-operable buttons and `data-testid="role-card-<role-id>"`.
- **Role detail** — `RoleRequirementsView.tsx` shows the role header with a dedicated WebGL `RoleEmblem3D` (own DPR cap, offscreen pause, reduced-motion handling and disposal), the role-specific requirements, a **5-stage 3D stepped/isometric timeline** (`RequirementTimeline.tsx`: Prepare CV → Submit application → First-round review → Executive Board interview → Final result, tagging role-specific vs. all-roles items, scroll-scrubbed progress beam and connector segments) and a **3D perspective mind map** (`RequirementMindmap.tsx`: raised central role hub projecting beam paths to role-specific, uniform and process branch slabs, with GSAP beam-draw/stagger reveals).
- **Uniform requirements** — every role merges the shared rules from `policy.applicants.uniform` (respectful emails/interviews, CV with email and demonstrable proof of work + motivation, waiting for results, online/offline second round with camera and microphone on, company-chosen cafe/restaurant for offline interviews) into both the timeline and mind map.
- **Navigation** — the primary **Return to menu** button (`data-testid="return-to-menu"`) returns to the **Policy** tab and clears the selected role; a secondary **Back to roles** button (`data-testid="back-to-roles"`) returns to the applications role menu. `motionUtils.ts` holds the policy-local SSR-safe reduced-motion / fine-pointer helpers and `pad2`.

---

## 📁 Project Structure

Inventory generated from `git ls-files` plus `git ls-files --others --exclude-standard` — **118 project files total**. The tree excludes `.git/`, `node_modules/`, `.next/`, and generated caches/outputs.

```
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md               # Bug report issue template
│   └── feature_request.md          # Feature request issue template
└── workflows/
    ├── nextjs.yml                  # Next.js CI workflow (Node latest, npm ci, typecheck/lint/build)
    └── nodejs.yml                  # Node.js CI workflow (Node latest, npm ci, build)

docs/
└── superpowers/
    └── plans/
        ├── 2026-12-25-3d-immersive-website-and-applicant-roles.md  # First-pass 3D/GSAP experience + applicant role tabs implementation plan
        └── 2026-12-25-spatial-3d-ui-redesign.md  # Second-pass spatial 3D UI redesign plan (left rail, WorldBackground world, spatial primitives, page redesigns)

src/
├── app/
│   ├── api/
│   │   ├── blog/
│   │   │   ├── [slug]/
│   │   │   │   └── route.ts        # Get a single post; unknown slugs return 404
│   │   │   └── route.ts            # List all posts, newest first
│   │   └── health/
│   │       └── route.ts            # Health check endpoint
│   ├── about/
│   │   └── page.tsx                # About page
│   ├── blog/
│   │   ├── [slug]/
│   │   │   └── page.tsx            # Blog post page (dynamic, per-post metadata)
│   │   └── page.tsx                # Blog index page (dynamic)
│   ├── careers/
│   │   └── page.tsx                # Careers page
│   ├── policy/
│   │   └── page.tsx                # Policy page (renders PolicyContent with Policy / For new applications tabs)
│   ├── products/
│   │   ├── tecnoindicator/
│   │   │   └── page.tsx            # TecnoIndicator product page
│   │   └── page.tsx                # Products index (redirects to /products/tecnoindicator)
│   ├── globals.css                 # Global styles, brand teal tokens, spatial design system (display type, kicker, chapter-num, holo-panel, monolith, icon3d, bento, orbital rings, pin/h-scroll rails, progress, reduced-motion overrides) + legacy utilities
│   ├── layout.tsx                  # Root layout: metadata, pre-paint theme/lang script, fixed WorldBackground, spatial shell with skip link, left-rail Navbar/main/Footer
│   ├── not-found.tsx               # Full-bleed spatial 404: NotFoundScene (extruded 3D "404" sculpture), giant extruded 404, orbital rings, holo message panel + home link
│   └── page.tsx                    # Homepage
├── components/
│   ├── motion/
│   │   ├── FlowPipeline.tsx        # Scroll-scrubbed 3D beam/step flow pipeline panel (GSAP ScrollTrigger)
│   │   └── Reveal.tsx              # GSAP ScrollTrigger entrance/selector-stagger wrapper with 3D offsets (y/x/z/rotateX/rotateY/scale), gsap.context cleanup, never pre-hides content
│   ├── pages/
│   │   ├── AboutContent.tsx        # About spatial page: PageHero3D + AboutScene, anthem HoloPanel AudioPlayer, mission/values bento, 42-chip fanned prism stack, pinned horizontal AboutTimeline, 3D stat monoliths, live GitHub data, culture bento
│   │   ├── BlogContent.tsx         # Blog magazine/shelf + 3D reading deck: BlogScene hero, featured HoloPanel magazine slab, pinned horizontal shelf of staggered tilted cards, article cover slab + prism reading panel; all sentinels/citations/refs/CTAs preserved
│   │   ├── CareersContent.tsx      # Careers spatial page: PageHero3D + CareersScene, belief/operate bento with Icon3D, 3D role portals with RoleLogo + level/track toggles, staircase hiring steps, mailto apply deck with CopyButton
│   │   ├── HomeContent.tsx         # Homepage spatial chapters: HeroScene hero + forecast deck, pinned #problem ProblemScene fault line, #solution stepped bento, #ecosystem ForecastMiniScene portal, sticky #ai-core HorizonScene + FlowPipeline, contact portal
│   │   ├── PolicyContent.tsx       # Policy page controller: PolicyHero, 3D prism tab control with sliding GSAP indicator, PolicyRulesDeck / RoleMonolithGrid / RoleRequirementsView panels, hash deep links (#employees, #applicants, #applicants/<role-id>), keyboard tabs
│   │   └── ProductContent.tsx      # TecnoIndicator spatial page: PageHero3D + ProductScene hero, 3D pressure slabs, feature/audience bento with Icon3D, holographic 3D comparison table, CTA portal, try-now/tecno-github links
│   ├── policy/
│   │   ├── motionUtils.ts          # Policy-local SSR-safe helpers: prefersReducedMotion(), hasFinePointer(), pad2()
│   │   ├── Policy.module.css       # Self-contained spatial 3D CSS system for the Policy page (hero, prism tabs, rules deck, role monoliths, role detail, timeline, mindmap, light/dark vars, reduced motion)
│   │   ├── PolicyHero.tsx          # Full-bleed CSS-3D hero: orbital rings, glowing core, 7 orbiting RoleLogo satellites, extruded title, scroll-scrubbed depth parallax
│   │   ├── PolicyRulesDeck.tsx     # Employee rules as asymmetric fanned 3D monolith bento with chapter numerals, RuleGlyph3D tokens and GSAP reveals
│   │   ├── RequirementMindmap.tsx  # 3D perspective requirements mind map: central role hub, beam paths and role/uniform/process branch slabs with GSAP beam draw/stagger
│   │   ├── RequirementTimeline.tsx # Stepped/isometric 3D 5-stage application timeline with scrubbed progress beam and role-specific vs. all-roles tags
│   │   ├── RoleEmblem3D.tsx        # Procedural Three.js emblem per role (own DPR cap, offscreen pause, reduced-motion, disposal)
│   │   ├── RoleMonolithGrid.tsx    # 7 role portals as tall 3D holographic monoliths: RoleLogo, role accents, perspective poses, fine-pointer tilt, keyboard selection, role-card testids
│   │   ├── RoleRequirementsView.tsx # Role detail deck: emblem header, role-specific requirements, 3D timeline, 3D mind map, Return to menu / Back to roles
│   │   └── RuleGlyph3D.tsx         # Extruded CSS-3D glyph tokens for the 7 employee rules (no emoji), RULE_ICON_ORDER and RULE_TONES
│   ├── spatial/
│   │   ├── BentoCard.tsx           # Bento tile built on HoloPanel (or monolith) with Icon3D, index, kicker, title, desc and accent bar
│   │   ├── BentoGrid.tsx           # 12-column asymmetric bento grid primitive (single column on mobile)
│   │   ├── HoloPanel.tsx           # CSS-3D prism/glass/solid slab with layered depth, corner brackets, glare and GSAP quickTo pointer tilt (touch/reduced-motion disabled)
│   │   ├── Icon3D.tsx              # CSS-3D extruded icon token set (39 SVG glyphs, tones, sizes, glow; shared cube fallback), replaces emoji tiles
│   │   ├── PageHero3D.tsx          # Full-bleed asymmetric 3D page hero: scene slot, kicker, display h1, subtitle, index watermark, vertical meta, orbital rings/grid floor, scroll cue
│   │   └── ScrollProgress.tsx      # Horizontal/vertical scroll progress rail driven by ScrollTrigger + quickSetter; static under reduced motion
│   ├── three/
│   │   ├── AboutScene.tsx          # Orbiting milestone nodes, wireframe core, inner crystal, orbit rings and particle shell for About
│   │   ├── AboutTimeline.tsx       # Pinned horizontal 3D milestone rail (useHorizontalScroll) with tilted HoloPanel slabs and scrubbed progress beam; vertical fallback
│   │   ├── BlogScene.tsx           # Sculptural editorial world: floating holographic magazine slab with masthead/text lines, curved shelf of monoliths, orbiting cards, ring, constellation, particles, floor grid
│   │   ├── CareersScene.tsx        # Growth-node constellation with ascending orbit rings and role portal motifs for Careers
│   │   ├── ForecastMiniScene.tsx   # Compact 3D forecast bar chart for the homepage ecosystem portal
│   │   ├── HeroScene.tsx           # Homepage hero Three.js world (icosahedron core, orbit rings, energy bars, particles, scroll camera)
│   │   ├── HorizonScene.tsx        # Scroll-scrubbed 8x8 3D forecast horizon and rings for the AI Core chapter
│   │   ├── NotFoundScene.tsx       # 404 scene: extruded 3D "404" bar sculpture with edges floating in broken orbit rings, shards, constellation, particles, floor grid
│   │   ├── ProblemScene.tsx        # Homepage problem chapter: fractured rose/amber-lit core, orbiting shards, debris ring, embers, floor grid with ScrollTrigger-scrubbed expansion/camera
│   │   ├── ProductScene.tsx        # TecnoIndicator 3D energy forecast: instanced bars over wireframe terrain, rings and particles
│   │   ├── ThreeStage.tsx          # Reusable Three.js stage: DPR cap 2, offscreen/tab pause, WebGL fallback, reduced-motion static frame, full disposal
│   │   ├── TiltCard.tsx            # Pointer-driven GSAP quickTo 3D tilt wrapper with glare; disabled on touch/reduced motion
│   │   ├── WorldBackground.tsx     # Fixed global WebGL world: terrain/horizon grids, teal monoliths, logistics network, orbital rings, wireframe artefacts, fog, particles, scroll-scrubbed camera path, pointer parallax, theme palette
│   │   └── sceneUtils.ts           # Shared scene helpers: seeded PRNG, damping/lerp, world palette, resource disposal, theme MutationObserver
│   ├── ui/
│   │   └── AudioPlayer.tsx         # Custom play/pause + seek audio player with animated equalizer for the About anthem section
│   ├── CopyEmail.tsx               # Email-copy UI component
│   ├── Footer.tsx                  # 3D horizon footer: oversized extruded wordmark, orbital rings/beam lines, bento link columns, 3D social tokens (preserves all links/testids/date)
│   ├── Icons.tsx                   # SVG icons + brand marks (LoBotLogo, TecnoLogo, GithubIcon, LinkedinIcon, FacebookIcon, etc.)
│   ├── Navbar.tsx                  # Spatial navigation shell: fixed left vertical command rail + top status strip with ScrollProgress (desktop), floating top bar + full-screen overlay menu (mobile); preserves dropdowns, testids and aria
│   ├── Providers.tsx               # React context providers (i18n, theme)
│   ├── RoleLogos.tsx               # Canonical 7-role logo map: ROLE_IDS, RoleLogo (unique SVG mark per role) and ROLE_ACCENTS
│   └── ui.tsx                      # SpatialSection/Section, SectionHeader, NumberBadge, legacy PageHero (delegates to PageHero3D) + re-exports HoloPanel, Icon3D, PageHero3D, BentoGrid, BentoCard, ScrollProgress
├── db/
│   ├── index.ts                    # Lazy-initialized Drizzle client (getDb())
│   └── schema.ts                   # Blog schema/types (translations, optional cover image/references) + body sentinel patterns (`__IMAGE__:`, `__SUBTITLE__:`, `__CTA__`, `__CAREERS_CTA__`, `__LAUNCH_CTA__`)
├── i18n/
│   ├── en.ts                       # English translations (incl. `home.showcase`, `policy`, policy tabs/applications, About stack/milestone keys)
│   ├── es.ts                       # Spanish translations (incl. policy tabs/applications and localized About milestones)
│   └── vi.ts                       # Vietnamese translations (incl. policy tabs/applications and localized About milestones)
└── lib/
    ├── blog.ts                     # Blog data layer + 7 seed posts (en/es/vi), optional IEEE references, cover/inline images, subtitles, careers buttons, and launch/restored buttons
    ├── github.ts                   # GitHub helpers (community stats + Most Active Developer + Most Active Project)
    ├── motion.ts                   # Client-safe GSAP helpers: registerGsap(), prefersReducedMotion(), isFinePointer(), useReveal() with 3D offsets, useHorizontalScroll() pinned rails, re-exported gsap/ScrollTrigger
    └── site.ts                     # Site constants (email, URLs, incl. `TECNO_LAUNCH_URL`)

public/
├── audio/
│   └── official company anthem.mp3 # LoBot official company anthem (served from public/)
├── images/
│   ├── badge/
│   │   └── lobotmostactiveproject.png       # GitHub "Most Active Project" badge
│   └── blog/
│       ├── HKIA air cargo data platform.jpg         # Inline — HKIA Cargo Data Platform
│       ├── adobe scandal.png                        # Inline — privacy and security article
│       ├── cargo warning.jpg                        # Inline — special/exception cargo handling
│       ├── cathay cargo terminal.jpg                # Cover — Cathay Cargo Terminal × HKIA logistics article
│       ├── digital censorship.png                   # Inline — privacy and security article
│       ├── hong kong air cargo handling.png         # Inline — air cargo handling/ramp operations
│       ├── hong kong international airport.jpg      # Inline — HKIA overview
│       ├── lobot first milestone.png                # Cover — first milestone article
│       ├── lobot privacy & security.png             # Cover — user privacy and security article
│       ├── lobot tecnoindicator energy forecast.png # Inline — v1.0 launch article (ten-year energy forecast)
│       ├── lobot tecnoindicator release v1.0.png    # Cover — LoBot TecnoIndicator v1.0 launch article
│       ├── lobot tecnoindicator restored.png        # Cover — LoBot TecnoIndicator fully restored article
│       ├── logistics.png                            # Inline — Operation Epic Fury article
│       ├── oil price rise.png                       # Inline — Operation Epic Fury article
│       ├── oil rigs.png                             # Inline — Operation Epic Fury article
│       ├── operation epic fury.png                  # Cover — Operation Epic Fury article
│       ├── predatory pricing.png                    # Inline — privacy and security article
│       ├── privacy respecting system.png            # Inline — privacy and security article
│       ├── tecnoindicator promotion.png             # Inline — Operation Epic Fury article
│       ├── transparent pricing.png                  # Inline — privacy and security article
│       └── vendor lock in.png                       # Inline — privacy and security article
├── video/
│   └── blog/
│       └── official tecnoindicator launch.mp4       # Blog video asset for the TecnoIndicator v1.0 launch
├── llms.txt                        # Site sections, v1.0 latest release, fully restored latest update (Last Updated 2026-12-22)
├── robots.txt                      # Crawler rules and sitemap location
└── sitemap.xml                     # Includes restored post and blog index (lastmod 2026-12-22), plus v1.0 launch (2026-12-04)

audio/
└── official company anthem.mp3     # Repo-level source audio asset
images/
├── lobotfullbanner.png             # Repo-level full banner asset
├── loboticon.png                   # Repo-level icon asset
├── lobotlogoonly.svg               # Repo-level logo asset
└── lobotmainbanner.png             # Repo-level main banner asset
.gitignore                          # Ignored paths (dependencies, build output, generated files, .env*)
AGENT_PROMPT.md                     # Extra guidance for AI agents working on this repo
drizzle.config.json                 # Drizzle Kit config
eslint.config.mjs                   # ESLint configuration
LICENSE                             # BSD 3-Clause License
next.config.ts                      # Next.js configuration
package.json                        # npm manifest (Next, React, Three.js, GSAP, Drizzle, Tailwind)
package-lock.json                   # npm lockfile
postcss.config.mjs                  # PostCSS (Tailwind) configuration
README.md                           # This documentation
tsconfig.json                       # TypeScript configuration
```

`NumberBadge` remains exported from `src/components/ui.tsx` (legacy API) and is used by `FlowPipeline` for its step numbers. It displays numbers with a leading zero in a 44px extruded 3D badge and keeps its square size in flex layouts instead of shrinking beside text.

---

## 🧪 Quality Checks

```bash
# Run all checks (CI pipeline)
npm run typecheck   # Generates route types + tsc --noEmit
npm run lint        # ESLint
npm run build       # Production build

# Build without a live database (same placeholder CI uses)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

CI runs on every push/PR to `main` with Node.js `latest`, using `npm ci` for reproducible installs. `nextjs.yml` runs `npm run typecheck`, `npm run lint` and `npm run build`; `nodejs.yml` runs the build. Both supply the placeholder `DATABASE_URL` above because Next.js imports the database module during compilation but does not connect to it. Use `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build` for a production build without a live database; typecheck runs `next typegen && tsc --noEmit`.

---

## 🌍 Internationalization

The site supports **3 languages** out of the box:
- **English** (`en`) — default
- **Spanish** (`es`)
- **Vietnamese** (`vi`)

The server renders English by default; the selected language is restored from `localStorage` (`lobot-lang`) after hydration and persisted there when changed in the navbar. All UI strings are in `src/i18n/*.ts`.

The Policy applicant experience adds complete trilingual keys under `policy.tabs` (tab label, Policy, For new applications) and `policy.applications` (intro, role menu labels, "Return to menu" / "Back to roles", timeline stages and tags, mindmap labels, uniform requirements, process tips, and role-specific requirement items), while preserving all existing `policy` employee-rule keys and values.

---

## 🤝 Contributing

We welcome contributions from everyone, including AI-generated and AI-assisted code.

### Our Standards

- Be respectful and inclusive.
- Provide constructive feedback.
- Focus on improving the project.

### Contribution Guidelines

- All contributions are welcome (features, bug fixes, documentation, design improvements, etc.).
- AI-generated / AI-assisted contributions are explicitly allowed, but you must rigorously test the codebase before pushing to the main repository.
- Always run the site in multiple browsers and test responsiveness, chart rendering, data exports, and edge cases (horizon = 1 and horizon = 10).
- Open a Pull Request with a clear description of changes.
- You are required to justify why your UI looks better and more consistent compared to the original one (e.g., better functionality, etc.) if your Pull Requests has a different UI from the original or if you want to remove a feature.
- Ensure that your code has to work via the autotester before submitting a Pull Request.
- Reference any related issues.

Violations of this Code of Conduct may result in temporary or permanent bans from the project.

---

## 📄 License

**BSD 3-Clause License** — see [LICENSE](LICENSE) for details.

```
Copyright (c) 2026, LoBot LLC
```

---

## 🙏 Credits

**Author & Maintainer**  
🤖 [LoBot LLC](https://github.com/LoBot-LLC)

**Company Contact**  
📧 lobotllc@atomicmail.io

---

*Built with AI agents and human developers working together, all as a team.*
