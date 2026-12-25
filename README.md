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
| 3D & Fluid Motion | Three.js `^0.188.0` (`@types/three ^0.188.0`), custom GLSL fBM & Fresnel displacement shaders, WebGL — homepage |
| Animation & Scroll | GSAP `^3.15.1` (`ScrollTrigger`, ticker-synced rendering, 3D perspective tilt cards) — homepage |
| Language | TypeScript ^5.9.3, JavaScript — homepage, TecnoIndicator, and org tooling |
| Type Declarations | `@types/node` ^22.19.15, `@types/pg` 8.18.0, `@types/react` 19.2.14, `@types/react-dom` 19.2.3 — homepage |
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
| Testing & Scripts | Playwright, tsx — TecnoIndicator test and tooling scripts |
| Linting | ESLint ^9.39.5 + eslint-config-next 16.2.6 — homepage |

### About Page Stack & Milestones

The About page renders all **45** unique technology chips from the cross-repository stack above (including `Three.js`, `GSAP`, and `WebGL / GLSL`), alongside a localized journey timeline (`about.milestones.items` in `src/i18n/{en,es,vi}.ts`):

| Period | Milestone | Spanish (`es`) | Vietnamese (`vi`) |
|--------|-----------|----------------|-------------------|
| Sep 2026 | TecnoIndicator is born | Sep 2026 · Nace TecnoIndicator | Th9 2026 · TecnoIndicator ra đời |
| Oct 2026 | LoBot LLC is founded | Oct 2026 · Se funda LoBot LLC | Th10 2026 · Thành lập LoBot LLC |
| Nov 2026 | LoBot reached >500 commits and >100 pull requests (PRs) | Nov 2026 · LoBot acumuló más de 500 commits y más de 100 pull requests (PR) | Th11 2026 · LoBot đạt hơn 500 commit và hơn 100 pull request (PR) |
| Dec 2026 | LoBot TecnoIndicator v1.0 is released and fully restored | Dic 2026 · LoBot TecnoIndicator v1.0 se lanza y queda completamente restablecido | Th12 2026 · LoBot TecnoIndicator v1.0 ra mắt và được khôi phục hoàn toàn |
| Dec 2026 – Present | Continuous improvement | Dic 2026 – Presente · Mejora continua | Th12 2026 – Nay · Cải tiến liên tục |

The final "Continuous improvement" entry is highlighted with the pulsing timeline marker, and the timeline remains chronological across all three languages.

---

## ✨ 3D Fluid Animation & Interactive Policy Explorer

- **Global 3D Fluid Shader Backdrop** (`src/components/three/FluidBackground.tsx`) — Persistent full-viewport Three.js WebGL canvas running a custom domain-warped fBM/simplex-noise GLSL shader with pointer ripples, scroll modulation, route-aware domain shifts, smooth Light/Dark theme tweening, `visibilitychange` pausing, `prefers-reduced-motion` support, and automatic CSS fallback when WebGL is unavailable.
- **Content-Relevant 3D Hero Scenes** (`src/components/three/HeroOrbScene.tsx`) — Reusable Three.js scene with 6 route-specific variants (`home`, `product`, `about`, `careers`, `policy`, `blog`) combining custom Fresnel-displaced meshes (sphere, torus knot, icosahedron), geodesic wireframes, orbital commodity/network rings, and drifting particle constellations synced to GSAP's ticker.
- **GSAP Scroll Choreography & Tactile 3D Cards** (`src/components/motion/GsapScrollEffects.tsx`, `src/components/motion/Tilt3DCard.tsx`) — Global scroll-progress indicator, route-safe `ScrollTrigger` reveals (`fade-up`, `stagger`, `scale-in`) with proper teardown on App Router navigation, and pointer-tracked 3D perspective tilt cards with radial teal sheen across all pages.
- **Policy — "For new applicants" Role Explorer** (`src/components/policy/ApplicantRolesExplorer.tsx`, `src/components/policy/RoleLogos.tsx`) — Tabbed Policy menu (`For internal employees` / `For new applicants` with `#employees` & `#applicants` hash routing). Inside **For new applicants**, all **7 LoBot roles** are displayed with custom representative SVG logos; clicking any role opens its requirements in **Timeline** (semantic `<ol>` progressive disclosure) and **Mindmap** (interactive curved Bézier node graph) views, preserving every **uniform requirement** verbatim alongside the role-specific proof of work, plus a prominent **Return to menu** button to return to the Policy tab menu. Fully translated in `en`, `es`, and `vi`.

---

## 📁 Project Structure

Inventory generated from `git ls-files --cached --others --exclude-standard` — **88 project files total**. The tree excludes `.git/`, `node_modules/`, `.next/`, and generated caches/outputs.

