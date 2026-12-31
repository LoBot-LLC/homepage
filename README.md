# LoBot LLC — Deep-space homepage

The official website for **LoBot LLC**, an AI-native startup building business and logistics solutions that help organizations make future-ready strategic decisions.

The site is a continuous, scroll-driven space journey built with **Next.js, React Three Fiber, Three.js, GSAP ScrollTrigger, and Lenis**. Company content remains in semantic HTML and the existing English, Spanish, and Vietnamese dictionaries; the 3D layer supplies depth rather than replacing readable content. A bounded **live mission console** adds direct 3D object manipulation with an equivalent interactive CSS-3D fallback.

## The immersive experience

One fixed world stage lives behind the application. The home page travels through six authored chapters, while secondary routes park the same world at a relevant zone instead of remounting a new canvas.

| Chapter | Anchor | Spatial idea | Company subject |
|---|---|---|---|
| 00 · Origin | `#origin` | Living icosahedral data-core, orbital rings, satellite nodes | AI-native decision making |
| 01 · Fracture | `#problem` | Instanced market shards and ember light | Price volatility and fragmented data |
| 02 · Lattice | `#solution` | Geodesic lattice and calm signal nodes | Explainable, accessible forecasting |
| 03 · Monolith | `#ecosystem` | Holographic forecast slab and commodity orbs | TecnoIndicator |
| 04 · Neural | `#ai-core` | Reasoning graph with travelling signals | AI evidence gathering and recommendations |
| 05 · Portal | `#contact` | Event-horizon rings and inward spiral | Contact and next steps |

### Live mission console

The additional `#mission-console` section is a company-specific inspection surface, not a scroll trap. Its five stable objects are the decision core (`origin`), Brent oil (`oil`), electricity (`power`), water (`water`), and the AI core (`ai`). Each object has a semantic HTML button, translated description, selection state, fine-rotation controls, and a simulated telemetry readout.

| Interaction | WebGL | CSS-3D / no WebGL |
|---|---|---|
| Select | Explicit `THREE.Raycaster` picking against named roots and transparent hit targets | Real CSS-3D object buttons |
| Rotate / orbit | Native pointer capture, click-versus-drag threshold, cancellation recovery, and frame-throttled hover picking | Pointer capture plus CSS transforms and the same shared mission model |
| Scan / reset | GSAP scan pulse, status live region, and deterministic simulated reading | CSS scan feedback with the same controls and state |
| Keyboard / touch | Viewport arrows, `S`, `R`, Escape, object-button arrows, and HTML controls | The same HTML controls and keyboard behavior |

The console is lazy-mounted near the viewport and pauses off screen. The original six chapter anchors, forecast terminal, orbital instrument, and both core-problem mind-map implementations remain intact.

The home presentation includes an orbital forecast instrument (`src/components/space/OrbitalScope.tsx`), a forecast terminal, mission-style surfaces, editorial display type, and the existing technology marquee. The Origin scene keeps only the data core, orbital rings, and satellite nodes; the extra celestial companion that could read as a stray quarter-circle was removed. The intentional orbital forecast instrument remains. The original chapter IDs, contact anchor, product test hooks, and core components remain intact.

### Rendering modes

`src/lib/world-mode.ts` probes the browser before importing the WebGL renderer. This is important on browsers with hardware acceleration disabled, where a WebGL context can be refused altogether.

| Probe result | Mode | Experience |
|---|---|---|
| Hardware WebGL2 | `webgl` | Full six-zone scene, capped DPR, bloom and vignette |
| Software WebGL2 (SwiftShader, llvmpipe, WARP) | `lite` | Same world with fewer particles, lower DPR, no post-processing |
| No usable WebGL2 | `dom` | CSS perspective world, interactive CSS-3D mission objects, SVG tethers, semantic DOM, and CSS stars |

Visitors can choose **Auto / Full / Static** in the footer or use `?world=full`, `?world=static`, or `?world=auto`. A renderer error or an unrecovered lost context falls back to the CSS world instead of taking down the page.

