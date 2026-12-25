# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native startup building logistics and business solutions that help organizations of every size make future-ready strategic decisions.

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
# Type-check, lint, test, and build for production
npm run typecheck
npm run lint
npm test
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

Every seeded post is fully translated into the **3 supported languages** (`en`, `es`, `vi`) — titles, excerpts, and bodies, plus image alt/captions and references where present.

---

## 🔍 SEO & Header Meta

- **Root layout** — `src/app/layout.tsx` exports `metadata` with the site title template (`%s | LoBot LLC`) and default description, plus a pre-paint `<script>` in `<head>` that applies the saved/system theme and sets `document.documentElement.lang` from the saved `lobot-lang` localStorage value.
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
| 3D / WebGL | Three.js 0.188.0 — homepage (WebGL2 GPU fluid solver, particle field, code-split client island) |
| Animation | GSAP 3.15.1 + ScrollTrigger, `@gsap/react` 2.1.2 — homepage (site-wide scroll reveals, policy timeline chart & mind map) |
| Language | TypeScript ^5.9.3, JavaScript — homepage, TecnoIndicator, and org tooling |
| Type Declarations | `@types/node` ^22.19.15, `@types/pg` 8.18.0, `@types/react` 19.2.14, `@types/react-dom` 19.2.3, `@types/three` ^0.188.0 — homepage |
| Styling | Tailwind CSS 4.1.17, `@tailwindcss/postcss` 4.1.17, PostCSS 8.5.8 — homepage and TecnoIndicator; HTML / CSS |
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
| Testing & Scripts | Vitest ^3.2.7 + jsdom ^31 + `@testing-library/react` ^16.3.3 — homepage (component & i18n parity tests); Playwright, tsx — TecnoIndicator test and tooling scripts |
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

## 🌀 3D Fluid Animation (Three.js + GSAP)

The whole site is now wrapped in a **live GPU fluid simulation** rendered with Three.js, and every scroll-driven interaction is choreographed with **GSAP**.

### The fluid engine — `src/components/three/fluidEngine.ts`

The backdrop is a real *stable-fluids* solver (Stam / Dobryakov style) running entirely on the GPU. Every frame performs the classic Navier-Stokes pipeline, each step being one full-screen fragment shader that reads a half-float render target and writes to a ping-pong partner:

| Step | Shader | What it does |
|------|--------|--------------|
| 1. Splat | `SPLAT_SHADER` | Injects a Gaussian blob of velocity **and** dye where the pointer moves (or where an ambient emitter fires) |
| 2. Curl | `CURL_SHADER` | Measures the spin of the velocity field |
| 3. Vorticity | `VORTICITY_SHADER` | Vorticity confinement — pushes the spin back in so small swirls survive |
| 4. Divergence | `DIVERGENCE_SHADER` | Measures how much fluid each cell gains or loses |
| 5. Pressure | `PRESSURE_SHADER` | 14–20 Jacobi iterations solve the Poisson equation (pressure is decayed by 0.8 instead of reset, so it converges faster) |
| 6. Gradient | `GRADIENT_SHADER` | Subtracts the pressure gradient, leaving a divergence-free field |
| 7. Advection | `ADVECTION_SHADER` | Semi-Lagrangian transport of velocity and dye |

On top of the 2D field a **3D particle cloud** (`THREE.Points`) is rendered with a perspective camera. Each particle samples the velocity texture in its vertex shader, so the cloud is genuinely advected by the fluid instead of being a static overlay.

Key implementation details:

