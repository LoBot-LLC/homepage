# LoBot Homepage

The official website for **LoBot LLC** — an AI-native company building open-source logistics, productivity, and decision-intelligence software.

> **LoBot Mission / Deep Orbit · 2026-12-30**
> This is a ground-up, whole-interface space redesign. The shared shell, navigation, motion system, and every page use Three.js and GSAP with a complete CSS-space fallback. It is designed for LoBot's AI, logistics, productivity, open-source, and TecnoIndicator subjects.

## About LoBot LLC

LoBot LLC's mission is to make future-ready decisions accessible to organizations of every size:

- **Empower businesses** with robust logistics and productivity solutions.
- **Accelerate innovation** with AI built on open-source foundations.
- **Keep open source at the center** through transparency and community development.
- **Design for scale** from startups to large enterprises.

The flagship product is **LoBot TecnoIndicator**, an open-source web application with real-time, AI-assisted ten-year forecasts, scenario bands, dynamic factor insights, regional views, and exportable results.

Homepage: https://lobotllc.vercel.app/

## The space experience

### One shared scene, every route

`SpaceScene` is the only WebGL owner in the application. It creates a decorative Three.js planet, orbital rings, satellite, lights, and deterministic star field. GSAP owns orbital rotation, satellite movement, pointer parallax, route reveals, and scroll progress. The scene is decorative and `aria-hidden`; all meaningful information remains in semantic HTML.

The first paint always includes `CSSSpaceScene`: a server-rendered planet, rings, stars, grid, and horizon. It is not a placeholder or an empty canvas. The canvas is an enhancement layered over that composition.

| Browser state | Renderer | Experience |
|---|---|---|
| Hardware WebGL context available | `webgl` | Three.js scene with capped pixel ratio, GSAP motion, and pointer parallax |
| Software renderer such as SwiftShader/llvmpipe | `css` | Complete CSS-space planet, rings, stars, and all page content |
| No WebGL context or refused context | `css` | Complete CSS-space experience; no blank canvas |
| WebGL context lost | `css` | Context-loss handler stops the loop and retains the CSS scene |
| Reduced motion requested | `css` | Static CSS scene, visible content, native scrolling, no decorative animation |

The capability decision is pure and tested in `src/lib/space-renderer.ts`. Renderer resources, resize observers, GSAP media contexts, event listeners, and animation frames are cleaned up on route/motion changes.

### Motion and accessibility

- GSAP `matchMedia()` handles responsive and reduced-motion animation contexts.
- `prefers-reduced-motion` is reactive; Lenis is torn down and the canvas is hidden without hiding content.
- Every route has a localized **Skip to content** link and a focusable `#main-content` target.
- Navigation uses real links, native labeled language/theme selects, and a keyboard-accessible mobile menu.
- Forecast scenarios, applicant roles, career tracks, contact copy, media controls, and blog citations remain native HTML controls.
- The orbital telemetry keeps commodity names and values in an ordered HTML list; its SVG is decorative.
- Reading surfaces, visible focus, responsive layouts, and reduced-motion rules protect usability.

## Routes

| Route | Purpose |
|---|---|
| `/` | Mission-control home, forecast console, problems, solutions, ecosystem, AI workflow, contact |
| `/about` | Company story, anthem, missions, values, stack, milestones, community, culture |
| `/policy` | Employee rules and interactive applicant requirements explorer |
| `/products` | Redirect to `/products/tecnoindicator` |
| `/products/tecnoindicator` | Product hero, scenario chart, launch video, problem explorer, features, comparison, audiences |
| `/blog` | Featured and grid blog listings |
| `/blog/[slug]` | Localized article, images, videos, citations, CTAs, references |
| `/careers` | Beliefs, operating principles, role selection, hiring process, application email |
| Unknown routes | Space-themed 404 with home and blog recovery links |
| `/api/blog` | Blog list API |
| `/api/blog/[slug]` | Individual blog API |
| `/api/health` | Database health API; returns 500 when PostgreSQL is unavailable |

## Quick start

### Prerequisites