The CSS fallback in `src/components/world/DomWorld.tsx` is not a blank poster: it retains the perspective rig, rings, nodes, cage, grid, star field, and comet. The interactive core-problem mind map has its own lazy Three.js scene and a standalone CSS/SVG fallback. Its orbit, hover, focus, reset, Escape, and keyboard behavior are preserved.

### Motion, performance, and accessibility

- Native scroll remains the source of truth; Lenis and GSAP do not hijack the wheel.
- `src/lib/render-lifecycle.ts` defines the render policy as a pure function. Continuous rendering runs only while the canvas is in view, the tab is visible, and reduced motion is not requested.
- Off-screen, hidden-tab, and reduced-motion states use React Three Fiber's demand mode. `SmoothScroll` tears down Lenis when the OS motion preference changes.
- `CameraRig` snaps to composed chapter positions for reduced-motion visitors. Ambient CSS animations are disabled without removing the composition or content.
- The reading layer, text halos, high-contrast surfaces, visible focus states, semantic headings, real links/buttons, and reachable footer remain in place.
- Fonts are self-hosted through Fontsource; there is no runtime third-party font CDN dependency.

## Typography and art direction

The typography was researched against award-gallery patterns and open font specimens rather than choosing a generic tech font at random.

| Role | Family | Use |
|---|---|---|
| Display | **Bricolage Grotesque Variable** (`@fontsource-variable/bricolage-grotesque`) — weight 200–800 + optical size | `.display-xl`, `.display-lg`, `.display-md`, and `.font-display` |
| Text / UI | **Geist Variable** (`@fontsource-variable/geist`) — weight 100–900 | Body copy, navigation, cards, and forms |
| Labels + figures | **Geist Mono Variable** (`@fontsource-variable/geist-mono`) — weight 100–900 | Eyebrows, HUD numerals, chart axes, and chips |
| Accent | **Instrument Serif** (`@fontsource/instrument-serif`) — 400 roman + italic | One italic word in page headlines |

