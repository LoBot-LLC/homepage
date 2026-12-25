# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native startup building logistics and business solutions that help organizations of every size make future-ready strategic decisions. The site pairs a trilingual editorial blog and policy center with an immersive 3D experience built on Three.js and GSAP.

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

- **Cover image** — high-resolution image displayed at the top of the article (e.g. `cathay cargo terminal.jpg` for the HKIA logistics article), with a `coverEmoji` fallback.
- **Inline images** — body paragraphs can embed an image via the `__IMAGE__:/images/blog/<name>|<alt>|<caption>` marker.
- **Section subtitles** — a body entry of the exact form `__SUBTITLE__:text` is rendered as an editorial `<h2>` subheading with an accent rule (see `src/components/pages/BlogContent.tsx`). The privacy post uses 5 such subtitles (the data bargain, the cost of leaving, your data their weapon, a different model, a personal stake) in all three languages.
- **Launch call-to-action** — a body entry of exactly `__LAUNCH_CTA__` (used by the v1.0 launch and fully restored articles) is suppressed in the body and instead renders two same-tab buttons: "Try TecnoIndicator" as a native `<a href="https://tecnoindicator-lobot.vercel.app">` and "Apply now!" as `<Link href="/careers#apply">`. It replaces the generic CTA block for those posts; no `target="_blank"` is added.
- **IEEE-style references** — where present, numbered citations such as `[1]`, `[2]` inside paragraphs are clickable and jump to the matching entry in the **References** section at the end of the article, where every reference links out to its source URL. Reference lists are optional per locale; the privacy and security post has 16 references in every language, each one cited in the body, while the fully restored post has none.
- **Localized references** — where present, the reference labels follow IEEE conventions in each language (`[Online]. Available:` for English, `[En línea]. Disponible:` for Spanish, `[Trực tuyến]. Có tại:` for Vietnamese).
- **Metadata** — every article shows the author (`By LoBot LLC Team`), the publication date, and an automatic estimated reading time in all supported languages.
- **Immersive presentation** — the blog index and article hero render the procedural `BlogScene` WebGL backdrop; cards and article covers use `TiltCard` 3D framing, the index staggers cards in with GSAP ScrollTrigger, and article blocks reveal on scroll while staying fully crawlable and readable without JavaScript or WebGL.

Every seeded post is fully translated into the **3 supported languages** (`en`, `es`, `vi`) — titles, excerpts, and bodies, plus image alt/captions and references where present.

---

## 🔍 SEO & Header Meta

- **Root layout** — `src/app/layout.tsx` exports `metadata` with the site title template (`%s | LoBot LLC`) and default description, plus a pre-paint `<script>` in `<head>` that applies the saved/system theme and sets `document.documentElement.lang` from the saved `lobot-lang` localStorage value. It also mounts the fixed `WorldBackground` WebGL layer behind a `relative z-10` content wrapper (Navbar, skip-to-content link, `main`, Footer) and keeps Analytics and Speed Insights intact.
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
| Styling | Tailwind CSS 4.1.17, `@tailwindcss/postcss` 4.1.17, PostCSS 8.5.8 — homepage and TecnoIndicator; HTML / CSS |
| 3D / WebGL | Three.js ^0.188.0 + `@types/three` ^0.188.0 — homepage. Procedural scenes only (no remote models/textures): fixed global `WorldBackground`, reusable `ThreeStage` with DPR cap 2, `IntersectionObserver`/tab-visibility pause, WebGL fallback, reduced-motion static frame, theme-awareness and full geometry/material/renderer disposal; per-section scenes for Home, About, Product, Careers, Blog and 404, plus `RoleEmblem3D` for applicant roles |
| Animation | GSAP ^3.15.1 (ScrollTrigger, `quickTo`) — homepage. Scroll-scrubbed camera/bar/rail timelines, `Reveal`/`useReveal` stagger entrances, `TiltCard` pointer tilt, `FlowPipeline` progress rail, requirement timeline/mindmap connectors; all effects provide a reduced-motion fallback (no pre-hidden content, no-JS readable) |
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

The final "Continuous improvement" entry is highlighted with the pulsing timeline marker, and the timeline remains chronological across all three languages.

---

## ✨ Immersive 3D & Motion Experience

Every page layers procedural WebGL and GSAP motion over the same crawlable HTML — no remote 3D assets are loaded, and content stays readable without JavaScript or WebGL.