```
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md               # Bug report issue template
│   └── feature_request.md          # Feature request issue template
└── workflows/
    ├── nextjs.yml                  # Next.js CI workflow (Node latest, npm ci, typecheck/lint/build)
    └── nodejs.yml                  # Node.js CI workflow (Node latest, npm ci, build)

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
│   ├── globals.css                 # Global styles, brand teal tokens, glassmorphic cards, `.tilt-3d`, reduced motion
│   ├── layout.tsx                  # Root layout mounting FluidBackground + GsapScrollEffects + app shell
│   ├── not-found.tsx               # 404 page with 3D HeroOrbScene accent
│   └── page.tsx                    # Homepage
├── components/
│   ├── motion/
│   │   ├── GsapScrollEffects.tsx   # Global GSAP ScrollTrigger choreography & scroll progress bar
│   │   └── Tilt3DCard.tsx          # Interactive GSAP 3D perspective-tilt card wrapper with cursor sheen
│   ├── pages/
│   │   ├── AboutContent.tsx        # About page; 45-chip cross-repository stack, anthem, milestones, GitHub stats
│   │   ├── BlogContent.tsx         # Blog list/article; inline/cover images, optional IEEE citations, CTAs
│   │   ├── CareersContent.tsx      # Careers page with 3D tilt role cards, levels/tracks, hiring steps
│   │   ├── HomeContent.tsx         # Homepage with 3D orbital energy showcase, GSAP reveals, 3D tilt cards
│   │   ├── PolicyContent.tsx       # Tabbed Policy page (`#employees` / `#applicants`) + return-to-menu flow
│   │   └── ProductContent.tsx      # TecnoIndicator product page with 3D torus-knot scene & GSAP reveals
│   ├── policy/
│   │   ├── ApplicantRolesExplorer.tsx # Interactive 7-role cards + Timeline & Mindmap views + Return to menu
│   │   └── RoleLogos.tsx           # Bespoke representative SVG logos & accent tokens for all 7 LoBot roles
│   ├── three/
│   │   ├── FluidBackground.tsx     # Persistent Three.js GLSL fBM fluid background reacting to mouse/scroll/theme
│   │   └── HeroOrbScene.tsx        # Route-aware 3D Three.js hero orbital globe, wireframes & particles
│   ├── ui/
│   │   └── AudioPlayer.tsx         # Custom play/pause + seek audio player for the About anthem section
│   ├── CopyEmail.tsx               # Email-copy UI component
│   ├── Footer.tsx                  # Glassmorphic footer with logo, links, and social icons
│   ├── Icons.tsx                   # SVG icons + brand marks (LoBotLogo, TecnoLogo, GithubIcon, etc.)
│   ├── Navbar.tsx                  # Sticky navbar with dropdowns, theme & language toggles
│   ├── Providers.tsx               # React context providers (i18n, theme)
│   └── ui.tsx                      # Shared Section, SectionHeader, NumberBadge, and 3D-enabled PageHero
├── db/
│   ├── index.ts                    # Lazy-initialized Drizzle client (getDb())
│   └── schema.ts                   # Blog schema/types + body sentinel patterns
├── i18n/
│   ├── en.ts                       # English translations (incl. `policy.explorer` labels)
│   ├── es.ts                       # Spanish translations (incl. `policy.explorer` labels)
│   └── vi.ts                       # Vietnamese translations (incl. `policy.explorer` labels)
└── lib/
    ├── blog.ts                     # Blog data layer + 7 seed posts (en/es/vi)
    ├── github.ts                   # GitHub helpers (community stats, MAD, Most Active Project)
    └── site.ts                     # Site constants (email, URLs, incl. `TECNO_LAUNCH_URL`)

public/
├── audio/
│   └── official company anthem.mp3 # LoBot official company anthem (served from public/)
├── images/
│   ├── badge/
│   │   └── lobotmostactiveproject.png       # GitHub "Most Active Project" badge
│   └── blog/
│       ├── HKIA air cargo data platform.jpg
│       ├── adobe scandal.png
│       ├── cargo warning.jpg
│       ├── cathay cargo terminal.jpg
│       ├── digital censorship.png
│       ├── hong kong air cargo handling.png
│       ├── hong kong international airport.jpg
│       ├── lobot first milestone.png
│       ├── lobot privacy & security.png
│       ├── lobot tecnoindicator energy forecast.png
│       ├── lobot tecnoindicator release v1.0.png
│       ├── lobot tecnoindicator restored.png
│       ├── logistics.png
│       ├── oil price rise.png
│       ├── oil rigs.png
│       ├── operation epic fury.png
│       ├── predatory pricing.png
│       ├── privacy respecting system.png
│       ├── tecnoindicator promotion.png
│       ├── transparent pricing.png
│       └── vendor lock in.png
├── video/
│   └── blog/
│       └── official tecnoindicator launch.mp4 # Official TecnoIndicator launch video
├── llms.txt                        # Site sections & latest updates for LLM crawlers
├── robots.txt                      # Crawler rules and sitemap location
└── sitemap.xml                     # XML sitemap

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
package.json                        # npm manifest (incl. three, gsap, @types/three)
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

CI runs on every push/PR to `main` with Node.js `latest`, using `npm ci` for reproducible installs. `nextjs.yml` runs typecheck, lint and build; `nodejs.yml` runs the build. Both supply the placeholder `DATABASE_URL` above because Next.js imports the database module during compilation but does not connect to it.

---

## 🌍 Internationalization

The site supports **3 languages** out of the box:
- **English** (`en`) — default
- **Spanish** (`es`)
- **Vietnamese** (`vi`)

The server renders English by default; the selected language is restored from `localStorage` (`lobot-lang`) after hydration and persisted there when changed in the navbar. All UI strings are in `src/i18n/*.ts`.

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
