# Deep-space rewrite — 2026-12-31

## Mission

Rebuild LoBot's presentation layer as one continuous, award-minded space journey: **travel from a living decision core, through volatile market fractures, into an explainable forecast lattice, a flagship product monolith, an AI reasoning constellation, and a contact portal.** The DOM remains the source of meaning; Three.js supplies place and depth.

Interaction contract: native scroll and Lenis own the journey. Pointer, touch, and keyboard own local inspection. No route, CTA, mind map, or fallback depends on WebGL being available.

## Research applied

- [Build Three.js Scroll Worlds](https://www.skills.sh/mengto/skills/build-threejs-scroll-worlds), fetched from skills.sh and cross-checked against `mengto/skills` at commit `e822e1e038c94172ed35ecf986c81249795bb7a8`.
- [Three.js documentation](https://threejs.org/docs/) for renderer, geometry, color, and disposal APIs.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) for scrubbed, reversible, native-scroll choreography.
- [Award-winning website typography reference](https://github.com/coroboros/research/blob/main/articles/award-winning-websites-2025-2030/award-winning-websites-2025-2030.md), [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), and [Geist Mono](https://fonts.google.com/specimen/Geist+Mono). The required pairing is Bricolage Grotesque Variable (200–800 + optical size), Geist Variable (100–900), Geist Mono Variable (100–900), and Instrument Serif (400 roman + italic).
- Performance guidance: keep semantic HTML above the canvas, lazy-load the renderer, cap DPR, pause off-screen work, and provide a composed fallback rather than an error state.

## World bible

| Decision | Value |
|---|---|
| World units | Arbitrary cinematic units; chapter spacing remains 26 units |
| Topology | One persistent connected journey, not six independent canvases |
| Dark palette | Ink `#050816`, ice `#eaf7f5`, cyan `#67e8f9`, violet `#c4b5fd`, ember `#fb7185` |
| Light palette | Mist `#f4faf9`, teal `#0f766e`, cyan `#0e7490`, ember `#be123c` |
| Display type | Bricolage Grotesque Variable, 200–800 + optical size, tight optical tracking |
| Body type | Geist Variable, 100–900, readable at 16px+ |
| Instrument type | Geist Mono Variable, 100–900, for coordinates and data readouts |
| Editorial accent | Instrument Serif italic, used sparingly for a final headline word |
| Lens | 44° base FOV, damped Catmull–Rom camera path, clamped pointer parallax |
| Motion | Transform/opacity first; one orchestrated reveal per chapter; no scroll hijacking |
| Fallback | CSS perspective + SVG tethers + semantic DOM, with the same chapter composition |

### Chapter ledger

| Chapter | Existing anchor | Spatial beat | DOM beat |
|---|---|---|---|
| Origin | `#origin` | Living icosahedral decision core, orbital rings, satellite nodes | Hero, forecast instrument, CTAs |
| Fracture | `#problem` | Instanced market shards and ember light | Four volatile-business problems |
| Lattice | `#solution` | Geodesic lattice and calm signal nodes | Forecasting, explainability, access |
| Monolith | `#ecosystem` | Holographic forecast slab and commodity orbs | TecnoIndicator product story |
| Neural | `#ai-core` | Reasoning graph and travelling signals | AI pipeline and technology |
| Portal | `#contact` | Event-horizon rings and inward spiral | Contact/copy-email portal |

## Four-workstream handoff / to-do list

**Historical delegation status:** this session exposes no subagent-launch tool or agent CLI, so **0 subagents were launched**. The following is the original cleanup handoff manifest; the cleanup was pushed as `82c7cac`. The earlier direct-manipulation checkpoint is recorded in [`2026-12-31-live-mission-console.md`](./2026-12-31-live-mission-console.md). The current persistent-universe rewrite and its **0 launched** delegation status are recorded in [`2026-12-31-interactive-universe.md`](./2026-12-31-interactive-universe.md); its changes remain uncommitted.

| # | Workstream | Depends on | Deliverable and acceptance gate | Status |
|---|---|---|---|---|
| 01 | Discovery, research, and world bible | Repository access and fetched skills | Confirm all routes, six chapter anchors, locale dictionaries, core components, and the required font table. | Complete in the main session. |
| 02 | Semantic UI and required typography | 01 | Retain the deep-space editorial UI while self-hosting Bricolage Grotesque Variable, Geist Variable, Geist Mono Variable, and Instrument Serif; preserve test IDs and responsive/reduced-motion readability. | Complete in the main session; previous correction is in `f42c392`. |
| 03 | Three.js, GSAP, fallbacks, and mind maps | 01; may run with 02 | Preserve the persistent world, company-specific zones, CSS fallback, and `CoreProblemMap` / `CoreProblemScene` interactions without requiring WebGL; remove the stray Origin celestial companion without removing intentional geometry. | Cleanup and regression guard applied in the main session. |
| 04 | Verification, documentation, and skill handoff | 02 and 03 | Run the complete test/typecheck/lint/build suite, update README and the project manifest, and record the skill handoff without committing locally. | Complete in the main session; final Chromium QA passed. |

## Implementation file map

- `src/components/pages/HomeContent.tsx` — rebuilt home presentation while retaining chapter IDs and product/test hooks.
- `src/components/space/OrbitalScope.tsx` — decorative orbital forecast instrument; no copy ownership.
- `src/app/fonts.css`, `src/app/globals.css` — self-hosted type system and deep-space surface layer.
- `src/components/world/Scene.tsx`, `layout.ts`, `zones/Origin.tsx` — lifecycle and the cleaned core/ring/satellite composition without the stray celestial companion.
- `src/components/world/DomWorld.tsx`, `src/lib/render-lifecycle.ts` — no-WebGL stars and testable render gating.
- `src/components/Providers.tsx`, `src/app/layout.tsx` — dark-first space default with existing theme override.
- `src/components/Navbar.tsx`, `src/lib/scroll.ts` — responsive CTA cascade, reduced-motion menu reveals, and instant reduced-motion anchor scrolling.
- `scripts/render-lifecycle.test.mjs`, `scripts/contact-nav.test.mjs`, `scripts/experience.test.mjs`, `package.json` — repeatable lifecycle, navigation, typography, and space/mind-map coverage.
- `README.md`, `.github/skills/SKILL.md`, `skills-lock.json` — final documentation and reusable skill record.

## Verification record — 2026-12-31

- [x] `npm test` — **117/117 passed**, including the render-lifecycle, responsive/reduced-motion navigation, required-typography, origin artifact-cleanup, and space/mind-map preservation suites.
- [x] `npm run typecheck` — strict TypeScript and Next route types passed.
- [x] `npm run lint` — ESLint passed across source, scripts, and configuration.
- [x] `npm run build` — production compilation and eight static pages passed.
- [x] Production route smoke tests — all expected page/API statuses verified. `/products` returned 307, unknown routes returned the immersive 404, `/api/blog` served seed posts, and `/api/health` returned 500 only because no PostgreSQL instance is attached.
- [x] Real Chromium journey — desktop WebGL `lite`, all six anchors, reverse scrolling, cross-route Contact, static mode, reduced motion, mobile-menu Contact, and both WebGL/static mind maps passed without unexpected browser errors.
- [x] Chromium typography smoke test — computed styles and `document.fonts` confirmed Bricolage Grotesque Variable, Geist Variable, and Geist Mono Variable loaded on desktop and mobile; the corrected fonts did not introduce overflow or fallback regressions.
- [x] Post-fix visual and interaction QA — the extra Origin celestial companion was removed from the rendered scene; the intentional orbital instrument, core rings, satellite nodes, desktop WebGL world, mobile static world, reduced-motion fallback, chapter anchors, and both mind-map modes passed without unexpected browser errors or horizontal overflow.
- [x] Responsive visual review — 1440px, 1280px, 1024px, 834px, and 390px Chromium viewports; no horizontal overflow. Desktop, tablet, phone, static, reduced-motion, and mind-map screenshots were inspected.
- [x] README updated with the current dependencies and a generated 136-file project manifest after implementation and checks.
- [x] Follow-up changes left uncommitted, as requested.

### Remaining handoff items

- Physical-device/browser review is still recommended; the completed responsive review used Chromium viewports and emulated touch/reduced-motion settings.
- The requested four-subagent delegation could not be performed because this session provides no subagent launcher or CLI. If a launcher becomes available, the four workstreams above are the handoff manifest; do not represent the main-session implementation as delegated work.