- Node.js 22 or newer (Node 22 LTS recommended)
- npm
- PostgreSQL for persisted blog posts and the health endpoint; seeded blog content works without it

### Install and develop

```bash
npm ci
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Open `http://localhost:3000`. The server is bound to `0.0.0.0` for the Arena preview proxy.

### Environment

Create `.env.local` when persistence is needed:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db
```

The blog synchronizes seeded posts with PostgreSQL and falls back to seeds when the database is unavailable. `/api/health` intentionally returns `500` when the database cannot be reached.

### Production

```bash
npm run typecheck
npm run lint
npm test
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

## Latest tech stack

| Layer | Technology | Version / location |
|---|---|---|
| Framework | Next.js App Router, Turbopack, route handlers | 16.4.5 |
| UI | React and React DOM | 19.2.6 |
| Language | TypeScript, strict mode, `@/*` alias | ^5.9.3 |
| Styling | Tailwind CSS, `@tailwindcss/postcss`, PostCSS, custom CSS | 4.1.17 / 8.5.8 |
| 3D renderer | Three.js, direct renderer and geometry API | ^0.187.0 |
| Motion | GSAP, ScrollTrigger, `@gsap/react`, `gsap.matchMedia()` | ^3.15.1 / ^2.1.2 |
| Smooth scrolling | Lenis wired into the GSAP ticker | ^1.3.32 |
| Motion preference | Reactive media-query store | `src/lib/use-reduced-motion.ts` |
| Typography | Bricolage Grotesque Variable, Geist Variable, Geist Mono Variable, Instrument Serif | Fontsource 5.3.x |
| Database | PostgreSQL (`pg`) + Drizzle ORM + Drizzle Kit | 8.20.0 / 0.45.2 / 0.31.10 |
| Analytics | Vercel Analytics and Speed Insights | ^2.0.1 / ^2.1.0 |
| Icons | Shared `Glyph` stroke set and brand marks | `src/components/Glyphs.tsx`, `Icons.tsx` |
| Tests | Node built-in test runner with native TypeScript stripping | Node 22 |
| Lint | ESLint flat config + `eslint-config-next` | ^9.39.5 / 16.2.6 |
| Package manager | npm with `package-lock.json` | — |

React Three Fiber, drei, and postprocessing are not active dependencies in this rewrite; the scene uses Three.js directly.

## Project structure

