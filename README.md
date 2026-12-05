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
| `DATABASE_URL` | **Yes** | PostgreSQL connection string (e.g., `postgresql://postgres:postgres@localhost:5432/app_db`) |

> **Note**: The database is required at runtime for persisted blog posts and the health endpoint. If unreachable, the blog gracefully falls back to seed posts. During CI/build, a placeholder URL is used because Next.js imports the database module during compilation but does not connect to it (all DB routes are `dynamic = "force-dynamic"`).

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

All API routes are server-rendered (`force-dynamic`) and require a working `DATABASE_URL` at runtime.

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
      "slug": "lobot-tecnoindicator-v1-0-official-launch",
      "author": "LoBot LLC Team",
      "coverEmoji": "🚀",
      "publishedAt": "2026-12-04",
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
| 2026-12-04 | `lobot-tecnoindicator-v1-0-official-launch` | Official launch of LoBot TecnoIndicator version 1.0 — trilingual announcement with a cover image, two contextual inline images (ten-year energy forecast and business contract), and same-tab "Try TecnoIndicator" / "Apply now!" launch CTAs |
| 2026-11-30 | `lobot-first-milestone` | LoBot's first milestone — every repository has passed 500 commits and 100 pull requests, with credit to the Technology, R&D, Operations and MarCom teams (incl. a Careers call-to-action) |
| 2026-11-18 | `lobots-stance-on-user-privacy-and-security` | LoBot's stance on user privacy and security — Big Tech data practices, vendor lock-in, hidden fees and censorship-by-protection (incl. documented data misuse cases cited via [13]–[16]), and LoBot's alternative: minimal sign-in, open and portable software, public data, honest pricing and a 100% refund guarantee |
| 2026-11-13 | `how-cathay-cargo-terminal-powers-hkia-daily-logistics` | How Cathay Cargo Terminal powers the daily logistics of HKIA, the world’s busiest cargo airport — import/export flows, exception handling, live-animal care, and the HKIA Cargo Data Platform |
| 2026-11-07 | `how-operation-epic-fury-inspired-lobot-tecnoindicator` | How the 2026 Middle East conflict inspired LoBot TecnoIndicator |
| 2026-10-28 | `introducing-lobot-llc` | Company introduction |

**Article features** (all rendered by `src/components/pages/BlogContent.tsx`):

- **Cover image** — high-resolution image displayed at the top of the article (e.g. `cathay cargo terminal.jpg` for the HKIA logistics article), with a `coverEmoji` fallback.
- **Inline images** — body paragraphs can embed an image via the `__IMAGE__:/images/blog/<name>|<alt>|<caption>` marker.
- **Section subtitles** — a body entry of the exact form `__SUBTITLE__:text` is rendered as an editorial `<h2>` subheading with an accent rule (see `src/components/pages/BlogContent.tsx`). The privacy post uses 5 such subtitles (the data bargain, the cost of leaving, your data their weapon, a different model, a personal stake) in all three languages.
- **Launch call-to-action** — a body entry of exactly `__LAUNCH_CTA__` (used by the v1.0 launch article) is suppressed in the body and instead renders two same-tab buttons: "Try TecnoIndicator" as a native `<a href="https://tecnoindicator-lobot.vercel.app">` and "Apply now!" as `<Link href="/careers#apply">`. It replaces the generic CTA block for that post; no `target="_blank"` is added.
- **IEEE-style references** — numbered citations such as `[1]`, `[2]` inside paragraphs are clickable and jump to the matching entry in the **References** section at the end of the article, where every reference links out to its source URL. Each post keeps a per-locale reference list; the privacy and security post has 16 references in every language, each one cited in the body.
- **Localized references** — the reference labels follow IEEE conventions in each language (`[Online]. Available:` for English, `[En línea]. Disponible:` for Spanish, `[Trực tuyến]. Có tại:` for Vietnamese).
- **Metadata** — every article shows the author (`By LoBot LLC Team`), the publication date, and an automatic estimated reading time in all supported languages.

Every seeded post is fully translated into the **3 supported languages** (`en`, `es`, `vi`) — titles, excerpts, bodies, image alt/captions, and references.

---

## 🔍 SEO & Header Meta