- **Precision** — velocity, pressure, divergence, curl and dye live in `RGBA16F` render targets (`THREE.HalfFloatType`). If `EXT_color_buffer_float` / `EXT_color_buffer_half_float` are missing the engine throws and the site falls back to the static CSS gradient.
- **Resolution** — the velocity field is simulated at 128² (96² on low-power devices) while the dye is kept at 512² (256²), so the colour stays sharp while the pressure solve stays cheap.
- **Colour** — splats use raw sRGB components (brand teal, emerald, sky, indigo), so no colour-management conversion is applied and the canvas composites exactly over the page.
- **Transparency** — the canvas is created with `alpha: true` and `premultipliedAlpha: false`; the page background therefore moved from `<body>` to `<html>` and the hero/section surfaces became semi-transparent, so the fluid glows *through* the site instead of behind an opaque layer.
- **Lifecycle** — the render loop pauses when the tab is hidden, the context is disposed on unmount (render targets, geometries, materials and the renderer itself), a `ResizeObserver` keeps the buffer in sync and `webglcontextlost` degrades gracefully to the static gradient.
- **Accessibility** — `prefers-reduced-motion: reduce` skips the simulation entirely (static gradient only). The canvas is `aria-hidden` and `pointer-events-none`; the pointer is tracked globally on `window` so the fluid reacts to the cursor without ever stealing a click.

### The motion layer — `src/components/SiteMotion.tsx` + `src/lib/gsap.ts`

- `src/lib/gsap.ts` is the single place where `ScrollTrigger` is registered, so every consumer shares the same plugin instance.
- `SiteMotion` runs inside `useGSAP()` (scoped context, automatic cleanup) and is mounted once in the root layout, so it covers **every page**.
- Any element marked `data-reveal` fades and rises into place; any `data-reveal-group` container staggers its direct children. Cards, milestone timelines, stat grids and process steps across the homepage, about, careers, products, blog and policy pages are all marked.
- Elements that are already on screen when the page loads animate straight away instead of waiting for a scroll trigger, so nothing can ever be left invisible (even after an in-page anchor jump or a reload half-way down the page).
- The whole layer is wrapped in `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`, so the OS "reduce motion" setting disables it entirely.
- On every route change the GSAP context is reverted (`revertOnUpdate: true`), which kills stale ScrollTriggers that would otherwise point at detached DOM.

### Code-splitting

Three.js is loaded through `next/dynamic({ ssr: false })` inside a client component (`src/components/three/FluidBackdrop.tsx`), so it is never part of the server render and never ends up in the first chunk of a page that does not need it.

---

## 🧭 Policy Role Explorer ("For new applicants")

The **Policy → For new applicants** section now contains an interactive explorer for every role LoBot offers.

| Piece | File | What it does |
|-------|------|--------------|
| Policy tab menu | `src/components/policy/PolicyMenu.tsx` | Sticky tab bar (`Internal employees` / `New applicants` / `Roles & requirements`) that scrolls to a section and tracks the active tab with an `IntersectionObserver` |
| Role cards | `src/components/policy/RoleExplorer.tsx` | One card per role (Software Engineer, DevOps Engineer, HR Specialist, External Relations Coordinator, Market Research Analyst, Content Manager, Graphic Designer) with its **representative logo** |
| Role logos | `src/components/policy/RoleLogo.tsx` | One hand-drawn stroke glyph per role, in the LoBot brand style |
| Timeline chart | `src/components/policy/HiringTimeline.tsx` | Five-milestone application timeline (Send your CV → Application review → Role evidence → Executive Board meeting → Final result), animated with GSAP |
| Requirement mind map | `src/components/policy/RequirementMindmap.tsx` | Radial map of the requirements: the role in the middle, three branches (shared requirements / role-specific proof of work / Executive Board meeting), animated with GSAP |
| "Return to menu" | `src/components/policy/RoleExplorer.tsx` | Button in the role detail view that closes the detail, restores the role grid and scrolls back to the Policy tab menu |

**Uniform requirements stay on every role.** The requirements that are identical for all roles (CV with an e-mail address, respect in every message, waiting for the first-round result, and the whole Executive Board round) are rendered on the map of *every* role and are flagged with the **Shared** badge, while the role-specific proof of work is flagged **Role-specific**. The same shared list is also shown once, above the role grid, in the `policy.applicants.uniform` block.

All new copy lives in `src/i18n/{en,es,vi}.ts` (`policy.menu`, `policy.applicants.uniform`, `policy.roles`, `policy.roleGuides`), and the role ids are shared with `careers.roles.items` so the careers page and the policy explorer can never drift apart.

---



## 📁 Project Structure

Inventory generated from `git ls-files` plus `git ls-files --others --exclude-standard` — **95 project files total**. The tree excludes `.git/`, `node_modules/`, `.next/`, and generated caches/outputs.

