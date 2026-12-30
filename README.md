# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native company building open-source logistics, productivity, and decision-intelligence software.

> **Orbital Operations · 2026-12-30**
> The shared experience is a deep-space navigation console for LoBot's actual subjects: AI reasoning, logistics, open-source collaboration, and TecnoIndicator's ten-year oil, electricity, and water forecasts. Three.js and GSAP provide the full journey; a server-rendered CSS-3D world and semantic HTML keep every route usable without WebGL or hardware acceleration.

## About LoBot LLC

LoBot LLC's mission is to make future-ready decisions accessible to organizations of every size:

- **Empower businesses** with robust logistics and productivity solutions.
- **Accelerate innovation** with AI built on open-source foundations.
- **Keep open source at the center** through transparency and community development.
- **Design for scale** from startups to large enterprises.

The flagship product is **LoBot TecnoIndicator**, an open-source web application with real-time, AI-assisted ten-year forecasts, scenario bands, dynamic factor insights, regional views, and exportable results.

Homepage: https://lobotllc.vercel.app/

## The immersive experience

### Six connected chapters

One fixed world stage lives behind the site. The camera travels through six company-specific zones instead of remounting the experience between routes.

| Chapter | Zone | Company subject | Scene |
|---|---|---|---|
| 00 · Origin | `z = 0` | LoBot's data heart | Noise-displaced icosahedral core, orbital rings, satellites |
| 01 · Fracture | `z = -26` | Market volatility | Instanced shards and a wireframe horizon |
| 02 · Lattice | `z = -52` | Explainable order | Geodesic cage, surface nodes, calm rings |
| 03 · Monolith | `z = -78` | TecnoIndicator forecasts | Holographic forecast slab, scenario curves, commodity orbs |
| 04 · Neural | `z = -104` | AI reasoning | Reasoning graph, edges, and signal packets |
| 05 · Portal | `z = -130` | Contact and next decisions | Four-ring portal and inward particle spiral |

The home page also includes a canvas-free **Orbital Telemetry** panel for Brent oil, electricity, water, and the AI core. Its commodity names and values are real HTML; the SVG orbit drawing is decorative.

### Rendering modes

`src/lib/world-mode.ts` probes the browser before importing the Three.js renderer. The probe releases its temporary contexts and never prevents the page from rendering.

| Probe result | Mode | Experience |
|---|---|---|
| Strict WebGL2 with a hardware renderer | `webgl` | Full scene, capped DPR, bloom and vignette |
| Lenient WebGL2 with SwiftShader/llvmpipe or another software renderer | `lite` | Same six zones with fewer particles, lower DPR, no post chain or shader pre-warm |
| No WebGL2, WebGL1-only, or a refused/blocked context | `dom` | Server-rendered CSS `perspective` + `preserve-3d` world |

`DomWorld` is always mounted as the first paint and permanent fallback. `WorldErrorBoundary` drops to it if WebGL initialization or context restoration fails. Visitors can choose **Auto**, **Full**, or **CSS 3D** in the footer; the existing URL overrides remain `/?world=auto`, `/?world=full`, and `/?world=static`.

### Motion and accessibility

- GSAP ScrollTrigger and Lenis drive the camera journey; scroll writes shared mutable state rather than triggering React renders.
- `prefers-reduced-motion` is reactive. Lenis is torn down, pointer drift is cleared, CSS animations stop, ambient scene clocks freeze, post-processing is removed, and the WebGL canvas switches to demand rendering.
- The CSS-3D fallback keeps the same composition and remains animated when motion is allowed, without requiring a GPU context.
- Every route has a localized **Skip to content** link and a focusable `#main-content` target.
- Navigation, product controls, forecast scenarios, policy explorer, and contact actions remain semantic HTML buttons and links.
- Reading scrims, glass surfaces, text tokens, and high-contrast rules keep copy legible over the moving world.
- The custom cursor is disabled for reduced motion and coarse-pointer devices.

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

Open `http://localhost:3000`. The preview server is bound to `0.0.0.0` so it also works behind the Arena preview proxy.

### Environment