Research references: [skills.sh — Build Three.js Scroll Worlds](https://www.skills.sh/mengto/skills/build-threejs-scroll-worlds), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [Three.js documentation](https://threejs.org/docs/), [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), and [Geist Mono](https://fonts.google.com/specimen/Geist+Mono).

The dark-first space palette uses ink `#050816`, cyan `#67e8f9`, violet `#c4b5fd`, and ember `#fb7185`. Light mode remains available through the existing theme control; the reading-layer contrast guards cover both themes.

## Tech stack

| Layer | Technology | Version / source |
|---|---|---|
| Framework | Next.js App Router, Turbopack, Route Handlers | `16.4.5` |
| UI | React / React DOM | `19.2.6` |
| Language | TypeScript | `^5.9.3` |
| Styling | Tailwind CSS, `@tailwindcss/postcss`, PostCSS, custom CSS layers | `4.1.17` / `8.5.8` |
| Display font | `@fontsource-variable/bricolage-grotesque` | `^5.3.2` |
| Text font | `@fontsource-variable/geist` | `^5.3.1` |
| Mono font | `@fontsource-variable/geist-mono` | `^5.3.1` |
| Accent font | `@fontsource/instrument-serif` | `^5.3.1` |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` | `^0.187.0` / `^9.8.2` / `^10.7.9` |
| Direct interaction | Explicit Three.js raycasting, pointer capture, CSS-3D transforms, and shared keyboard/HTML controls | `src/lib/mission.ts` and `src/components/mission/` |
| Post-processing | `@react-three/postprocessing`, `postprocessing` | `^3.2.2` / `^6.39.6` |
| Motion | `gsap`, `@gsap/react` (ScrollTrigger and `useGSAP`) | `^3.15.1` / `^2.1.2` |
| Smooth scroll | `lenis` | `^1.3.32` |
| Database | PostgreSQL (`pg`) + Drizzle ORM / Drizzle Kit | `8.20.0` / `0.45.2` / `0.31.10` |
| Environment | `dotenv` | `17.3.1` |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` | `^2.0.1` / `^2.1.0` |
| Quality | ESLint + `eslint-config-next` | `^9.39.5` / `16.2.6` |
| Tests | Node.js built-in test runner with TypeScript stripping | Node 22+ |
| Package manager | npm with `package-lock.json` | — |

The About page also lists the wider LoBot ecosystem, including Supabase, Upstash Redis, Chart.js, Kilo Gateway, TinyFish, GDELT, Playwright, Cloudflare, and related tools.

## Project structure

The following manifest is generated from `git ls-files -co --exclude-standard` on **2026-12-31**. It contains **142 files**, including tracked files and any untracked implementation files, while excluding `.git`, `node_modules`, `.next`, and other ignored/generated output.

### Key directories

- `src/app/` — routes, API handlers, global CSS, fonts, and root layout.
- `src/components/world/` — persistent WebGL world, camera, shaders, zones, and CSS fallback.
- `src/components/space/` — the lightweight orbital hero instrument.
- `src/components/mission/` — the live mission console, explicit raycast scene, and interactive CSS-3D fallback.
- `src/components/product/` and `src/components/policy/` — the two interactive mind-map experiences.
- `src/components/fx/` — GSAP motion, Lenis scrolling, cursor, preloader, rail, and world controls.
- `src/lib/` — world state, capability probing, render lifecycle, navigation, forecast geometry, shared mission interaction math, and content helpers.
- `scripts/` — dependency-free regression and geometry suites.
- `docs/plans/` — implementation plans, the deep-space world bible/handoff, and the live mission-console workstream plan.
- `.github/skills/` — reusable skill notes and the fetched skill record.

### Complete file manifest

```text
.github/
  ISSUE_TEMPLATE/
    bug_report.md
    feature_request.md
  skills/
    SKILL.md
  workflows/
    nextjs.yml
    nodejs.yml
audio/
  official company anthem.mp3
docs/
  plans/
    2026-12-28-community-stat-logos.md
    2026-12-31-deep-space-rewrite.md
    2026-12-31-live-mission-console.md
images/
  lobotfullbanner.png
  loboticon.png
  lobotlogoonly.svg
  lobotmainbanner.png
public/
  audio/
    official company anthem.mp3
  images/
    badge/
      lobotmostactiveproject.png
    blog/
      HKIA air cargo data platform.jpg
      adobe scandal.png
      cargo warning.jpg
      cathay cargo terminal.jpg
      digital censorship.png
      hong kong air cargo handling.png
      hong kong international airport.jpg
      lobot 2026 recap.png
      lobot first milestone.png
      lobot privacy & security.png
      lobot tecnoindicator energy forecast.png
      lobot tecnoindicator release v1.0.png
      lobot tecnoindicator restored.png
      logistics.png
      oil price rise.png
      oil rigs.png
      operation epic fury.png
      predatory pricing.png
      privacy respecting system.png
      tecnoindicator promotion.png
      transparent pricing.png
      vendor lock in.png
  video/
    blog/
      lobot 2026 recap.mp4
      official tecnoindicator launch.mp4
  llms.txt
  robots.txt
  sitemap.xml
scripts/
  contact-nav.test.mjs
  coremap.test.mjs
  experience.test.mjs
  forecast.test.mjs
  i18n-policy.test.mjs
  mission.test.mjs
  readability.test.mjs
  render-lifecycle.test.mjs
  ui-regressions.test.mjs
  world-boot.test.mjs
  world-mode.test.mjs
src/
  app/
    about/
      page.tsx
    api/
      blog/
        [slug]/
          route.ts
        route.ts
      health/
        route.ts
    blog/
      [slug]/
        page.tsx
      page.tsx
    careers/
      page.tsx
    policy/
      page.tsx
    products/
      tecnoindicator/
        page.tsx
      page.tsx
    fonts.css
    globals.css
    layout.tsx
    not-found.tsx
    page.tsx
  components/
    fx/
      Cursor.tsx
      Preloader.tsx
      ScrollRail.tsx
      SmoothScroll.tsx
      WorldToggle.tsx
      motion.tsx
    mission/
      MissionConsole.tsx
      MissionCssStage.tsx
      MissionScene.tsx
    pages/
      AboutContent.tsx
      BlogContent.tsx
      CareersContent.tsx
      HomeContent.tsx
      PolicyContent.tsx
      ProductContent.tsx
    policy/
      ApplicantsExplorer.tsx
      RoleMindMap.tsx
    product/
      CoreProblemMap.tsx
      CoreProblemScene.tsx
    space/
      OrbitalScope.tsx
    ui/
      AudioPlayer.tsx
    world/
      zones/
        Fracture.tsx
        Lattice.tsx
        Monolith.tsx
        Neural.tsx
        Origin.tsx
        Portal.tsx
      CameraRig.tsx
      DomWorld.tsx
      Dust.tsx
      ReadingLayer.tsx
      Scene.tsx
      WorldCanvas.tsx
      WorldErrorBoundary.tsx
      layout.ts
      shaders.ts
      theme.ts
    CopyEmail.tsx
    Footer.tsx
    Glyphs.tsx
    Icons.tsx
    Navbar.tsx
    Providers.tsx
    ui.tsx
  db/
    index.ts
    schema.ts
  i18n/
    en.ts
    es.ts
    vi.ts
  lib/
    blog.ts
    coremap.ts
    forecast.ts
    github.ts
    gsap.ts
    mission.ts
    navigation.ts
    render-lifecycle.ts
    scroll.ts
    site.ts
    use-world.ts
    world-mode.ts
    world.ts
.gitignore
AGENT_PROMPT.md
LICENSE
README.md
drizzle.config.json
eslint.config.mjs
next.config.ts
package-lock.json
package.json
postcss.config.mjs
skills-lock.json
tsconfig.json
```


## Routes and APIs

| Route | Purpose |
|---|---|
| `/` | Deep-space home, `#mission-console`, and `#contact` portal |
| `/about` | Mission, values, anthem, technology, milestones, and live community stats |
| `/products/tecnoindicator` | Forecast dashboard, launch video, comparison, and core-problem mind map |
| `/products` | Redirect to the flagship product |
| `/blog` and `/blog/[slug]` | Seed/database-backed articles with images, video, citations, and CTAs |
| `/careers` | Culture, operating model, role explorer, and application instructions |
| `/policy` | Employee policy and applicant requirements map |
| `/api/blog` | Blog collection API |
| `/api/blog/[slug]` | Blog item API |
| `/api/health` | Database/health check |

## Local development

```bash
npm ci
npm run dev
```

The development server binds to `0.0.0.0` when started with:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3000
```

For production verification:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

Set `DATABASE_URL` for persisted blog posts and the health endpoint. Seed posts remain available when the database is unreachable; the health endpoint intentionally reports the database failure. CI can use the documented placeholder database URL because build-time page generation does not require a live connection.

Useful renderer checks:

```bash
# CSS-3D fallback, with no WebGL canvas
http://localhost:3000/?world=static

# Force the full renderer where the browser supports it
http://localhost:3000/?world=full
```

## Verification

Final verification on **2026-12-31** succeeded:

- `npm test` — **124/124 tests passed**, covering world-mode resolution, GPU-off boot behavior, render lifecycle, i18n policy, forecast geometry, UI regressions, readability/contrast, mind-map geometry, contact navigation, responsive/reduced-motion guards, media regressions, required typography, origin artifact cleanup, space/mind-map preservation contracts, and the mission console’s stable IDs, NDC/drag math, locale parity, and WebGL/CSS interaction contracts.
- `npm run typecheck` — Next route types and strict TypeScript passed.
- `npm run lint` — ESLint passed across the repository.
- `npm run build` — optimized production compilation and all eight static pages generated successfully.
- Production route smoke tests: `/`, `/about`, `/blog`, `/careers`, `/policy`, `/products/tecnoindicator`, `/blog/lobot-2026-recap`, `/?world=static`, and `/api/blog` returned `200`; `/products` returned its expected `307`; an unknown route returned the immersive `404`. `/api/health` returned `500` because this sandbox has no PostgreSQL instance, while `/api/blog` correctly served seed content.
- Real Chromium QA at 1440px, 1280px, 1024px, 834px, and 390px: the WebGL world rendered in software `lite` mode, all six chapter anchors worked in forward and reverse order, cross-route and mobile-menu Contact actions reached `#contact`, and no unexpected browser errors or horizontal overflow were found.
- The corrected typography was verified in the browser: computed styles and `document.fonts` confirmed Bricolage Grotesque Variable, Geist Variable, and Geist Mono Variable loaded on desktop and mobile; the WebGL world and static fallback both rendered successfully.
- Fallback and interaction QA: forced-static mode mounted no canvas and retained the composed CSS world; reduced-motion mode kept the mobile menu readable and scrolled instantly; both the real WebGL mind map and its static CSS/SVG fallback rendered four semantic cards and supported focus and Escape/reset behavior.
- Live mission-console QA: Chromium raycast picking selected the oil object; pointer dragging changed rotation and released cleanly; background dragging changed orbit; keyboard rotation, `S` scan, `R` reset, HTML selection, and scan completion passed. The acceleration-disabled run resolved to `dom`, mounted five interactive CSS objects and no mission canvas, and retained selection without page errors.
- Responsive mission QA: static CSS dragging, object-key rotation, touch selection, fine rotation, reduced-motion animation suppression, and a 390px viewport with `scrollWidth === innerWidth` passed. The existing WebGL mind map also passed live focus/reset.
- Final post-fix Chromium pass: the extra Origin celestial companion was absent from the rendered scene, the intentional orbital instrument remained, and desktop WebGL, 390px static, reduced-motion static, forward/reverse anchors, WebGL mind-map focus/Escape, and static SVG tethers all passed without horizontal overflow or unexpected browser errors.

Local self-hosted production runs may log 404s for Vercel Analytics and Speed Insights because their `/_vercel/*` scripts are supplied by Vercel rather than the Next.js server. They are excluded from the application-error count above.

The original acceptance matrix is in `docs/plans/2026-12-31-deep-space-rewrite.md`; the current direct-manipulation workstream, delegation status, and final QA record are in `docs/plans/2026-12-31-live-mission-console.md`.

## Internationalization and content

- `src/i18n/en.ts` is the source dictionary type; `es.ts` and `vi.ts` provide the other locales.
- The language and theme preferences are stored in `localStorage` and restored after hydration.
- Blog seed content and database content share the same rendering path.
- The company email, social links, product URLs, and GitHub organization live in `src/lib/site.ts`.

## Planning and reusable skills

- `docs/plans/2026-12-31-deep-space-rewrite.md` contains the original world bible, chapter ledger, and cleanup handoff.
- `docs/plans/2026-12-31-live-mission-console.md` contains the current four-workstream interaction plan, dependencies, acceptance gates, and honest zero-subagent-launch status.
- `.github/skills/SKILL.md` records the skills used for this rewrite, including the fetched `build-threejs-scroll-worlds` and `threejs-interaction` skills.
- `skills-lock.json` pins the skill repository commit and the fetched SKILL.md hash.
- Earlier plans for the TecnoIndicator launch video/recap and community stat logos remain in `docs/plans/`.

## License and credits

LoBot LLC brand assets and company content remain under the repository's BSD 3-Clause license. Fontsource packages are distributed under their respective font licenses; Three.js, GSAP, React, Next.js, and the other dependencies retain their upstream licenses.