- **Global backdrop** — `src/components/three/WorldBackground.tsx` is mounted once in the root layout as a fixed, pointer-events-none canvas behind the `relative z-10` content wrapper: starfield particles, a connected logistics network, slow wireframe artefacts, pointer parallax and scroll-scrubbed camera motion. Theme-aware via a `MutationObserver` on `<html class>`.
- **Reusable stage** — `src/components/three/ThreeStage.tsx` creates each per-section WebGL canvas: DPR capped at 2, transparent clear colour, resize handling, animation loop paused when offscreen (`IntersectionObserver`) or the tab is hidden, a CSS fallback when WebGL is unavailable, single static frame under `prefers-reduced-motion`, and full disposal of geometries, materials and renderer on unmount.
- **Shared motion utilities** — `src/lib/motion.ts` registers GSAP ScrollTrigger once, exposes `prefersReducedMotion()`, `useReveal()` and re-exported `gsap`/`ScrollTrigger`. `src/components/motion/Reveal.tsx` animates with `gsap.from()` only at runtime (never CSS pre-hidden); `FlowPipeline.tsx` is the scroll-scrubbed 3D-ish flow panel.
- **Tilt** — `src/components/three/TiltCard.tsx` uses GSAP `quickTo` for pointer-driven `rotationX`/`rotationY` with a glare highlight, disabled for touch pointers and reduced motion while keeping links/buttons clickable.
- **Per-page scenes** — `HeroScene`, `HorizonScene` (scroll-scrubbed forecast bars), `ForecastMiniScene`, `FlowPipeline` and `TiltCard` on Home; `AboutScene` + `AboutTimeline` (scroll-driven 3D milestone rail) + `TiltCard`/`Reveal` + AudioPlayer on About; `ProductScene` on Product; `CareersScene` + `RoleLogo` on Careers; `BlogScene` on the blog index and article hero; `NotFoundScene` on the 404 page.
- **Accessibility & performance** — decorative canvases are `aria-hidden` and non-interactive, DOM animations use transform/opacity only with sub-300ms ease-out transitions, touch devices skip hover transforms/tilt, and `prefers-reduced-motion: reduce` disables animation, tilt, parallax and scroll scrubbing while preserving a composed static frame.

---

## 🧭 Policy — For new applications

The `/policy` page (`src/components/pages/PolicyContent.tsx`) keeps the existing employee rules and adds an accessible tabbed applicant experience driven by the `policy.tabs` and `policy.applications` keys in all three locales (`en`, `es`, `vi`):

- **Tabs** — `Policy` and `For new applications` (`role="tablist"` / `role="tab"` / `role="tabpanel"`, arrow/Home/End/Enter keyboard support, `data-testid="policy-tab-policy|applicants"`). Active tab and role are synced with the URL hash: `#applicants` opens the role menu, `#applicants/<role-id>` opens a role's requirements, and `#employees` returns to the Policy tab.
- **Role cards** — all 7 LoBot roles (`software-engineer`, `devops-engineer`, `hr-specialist`, `external-relations-coordinator`, `market-research-analyst`, `content-manager`, `graphic-designer`) with a unique SVG emblem and accent colour from `src/components/RoleLogos.tsx` (`ROLE_IDS`, `RoleLogo`, `ROLE_ACCENTS`), pointer tilt, and `data-testid="role-card-<role-id>"`.
- **Role detail** — `RoleRequirementsView.tsx` shows the role header with a dedicated WebGL `RoleEmblem3D` (own DPR cap, offscreen pause, reduced-motion handling and disposal), the role-specific requirements, and both a **5-stage timeline** (`RequirementTimeline.tsx`: Prepare CV → Submit application → First-round review → Executive Board interview → Final result, tagging role-specific vs. all-roles items) and a **mind map** (`RequirementMindmap.tsx`: central role node branching into role-specific requirements, uniform requirements, and process/tips) with GSAP connector/stagger motion.
- **Uniform requirements** — every role merges the shared rules from `policy.applicants.uniform` (respectful emails/interviews, CV with email and demonstrable proof of work + motivation, waiting for results, online/offline second round with camera and microphone on, company-chosen cafe/restaurant for offline interviews) into both the timeline and mind map.
- **Navigation** — the primary **Return to menu** button (`data-testid="return-to-menu"`) returns to the **Policy** tab and clears the selected role; a secondary **Back to roles** button (`data-testid="back-to-roles"`) returns to the applications role menu.

---

## 📁 Project Structure