Create `.env.local` when persistence is needed:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db
```

The blog uses `src/lib/blog.ts` to synchronize seeded posts with PostgreSQL and falls back to seeds when the database is unavailable. `/api/health` intentionally returns `500` when the database cannot be reached.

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
| Language | TypeScript, strict mode and `@/*` alias | ^5.9.3 |
| Styling | Tailwind CSS, `@tailwindcss/postcss`, PostCSS, custom CSS layers | 4.1.17 / 8.5.8 |
| 3D renderer | Three.js | ^0.187.0 |
| React 3D bindings | `@react-three/fiber` | ^9.8.2 |
| 3D helpers | `@react-three/drei` | ^10.7.9 |
| Post-processing | `@react-three/postprocessing` + `postprocessing` | ^3.2.2 / ^6.39.6 |
| Motion | GSAP ScrollTrigger + `@gsap/react` | ^3.15.1 / ^2.1.2 |
| Smooth scrolling | Lenis, wired into the GSAP ticker | ^1.3.32 |
| Motion preference | `src/lib/use-reduced-motion.ts` reactive media-query store | — |
| Typography | Bricolage Grotesque Variable, Geist Variable, Geist Mono Variable, Instrument Serif; self-hosted through Fontsource | 5.3.x |
| Database | PostgreSQL (`pg`) + Drizzle ORM + Drizzle Kit | 8.20.0 / 0.45.2 / 0.31.10 |
| Analytics | Vercel Analytics and Speed Insights | ^2.0.1 / ^2.1.0 |
| Icons | Hand-drawn `Glyph` set plus brand marks in `Icons.tsx` | — |
| Tests | Node's built-in test runner with native TypeScript stripping | Node 22 |
| Lint | ESLint flat config + `eslint-config-next` | ^9.39.5 / 16.2.6 |
| Package manager | npm with `package-lock.json` | — |

## Project structure

**139 files** are represented below, excluding `.git/`, `node_modules/`, `.next/`, `.cache/`, `.arena/`, `next-env.d.ts`, and `*.tsbuildinfo`. The 22 blog covers are represented by `public/images/blog/*.png|jpg`; filenames containing spaces are intentional and are referenced by the seed data.

```text
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md
│   └── feature_request.md
├── skills/
│   ├── SKILL.md                         # fetched skill records + application notes
│   └── references/
│       ├── frontend-design.md           # pinned anthropics/skills skill
│       ├── web-design-guidelines-SKILL.md
│       └── web-interface-guidelines.md  # pinned rules snapshot
└── workflows/
    ├── nextjs.yml                       # typecheck → lint → test → build
    └── nodejs.yml                       # production build + tests

docs/plans/
├── 2026-12-28-community-stat-logos.md
└── 2026-12-30-orbital-website-rebuild.md # four-agent work breakdown + acceptance criteria

audio/
└── official company anthem.mp3

images/
├── lobotfullbanner.png
├── loboticon.png
├── lobotlogoonly.svg
└── lobotmainbanner.png

public/
├── audio/official company anthem.mp3
├── images/
│   ├── badge/lobotmostactiveproject.png
│   └── blog/*.png|jpg                   # 22 seeded article covers
├── video/blog/
│   ├── lobot 2026 recap.mp4
│   └── official tecnoindicator launch.mp4
├── llms.txt
├── robots.txt
└── sitemap.xml

scripts/
├── contact-nav.test.mjs                 # route-aware contact links + deep-link scrolling
├── coremap.test.mjs                     # product mind-map geometry
├── forecast.test.mjs                    # forecast series and chart geometry
├── i18n-policy.test.mjs                 # locale shape and role requirements
├── orbital-accessibility.test.mjs       # skip link, orbital panel, live motion guards
├── readability.test.mjs                 # WCAG tokens, scrims, composition, gradient clip
├── ui-regressions.test.mjs              # existing UI and media regression guards
├── world-boot.test.mjs                  # fake-browser boot and no-WebGL paths
└── world-mode.test.mjs                  # GPU classification and preference resolution

src/
├── app/
│   ├── about/page.tsx
│   ├── api/
│   │   ├── blog/[slug]/route.ts
│   │   ├── blog/route.ts
│   │   └── health/route.ts
│   ├── blog/
│   │   ├── [slug]/page.tsx
│   │   └── page.tsx
│   ├── careers/page.tsx
│   ├── fonts.css                        # self-hosted Fontsource families
│   ├── globals.css                      # tokens, world, reading surfaces, orbital panel
│   ├── layout.tsx                       # providers, skip link, world, chrome, main target
│   ├── not-found.tsx
│   ├── page.tsx                         # HomeContent
│   ├── policy/page.tsx
│   ├── products/
│   │   ├── page.tsx                     # redirect to TecnoIndicator
│   │   └── tecnoindicator/page.tsx
│
├── components/
│   ├── CopyEmail.tsx
│   ├── Footer.tsx
│   ├── Glyphs.tsx
│   ├── Icons.tsx
│   ├── Navbar.tsx
│   ├── Providers.tsx                    # language + theme context
│   ├── SkipLink.tsx                     # localized first keyboard stop
│   ├── fx/
│   │   ├── Cursor.tsx                   # reactive reduced-motion custom cursor
│   │   ├── Preloader.tsx                # failsafe curtain
│   │   ├── ScrollRail.tsx               # chapter navigation + progress
│   │   ├── SmoothScroll.tsx             # Lenis ↔ GSAP + native reduced-motion path
│   │   ├── WorldToggle.tsx              # Auto / Full / CSS 3D control
│   │   └── motion.tsx                   # reveals, chapters, parallax, tilt, counters
│   ├── pages/
│   │   ├── AboutContent.tsx
│   │   ├── BlogContent.tsx
│   │   ├── CareersContent.tsx
│   │   ├── HomeContent.tsx              # six chapters + orbital telemetry
│   │   ├── PolicyContent.tsx
│   │   └── ProductContent.tsx
│   ├── policy/
│   │   ├── ApplicantsExplorer.tsx
│   │   └── RoleMindMap.tsx
│   ├── product/
│   │   ├── CoreProblemMap.tsx           # semantic, interactive constellation map
│   │   └── CoreProblemScene.tsx         # lazy Three.js enhancement
│   ├── space/
│   │   └── OrbitalTelemetry.tsx         # canvas-free company signal panel
│   ├── ui.tsx
│   └── ui/AudioPlayer.tsx
│
├── components/world/
│   ├── CameraRig.tsx                    # camera spline + reduced-motion behavior
│   ├── DomWorld.tsx                     # first-paint and permanent CSS-3D fallback
│   ├── Dust.tsx                         # frozen-time star field
│   ├── ReadingLayer.tsx                 # inert readability scrims
│   ├── Scene.tsx                        # lazy Canvas + demand reduced-motion loop
│   ├── WorldCanvas.tsx                  # probe, route zones, input, error boundary
│   ├── WorldErrorBoundary.tsx
│   ├── layout.ts                        # zone anchors, camera paths, palettes
│   ├── shaders.ts
│   ├── theme.ts
│   └── zones/
│       ├── Fracture.tsx
│       ├── Lattice.tsx
│       ├── Monolith.tsx
│       ├── Neural.tsx
│       ├── Origin.tsx
│       └── Portal.tsx
│
├── db/
│   ├── index.ts                         # lazy pg pool + Drizzle client
│   └── schema.ts                        # blog table and shared types
├── i18n/
│   ├── en.ts                            # source dictionary + Dict type
│   ├── es.ts
│   └── vi.ts
└── lib/
    ├── blog.ts                          # seed posts + graceful DB synchronization
    ├── coremap.ts                       # pure mind-map geometry
    ├── forecast.ts                      # pure forecast/scenario geometry
    ├── github.ts                        # live community stats + fallback
    ├── gsap.ts                          # single GSAP plugin registration point
    ├── navigation.ts                    # route-aware contact links + hash validation
    ├── scroll.ts                        # Lenis handle + deep-link scroller
    ├── site.ts                          # company email and social/product URLs
    ├── use-reduced-motion.ts            # reactive prefers-reduced-motion store
    ├── use-world.ts                     # useSyncExternalStore world snapshot
    ├── world-mode.ts                    # GPU probe and renderer preference resolution
    └── world.ts                         # shared mutable scroll/camera state

.gitignore
AGENT_PROMPT.md
LICENSE
README.md
next.config.ts                         # preview origins + GitHub avatar remote pattern
eslint.config.mjs
package.json / package-lock.json
drizzle.config.json
postcss.config.mjs
skills-lock.json                       # pinned frontend-design + web-design-guidelines + next-dev-loop
tsconfig.json
```

## Routes and APIs

| Route | Purpose |
|---|---|
| `/` | Orbital home, six chapters, forecast terminal, telemetry, contact portal |
| `/about` | Mission, values, stack, anthem, community statistics |
| `/policy` | Employee policy and interactive applicant requirements explorer |
| `/products/tecnoindicator` | Forecast dashboard, launch video, interactive core-problem map |
| `/products` | Redirect to `/products/tecnoindicator` |
| `/blog` and `/blog/[slug]` | Seeded/PostgreSQL-backed editorial content |
| `/careers` | Culture, operating model, roles, application CTAs |
| `/api/blog` | List posts, newest first; seed fallback when DB is unavailable |
| `/api/blog/[slug]` | Single post or 404 |
| `/api/health` | Database health; `500` when PostgreSQL is unavailable |

The interface supports **English**, **Spanish**, and **Vietnamese** through `src/i18n/*.ts`. The selected language and theme are restored from `localStorage` after hydration.

## Skills and implementation plan

- [Orbital rebuild plan and four-agent to-do list](docs/plans/2026-12-30-orbital-website-rebuild.md)
- [Skill records and application notes](.github/skills/SKILL.md)
- [Pinned web-design guidelines](.github/skills/references/web-interface-guidelines.md)
- [Pinned frontend-design skill](.github/skills/references/frontend-design.md)

Research used for this pass included the [Three.js documentation](https://threejs.org/docs/), the [Skills directory](https://www.skills.sh/), [`frontend-design`](https://www.skills.sh/anthropics/skills/frontend-design), and [`web-design-guidelines`](https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines).

## Verification

The final checkout was checked with:

```bash
npm test                 # 114/114 tests passing
npm run typecheck        # clean
npm run lint             # clean
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

The production build compiled successfully and emitted the expected static pages plus dynamic blog and API routes. Production smoke checks returned `200` for the home, About, Policy, TecnoIndicator, Blog, article, and Careers routes; `404` for an unknown route; `307` for `/products`; and a valid eight-post seed payload from `/api/blog`. `/api/health` returned the expected `500` because this sandbox has no PostgreSQL instance.

The no-WebGL path is covered by fake-browser boot tests and by the server-rendered `DomWorld` markup. A real hardware-accelerated browser and a physical low-end device should still be used for final visual/performance acceptance before release.

**No local commit or remote push was made for this work.**

## License and credits

BSD 3-Clause License — see [LICENSE](LICENSE).

Maintainer: [LoBot LLC](https://github.com/LoBot-LLC)