This is the complete source and asset inventory, excluding `.git`, `node_modules`, `.next`, caches, and generated TypeScript build metadata.

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── skills/
│   │   ├── SKILL.md
│   │   └── references/
│   │       ├── frontend-design.md
│   │       ├── web-design-guidelines-SKILL.md
│   │       └── web-interface-guidelines.md
│   └── workflows/
│       ├── nextjs.yml
│       └── nodejs.yml
├── .gitignore
├── AGENT_PROMPT.md
├── LICENSE
├── README.md
├── audio/
│   └── official company anthem.mp3
├── docs/plans/
│   ├── 2026-12-28-community-stat-logos.md
│   └── 2026-12-30-space-ui-rewrite.md
├── drizzle.config.json
├── eslint.config.mjs
├── images/
│   ├── lobotfullbanner.png
│   ├── loboticon.png
│   ├── lobotlogoonly.svg
│   └── lobotmainbanner.png
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── public/
│   ├── audio/
│   │   └── official company anthem.mp3
│   ├── images/
│   │   ├── badge/
│   │   │   └── lobotmostactiveproject.png
│   │   └── blog/
│   │       ├── HKIA air cargo data platform.jpg
│   │       ├── adobe scandal.png
│   │       ├── cargo warning.jpg
│   │       ├── cathay cargo terminal.jpg
│   │       ├── digital censorship.png
│   │       ├── hong kong air cargo handling.png
│   │       ├── hong kong international airport.jpg
│   │       ├── lobot 2026 recap.png
│   │       ├── lobot first milestone.png
│   │       ├── lobot privacy & security.png
│   │       ├── lobot tecnoindicator energy forecast.png
│   │       ├── lobot tecnoindicator release v1.0.png
│   │       ├── lobot tecnoindicator restored.png
│   │       ├── logistics.png
│   │       ├── oil price rise.png
│   │       ├── oil rigs.png
│   │       ├── operation epic fury.png
│   │       ├── predatory pricing.png
│   │       ├── privacy respecting system.png
│   │       ├── tecnoindicator promotion.png
│   │       ├── transparent pricing.png
│   │       └── vendor lock in.png
│   ├── video/blog/
│   │   ├── lobot 2026 recap.mp4
│   │   └── official tecnoindicator launch.mp4
│   ├── llms.txt
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── contact-nav.test.mjs
│   ├── forecast.test.mjs
│   ├── i18n-policy.test.mjs
│   ├── route-content.test.mjs
│   └── space-ui.test.mjs
├── skills-lock.json
├── src/
│   ├── app/
│   │   ├── about/page.tsx
│   │   ├── api/
│   │   │   ├── blog/
│   │   │   │   ├── [slug]/route.ts
│   │   │   │   └── route.ts
│   │   │   └── health/route.ts
│   │   ├── blog/
│   │   │   ├── [slug]/page.tsx
│   │   │   └── page.tsx
│   │   ├── careers/page.tsx
│   │   ├── fonts.css
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   │   ├── policy/page.tsx
│   │   └── products/
│   │       ├── page.tsx
│   │       └── tecnoindicator/page.tsx
│   ├── components/
│   │   ├── CopyEmail.tsx
│   │   ├── Footer.tsx
│   │   ├── Glyphs.tsx
│   │   ├── Icons.tsx
│   │   ├── Navbar.tsx
│   │   ├── Providers.tsx
│   │   ├── SkipLink.tsx
│   │   ├── fx/
│   │   │   └── SmoothScroll.tsx
│   │   ├── pages/
│   │   │   ├── AboutContent.tsx
│   │   │   ├── BlogContent.tsx
│   │   │   ├── CareersContent.tsx
│   │   │   ├── HomeContent.tsx
│   │   │   ├── PolicyContent.tsx
│   │   │   └── ProductContent.tsx
│   │   ├── policy/
│   │   │   └── ApplicantsExplorer.tsx
│   │   ├── space/
│   │   │   ├── CSSSpaceScene.tsx
│   │   │   ├── OrbitalTelemetry.tsx
│   │   │   ├── SpaceMotion.tsx
│   │   │   └── SpaceScene.tsx
│   │   ├── ui.tsx
│   │   └── ui/AudioPlayer.tsx
│   ├── db/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── i18n/
│   │   ├── en.ts
│   │   ├── es.ts
│   │   └── vi.ts
│   └── lib/
│       ├── blog.ts
│       ├── forecast.ts
│       ├── github.ts
│       ├── gsap.ts
│       ├── navigation.ts
│       ├── scroll.ts
│       ├── site.ts
│       ├── space-renderer.ts
│       └── use-reduced-motion.ts
├── tsconfig.json
```

Generated files such as `next-env.d.ts`, `tsconfig.tsbuildinfo`, `node_modules/`, and `.next/` are intentionally not part of the source inventory.

## Skills and implementation plan

- `docs/plans/2026-12-30-space-ui-rewrite.md` — four-work-package implementation plan and acceptance criteria.
- `.github/skills/SKILL.md` — fetched `threejs-web`, `threejs-accessibility`, and `gsap-core` guidance, plus retained design guidance.
- `skills-lock.json` — pinned commits and SHA-256 hashes for the fetched skills.

The requested four-agent delegation could not be launched because this Arena session does not expose a subagent/spawn tool. The plan records that limitation rather than claiming agents ran.

## Verification

- `npm test` — 36/36 passing
- `npm run typecheck` — passing
- `npm run lint` — passing
- Production build — passing with the documented `DATABASE_URL`
- Route smoke checks — home, About, Policy, Product, Blog, article, Careers, 404, and blog APIs returned expected statuses; `/products` returned 307
- `/api/health` returned the expected database-unavailable 500 in this environment
- Real-browser visual verification was not available because no Chromium, Chrome, Firefox, Playwright, or agent-browser binary is installed in the sandbox

Changes are intentionally left uncommitted, as requested.