Inventory generated from `git ls-files` plus `git ls-files --others --exclude-standard` — **104 project files total**. The tree excludes `.git/`, `node_modules/`, `.next/`, and generated caches/outputs.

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
        └── 2026-12-25-3d-immersive-website-and-applicant-roles.md  # 3D/GSAP experience + applicant role tabs implementation plan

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
│   ├── globals.css                 # Global styles, brand teal tokens, hero/world backdrops, card/button/tilt/flow/motion utilities & reduced-motion rules
│   ├── layout.tsx                  # Root layout: metadata, pre-paint theme/lang script, fixed WorldBackground, skip link, Navbar/main/Footer
│   ├── not-found.tsx               # 404 page with NotFoundScene backdrop and home link
│   └── page.tsx                    # Homepage
├── components/
│   ├── motion/
│   │   ├── FlowPipeline.tsx        # Scroll-scrubbed 3D-ish flow pipeline panel (GSAP ScrollTrigger)
│   │   └── Reveal.tsx              # GSAP ScrollTrigger entrance/selector-stagger wrapper (never pre-hides content)
│   ├── pages/
│   │   ├── AboutContent.tsx        # About page: AboutScene, 42-chip stack, 3D milestone timeline, TiltCard/Reveal cards, GitHub stats, anthem AudioPlayer
│   │   ├── BlogContent.tsx         # Blog index/article: BlogScene backdrop, TiltCard cards & cover frames, scroll reveals; images, citations, subtitles, CTA sentinels preserved
│   │   ├── CareersContent.tsx      # Careers page: CareersScene hero, role logos, level/track toggle, hiring steps, mailto apply CTA
│   │   ├── HomeContent.tsx         # Homepage: HeroScene, HorizonScene, ForecastMiniScene, FlowPipeline, TiltCard/Reveal sections and product showcase
│   │   ├── PolicyContent.tsx       # Policy page: employee rules + Policy / For new applications tabs, 7 role cards, hash deep links (#applicants, #applicants/<role-id>)
│   │   └── ProductContent.tsx      # TecnoIndicator product page: ProductScene hero, tilt/reveal cards, comparison table, try-now/tecno-github links
│   ├── policy/
│   │   ├── RequirementMindmap.tsx  # Role requirements mind map: role-specific / uniform / process branches with GSAP connectors
│   │   ├── RequirementTimeline.tsx # Scroll-animated 5-stage application timeline merging role-specific and all-roles requirements
│   │   ├── RoleEmblem3D.tsx        # Procedural Three.js emblem per role (own DPR cap, offscreen pause, reduced-motion, disposal)
│   │   └── RoleRequirementsView.tsx # Role detail view: emblem header, role-specific requirements, timeline, mind map, Return to menu / Back to roles
│   ├── three/
│   │   ├── AboutScene.tsx          # Orbiting milestone nodes, wireframe core and particle shell for About
│   │   ├── AboutTimeline.tsx       # Scroll-driven 3D milestone timeline rail with TiltCard milestone cards
│   │   ├── BlogScene.tsx           # Floating article cards, ink constellation, wireframe globe and orbit rings for Blog
│   │   ├── CareersScene.tsx        # Growth-node constellation with ascending orbit rings for Careers
│   │   ├── ForecastMiniScene.tsx   # Compact 3D forecast bar chart for the homepage ecosystem card
│   │   ├── HeroScene.tsx           # Homepage hero Three.js scene (icosahedron core, orbit rings, energy bars, particles, scroll camera)
│   │   ├── HorizonScene.tsx        # Scroll-scrubbed 8x8 3D forecast horizon and rings for the AI Core section
│   │   ├── NotFoundScene.tsx       # 404 scene: wireframe globe, broken orbit rings, drifting shards and particles
│   │   ├── ProductScene.tsx        # TecnoIndicator 3D energy forecast: instanced bars over wireframe terrain, rings and particles
│   │   ├── ThreeStage.tsx          # Reusable Three.js stage: DPR cap 2, offscreen/tab pause, WebGL fallback, reduced-motion static frame, disposal
│   │   ├── TiltCard.tsx            # Pointer-driven GSAP quickTo 3D tilt wrapper with glare; disabled on touch/reduced motion
│   │   ├── WorldBackground.tsx     # Fixed global WebGL backdrop: starfield, logistics network, wireframe artefacts, scroll scrub & theme awareness
│   │   └── sceneUtils.ts           # Shared scene helpers: seeded PRNG, damping, world palette, resource disposal, theme MutationObserver
│   ├── ui/
│   │   └── AudioPlayer.tsx         # Custom play/pause + seek audio player with animated equalizer for the About anthem section
│   ├── CopyEmail.tsx               # Email-copy UI component
│   ├── Footer.tsx                  # Footer with logo, description, links, and social icons (scroll-aware/reveal polish)
│   ├── Icons.tsx                   # SVG icons + brand marks (LoBotLogo, TecnoLogo, GithubIcon, LinkedinIcon, FacebookIcon, etc.)
│   ├── Navbar.tsx                  # Sticky scroll-aware glass navbar with dropdowns, theme & language toggles (`nav-policy` testid for /policy link)
│   ├── Providers.tsx               # React context providers (i18n, theme)
│   ├── RoleLogos.tsx               # Canonical 7-role logo map: ROLE_IDS, RoleLogo (unique SVG mark per role) and ROLE_ACCENTS
│   └── ui.tsx                      # Shared Section, SectionHeader (GSAP reveal), NumberBadge and PageHero (3D-friendly backdrop) with unchanged APIs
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
    ├── motion.ts                   # Client-safe GSAP helpers: registerGsap(), prefersReducedMotion(), useReveal(), re-exported gsap/ScrollTrigger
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

`NumberBadge` is shared by the homepage, careers hiring steps, and policy applicant rounds. It displays numbers with a leading zero and keeps its 40px square size in flex layouts instead of shrinking beside text.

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