```
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md               # Bug report issue template
│   └── feature_request.md          # Feature request issue template
└── workflows/
    ├── nextjs.yml                  # Next.js CI workflow (Node latest, npm ci, typecheck/lint/test/build)
    └── nodejs.yml                  # Node.js CI workflow (Node latest, npm ci, build/test)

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
│   │   │   └── page.tsx            # Blog post page
│   │   └── page.tsx                # Blog index page
│   ├── careers/
│   │   └── page.tsx                # Careers page
│   ├── policy/
│   │   └── page.tsx                # Company policy page (renders PolicyContent)
│   ├── products/
│   │   ├── tecnoindicator/
│   │   │   └── page.tsx            # TecnoIndicator product page
│   │   └── page.tsx                # Products index
│   ├── globals.css                 # Global styles, brand teal theme tokens, `.hero-canvas`, translucent surfaces for the fluid backdrop, cards & buttons
│   ├── layout.tsx                  # Root layout (mounts FluidBackdrop + SiteMotion)
│   ├── not-found.tsx               # 404 page
│   └── page.tsx                    # Homepage
├── components/
│   ├── pages/
│   │   ├── AboutContent.tsx         # About page; renders the 42-chip cross-repository stack and localized five-entry milestone timeline
│   │   ├── BlogContent.tsx         # Blog list/article; renders inline images, cover images, optional IEEE citation links, `__SUBTITLE__` subheadings, and `__LAUNCH_CTA__` same-tab buttons
│   │   ├── CareersContent.tsx      # Careers page content incl. role levels/tracks and hiring steps
│   │   ├── HomeContent.tsx
│   │   ├── PolicyContent.tsx       # Company policy page (employee rules, applicant rounds, policy tab menu + role explorer)
│   │   └── ProductContent.tsx      # TecnoIndicator product page content
│   ├── policy/
│   │   ├── HiringTimeline.tsx      # GSAP application timeline chart (5 milestones, shared vs role-specific badges)
│   │   ├── PolicyMenu.tsx          # Sticky "Policy" tab menu (employees / applicants / roles) with IntersectionObserver highlighting
│   │   ├── RequirementMindmap.tsx  # GSAP requirement mind map (shared requirements / role-specific proof / EB meeting branches)
│   │   ├── RoleExplorer.tsx        # Role card grid → role detail (timeline + mind map + "Return to menu")
│   │   └── RoleLogo.tsx            # Representative stroke logo for every role
│   ├── three/
│   │   ├── FluidBackdrop.tsx       # Site-wide backdrop shell (static gradient + dynamic Three.js island)
│   │   ├── FluidBackground.tsx     # Client-only canvas that boots the fluid engine (reduced-motion & no-WebGL fallbacks)
│   │   └── fluidEngine.ts          # GPU stable-fluids solver (advection, divergence, pressure, vorticity) + 3D particle field
│   ├── ui/
│   │   └── AudioPlayer.tsx         # Custom play/pause + seek audio player for the About anthem section
│   ├── CopyEmail.tsx               # Email-copy UI component
│   ├── Footer.tsx                  # Footer with logo, description, links, and social icons (GitHub, LinkedIn, Facebook, company website)
│   ├── Icons.tsx                   # SVG icons + brand marks (LoBotLogo, TecnoLogo, GithubIcon, LinkedinIcon, FacebookIcon, etc.)
│   ├── Navbar.tsx                  # Sticky navbar with dropdowns, theme & language toggles (`nav-policy` testid for /policy link)
│   ├── Providers.tsx               # React context providers (i18n, theme)
│   ├── SiteMotion.tsx              # Site-wide GSAP scroll-reveal layer (`data-reveal` / `data-reveal-group`)
│   └── ui.tsx                      # Shared Section, SectionHeader, NumberBadge, and PageHero components
├── db/
│   ├── index.ts                    # Lazy-initialized Drizzle client (getDb())
│   └── schema.ts                   # Blog schema/types (translations, optional cover image/references) + body sentinel patterns (`__IMAGE__:`, `__SUBTITLE__:`, `__CTA__:`, `__CAREERS_CTA__:`, `__LAUNCH_CTA__`)
├── i18n/
│   ├── en.ts                       # English translations (incl. `home.showcase`, `policy`, `policy.roleGuides`, and About stack/milestone keys)
│   ├── es.ts                       # Spanish translations (incl. `home.showcase`, `policy`, `policy.roleGuides`, and localized About milestones)
│   └── vi.ts                       # Vietnamese translations (incl. `home.showcase`, `policy`, `policy.roleGuides`, and localized About milestones)
└── lib/
    ├── blog.ts                     # Blog data layer + 7 seed posts (en/es/vi), optional IEEE references, cover/inline images, subtitles, careers buttons, and launch/restored buttons
    ├── github.ts                   # GitHub helpers (community stats + Most Active Developer + Most Active Project)
    ├── gsap.ts                     # Single GSAP/ScrollTrigger registration point
    └── site.ts                     # Site constants (email, URLs, incl. `TECNO_LAUNCH_URL`)

tests/
├── i18n-parity.test.ts             # Guards that all 3 languages keep the same roles, role guides and shared requirements
└── policy-role-explorer.test.tsx   # Role cards → timeline + mind map → "Return to menu" (React Testing Library)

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
│       ├── hong kong air cargo handling.png         # Inline — air cargo handling/Ramp operations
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
package.json                        # npm manifest
package-lock.json                   # npm lockfile
postcss.config.mjs                  # PostCSS (Tailwind) configuration
README.md                           # This documentation
tsconfig.json                       # TypeScript configuration
vitest.config.ts                    # Vitest config (jsdom environment, `@` → `src` alias)
```