- **Root layout** — `src/app/layout.tsx` exports `metadata` with the site title template (`%s | LoBot LLC`) and default description, plus a pre-paint `<script>` in `<head>` that applies the saved/system theme and sets `document.documentElement.lang` from the saved `lobot-lang` localStorage value.
- **Per-page metadata** — each page exports `metadata` (or `generateMetadata`) for the title and description: homepage, `/about`, `/careers`, `/policy`, `/products/tecnoindicator`, `/blog`, and `/blog/[slug]` (which uses the post's English title and excerpt).
- **Crawlers** — `public/robots.txt` allows all search engines and AI crawlers (GPTBot, ClaudeBot, etc.) and points to `/sitemap.xml`.
- **Sitemap** — `public/sitemap.xml` lists the homepage, `/products/tecnoindicator`, about, policy, careers, the blog index, the new `/blog/lobot-tecnoindicator-v1-0-official-launch` post (`lastmod` 2026-12-04, blog index also updated to 2026-12-04), and the `introducing-lobot-llc` post with per-URL `lastmod`, `changefreq`, and `priority`.
- **llms.txt** — `public/llms.txt` exposes site sections (including `/policy`) and a "Latest release" entry for the v1.0 launch post to LLM crawlers (`Last Updated: 2026-12-04`).

---

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16.4.5 (App Router, Turbopack) |
| UI Library | React 19.2.6 (react-dom 19.2.6) |
| Language | TypeScript ^5.9.3 |
| Styling | Tailwind CSS 4.1.17 (`@tailwindcss/postcss`, PostCSS 8.5.8) |
| Database | PostgreSQL + Drizzle ORM 0.45.2 (`pg` 8.20.0) |
| Database Tooling | drizzle-kit 0.31.10 (`drizzle.config.json`) |
| Environment | dotenv 17.3.1 |
| Runtime | Node.js 22+ |
| Package Manager | npm (with `package-lock.json` for reproducibility) |
| Linting | ESLint ^9.39.5 + eslint-config-next 16.2.6 |
| CI/CD | GitHub Actions (`.github/workflows/nextjs.yml`, `nodejs.yml`) — Node.js `latest`, `npm ci`, typecheck/lint/build with a placeholder `DATABASE_URL` |
| Analytics | Vercel Analytics (`@vercel/analytics` ^2.0.1) + Speed Insights (`@vercel/speed-insights` ^2.1.0) |
| GitHub Integration | REST API for live community statistics (repos, contributors, commits, MAD, Most Active Project) |

---

## 📁 Project Structure

```
.github/
├── ISSUE_TEMPLATE/               # GitHub issue templates
└── workflows/
    ├── nextjs.yml                # Next.js CI workflow (Node latest, npm ci, typecheck/lint/build)
    └── nodejs.yml                # Node.js CI workflow (Node latest, npm ci, build)

docs/
└── superpowers/
    └── plans/
        └── 2026-12-04-tecnoindicator-v1-launch-blog.md  # Trilingual launch article implementation plan

src/
├── app/
│   ├── api/
│   │   ├── health/route.ts        # Health check endpoint
│   │   └── blog/
│   │       ├── route.ts           # List all posts
│   │       └── [slug]/route.ts    # Get single post
│   ├── blog/
│   │   ├── page.tsx               # Blog index page
│   │   └── [slug]/page.tsx        # Blog post page
│   ├── products/
│   │   ├── page.tsx               # Products index
│   │   └── tecnoindicator/page.tsx
│   ├── careers/page.tsx           # Careers page
│   ├── about/page.tsx             # About page
│   ├── policy/page.tsx            # Company policy page (renders PolicyContent)
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Homepage
│   ├── not-found.tsx              # 404 page
│   └── globals.css                # Global styles, brand teal theme tokens, `.hero-canvas`, cards & buttons
├── components/
│   ├── pages/
│   │   ├── AboutContent.tsx
│   │   ├── BlogContent.tsx        # Blog list/article; renders inline images, cover images, IEEE citation links, `__SUBTITLE__` subheadings, and `__LAUNCH_CTA__` same-tab buttons
│   │   ├── CareersContent.tsx      # Careers page content incl. role levels/tracks and hiring steps
│   │   ├── HomeContent.tsx
│   │   ├── PolicyContent.tsx       # Company policy page (employee rules + applicant rounds, trilingual via `policy` keys)
│   │   └── ProductContent.tsx      # TecnoIndicator product page content
│   ├── CopyEmail.tsx             # Email-copy UI component
│   ├── Footer.tsx                # Footer with logo, description, links, and social icons (GitHub, LinkedIn, Facebook, company website)
│   ├── Icons.tsx                 # SVG icons + brand marks (LoBotLogo, TecnoLogo, GithubIcon, LinkedinIcon, FacebookIcon, etc.)
│   ├── Navbar.tsx                # Sticky navbar with dropdowns, theme & language toggles (`nav-policy` testid for /policy link)
│   ├── Providers.tsx             # React context providers (i18n, theme)
│   ├── ui.tsx                    # Shared Section, SectionHeader, NumberBadge, and PageHero components
│   └── ui/
│       └── AudioPlayer.tsx        # Custom play/pause + seek audio player for the About anthem section
├── db/
│   ├── index.ts                  # Lazy-initialized Drizzle client (getDb())
│   └── schema.ts                 # Blog schema/types (translations, cover image, references) + body sentinel patterns (`__IMAGE__:`, `__SUBTITLE__:`, `__CTA__`, `__CAREERS_CTA__`, `__LAUNCH_CTA__`)
├── lib/
│   ├── blog.ts                    # Blog data layer + seed posts (en/es/vi) with IEEE references, cover images, inline images, `__SUBTITLE__` subtitles, `__CAREERS_CTA__` careers buttons, and `__LAUNCH_CTA__` launch buttons
│   ├── github.ts                  # GitHub helpers (community stats + Most Active Developer + Most Active Project)
│   └── site.ts                    # Site constants (email, URLs, incl. `TECNO_LAUNCH_URL`)
└── i18n/
     ├── en.ts                     # English translations (incl. `home.showcase` & `policy` keys)
     ├── es.ts                     # Spanish translations (incl. `home.showcase` & `policy` keys)
     └── vi.ts                     # Vietnamese translations (incl. `home.showcase` & `policy` keys)

public/
├── images/
│   ├── badge/                    # GitHub "Most Active Project" badge images
│   │   └── lobotmostactiveproject.png   # Badge shown for the Most Active Project
│   └── blog/                     # Blog article images (covers + inline), e.g.:
│       ├── lobot tecnoindicator release v1.0.png    # Cover — LoBot TecnoIndicator v1.0 launch article
│       ├── lobot tecnoindicator energy forecast.png # Inline — launch article (ten-year energy forecast)
│       ├── cathay cargo terminal.jpg                # Cover — Cathay Cargo Terminal × HKIA logistics article
│       ├── hong kong international airport.jpg      # Inline — HKIA overview
│       ├── hong kong air cargo handling.png         # Inline — air cargo handling/ramp operations
│       ├── cargo warning.jpg                        # Inline — special/exception cargo handling
│       ├── HKIA air cargo data platform.jpg         # Inline — HKIA Cargo Data Platform
│       ├── operation epic fury.png                  # Cover — Operation Epic Fury article
│       ├── oil rigs.png / oil price rise.png        # Inline — Operation Epic Fury article
│       ├── logistics.png / tecnoindicator promotion.png  # Inline — Operation Epic Fury article
│       ├── lobot first milestone.png                # Cover — first milestone article
│       ├── lobot privacy & security.png             # Cover — user privacy and security article
│       ├── vendor lock in.png                       # Inline — privacy and security article
│       ├── predatory pricing.png                    # Inline — privacy and security article
│       ├── adobe scandal.png                        # Inline — privacy and security article
│       ├── digital censorship.png                   # Inline — privacy and security article
│       ├── privacy respecting system.png            # Inline — privacy and security article
│       └── transparent pricing.png                  # Inline — privacy and security article
├── audio/
│   └── official company anthem.mp3                  # LoBot official company anthem (served from public/)
├── llms.txt                      # Includes /policy and the Latest release v1.0 launch entry (Last Updated 2026-12-04)
├── robots.txt
└── sitemap.xml                   # Includes /policy and /blog/lobot-tecnoindicator-v1-0-official-launch (blog lastmod 2026-12-04)

.gitignore                          # Ignored paths (dependencies, build output, generated files, .env*)
audio/                              # Source audio assets (repo-level), e.g. official company anthem.mp3
images/                             # Project/marketing image assets (repo-level): banners, icon, logo
next.config.ts                      # Next.js configuration
postcss.config.mjs                  # PostCSS (Tailwind) configuration
eslint.config.mjs                   # ESLint configuration
drizzle.config.json                 # Drizzle Kit config
tsconfig.json                       # TypeScript configuration
package.json / package-lock.json    # npm manifest + lockfile
AGENT_PROMPT.md                     # Extra guidance for AI agents working on this repo
LICENSE                             # BSD 3-Clause License
README.md                           # This documentation
# generated (gitignored): next-env.d.ts, tsconfig.tsbuildinfo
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