`NumberBadge` is shared by the homepage, careers hiring steps, and policy applicant rounds. It displays numbers with a leading zero and keeps its 40px square size in flex layouts instead of shrinking beside text.

`Section` (in `src/components/ui.tsx`) renders a `data-reveal` hook so every section of the site is picked up by the GSAP motion layer, and accepts an optional `scrollMargin` prop (`scroll-mt-36` on the policy page, where a sticky tab menu sits under the navbar).

---

## 🧪 Quality Checks

```bash
# Run all checks (CI pipeline)
npm run typecheck   # Generates route types + tsc --noEmit
npm run lint        # ESLint
npm test            # Vitest (jsdom) component + i18n parity tests
npm run build       # Production build

# Build without a live database (same placeholder CI uses)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

CI runs on every push/PR to `main` with Node.js `latest`, using `npm ci` for reproducible installs. `nextjs.yml` runs typecheck, lint, test and build; `nodejs.yml` runs the build and the tests. Both supply the placeholder `DATABASE_URL` above because Next.js imports the database module during compilation but does not connect to it.

### Test coverage

`tests/` (Vitest + jsdom + React Testing Library) covers the new interactive behaviour:

- `tests/policy-role-explorer.test.tsx` — renders the policy page, asserts that a card (with its logo) exists for **every** role, opens a role and asserts the timeline chart (5 milestones) and the requirement mind map (3 branches) are rendered, asserts the **uniform requirements are present on the map of every single role**, and asserts that "Return to menu" closes the detail view and brings the role grid back.
- `tests/i18n-parity.test.ts` — asserts that `en`, `es` and `vi` expose the same roles (same ids), the same role guides and the same shared requirements, so the three languages can never drift apart.

---

## 🌍 Internationalization

The site supports **3 languages** out of the box:
- **English** (`en`) — default
- **Spanish** (`es`)
- **Vietnamese** (`vi`)

The server renders English by default; the selected language is restored from `localStorage` (`lobot-lang`) after hydration and persisted there when changed in the navbar. All UI strings are in `src/i18n/*.ts`.

The policy page adds three new dictionary blocks, translated in all three languages:

| Key | Content |
|-----|---------|
| `policy.menu` | Labels of the sticky Policy tab menu (`employees`, `applicants`, `roles`) |
| `policy.applicants.uniform` | The requirements that are identical for **every** role |
| `policy.roles` + `policy.roleGuides` | The role-explorer UI strings and the per-role focus + proof of work (keyed by the role id shared with `careers.roles.items`) |

`tests/i18n-parity.test.ts` fails the build if the three languages ever drift apart.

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
