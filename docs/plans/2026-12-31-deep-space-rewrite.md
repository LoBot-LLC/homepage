# Deep-space rewrite — 2026-12-31

## Mission

Rebuild LoBot's presentation layer as one continuous, award-minded space journey: **travel from a living decision core, through volatile market fractures, into an explainable forecast lattice, a flagship product monolith, an AI reasoning constellation, and a contact portal.** The DOM remains the source of meaning; Three.js supplies place and depth.

Interaction contract: native scroll and Lenis own the journey. Pointer, touch, and keyboard own local inspection. No route, CTA, mind map, or fallback depends on WebGL being available.

## Research applied

- [Build Three.js Scroll Worlds](https://www.skills.sh/mengto/skills/build-threejs-scroll-worlds), fetched from skills.sh and cross-checked against `mengto/skills` at commit `e822e1e038c94172ed35ecf986c81249795bb7a8`.
- [Three.js documentation](https://threejs.org/docs/) for renderer, geometry, color, and disposal APIs.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) for scrubbed, reversible, native-scroll choreography.
- [Award-winning website typography reference](https://github.com/coroboros/research/blob/main/articles/award-winning-websites-2025-2030/award-winning-websites-2025-2030.md) and [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) / [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono).
- Performance guidance: keep semantic HTML above the canvas, lazy-load the renderer, cap DPR, pause off-screen work, and provide a composed fallback rather than an error state.

## World bible

| Decision | Value |
|---|---|
| World units | Arbitrary cinematic units; chapter spacing remains 26 units |
| Topology | One persistent connected journey, not six independent canvases |
| Dark palette | Ink `#050816`, ice `#eaf7f5`, cyan `#67e8f9`, violet `#c4b5fd`, ember `#fb7185` |
| Light palette | Mist `#f4faf9`, teal `#0f766e`, cyan `#0e7490`, ember `#be123c` |
| Display type | Space Grotesk Variable, 300–700, tight optical tracking |
| Body type | Geist Variable, readable at 16px+ |
| Instrument type | IBM Plex Mono, 400–700, for coordinates and data readouts |
| Editorial accent | Instrument Serif italic, used sparingly for a final headline word |
| Lens | 44° base FOV, damped Catmull–Rom camera path, clamped pointer parallax |
| Motion | Transform/opacity first; one orchestrated reveal per chapter; no scroll hijacking |
| Fallback | CSS perspective + SVG tethers + semantic DOM, with the same chapter composition |

### Chapter ledger

| Chapter | Existing anchor | Spatial beat | DOM beat |
|---|---|---|---|
| Origin | `#origin` | Living icosahedral decision core, orbital rings, celestial body | Hero, forecast instrument, CTAs |
| Fracture | `#problem` | Instanced market shards and ember light | Four volatile-business problems |
| Lattice | `#solution` | Geodesic lattice and calm signal nodes | Forecasting, explainability, access |
| Monolith | `#ecosystem` | Holographic forecast slab and commodity orbs | TecnoIndicator product story |
| Neural | `#ai-core` | Reasoning graph and travelling signals | AI pipeline and technology |
| Portal | `#contact` | Event-horizon rings and inward spiral | Contact/copy-email portal |

## Four-agent execution manifest

Four workstreams were planned for delegation, with at most two active concurrently and a concrete output and acceptance gate for each. **Execution note:** this session exposed no subagent-launch tool or agent CLI, so the main agent completed the work and **0 subagents were launched**. The delegation requirement remains unfulfilled; no workstream created a local commit.

### Agent 01 — Discovery, research, and world bible

- **Depends on:** repository access only.
- **Owns:** route/content audit, research notes, this world bible, preservation list.
- **Deliverable:** confirmed six chapter anchors, i18n dictionaries, existing core components, and the constraints above.
- **Acceptance:** every existing route and the `#contact` contract are accounted for; no core component is deleted.
- **Status:** complete in the main session.

### Agent 02 — Semantic UI and typography

- **Depends on:** Agent 01.
- **Owns:** `HomeContent.tsx`, shared UI/CSS presentation, self-hosted Space Grotesk / Geist / IBM Plex Mono / Instrument Serif, responsive layouts.
- **Deliverable:** deep-space editorial home and a consistent visual system across all existing routes.
- **Acceptance:** required reading-layer class hooks and all existing test IDs remain; mobile and reduced-motion layouts remain readable.
- **Status:** implementation complete in the main session; not delegated. Desktop, tablet, phone, and reduced-motion browser review passed.

### Agent 03 — Three.js, GSAP, and resilient rendering

- **Depends on:** Agent 01; may run concurrently with Agent 02 (maximum two active workstreams).
- **Owns:** `Scene.tsx`, world palette/zones, `DomWorld.tsx`, render lifecycle, and preservation of `CoreProblemMap.tsx` / `CoreProblemScene.tsx`.
- **Deliverable:** full WebGL, lightweight software-WebGL, and CSS-3D paths; pause off-screen/hidden/reduced-motion rendering; richer orbital and starfield detail.
- **Acceptance:** no WebGL context is required for content or navigation; the mind map retains orbit, hover, focus, reset, Escape, and lazy mounting behavior.
- **Status:** implementation complete in the main session; not delegated. WebGL, software-WebGL, CSS fallback, and both mind-map paths passed browser checks.

### Agent 04 — Verification, documentation, and skill handoff

- **Depends on:** Agents 02 and 03.
- **Owns:** regression tests, full test/typecheck/lint/build pass, README stack and project tree, `.github/skills/SKILL.md`, and `skills-lock.json`.
- **Deliverable:** reproducible verification evidence and an accurate future-agent handoff.
- **Acceptance:** all tests and static checks pass; production build succeeds; README names the new files and dependencies; no local commit is made.
- **Status:** complete in the main session; not delegated. README, skill handoff, tests, production build, route smoke tests, and Chromium QA are finished.

## Implementation file map

- `src/components/pages/HomeContent.tsx` — rebuilt home presentation while retaining chapter IDs and product/test hooks.
- `src/components/space/OrbitalScope.tsx` — decorative orbital forecast instrument; no copy ownership.
- `src/app/fonts.css`, `src/app/globals.css` — self-hosted type system and deep-space surface layer.
- `src/components/world/Scene.tsx`, `layout.ts`, `zones/Origin.tsx` — lifecycle and celestial detail.
- `src/components/world/DomWorld.tsx`, `src/lib/render-lifecycle.ts` — no-WebGL stars and testable render gating.
- `src/components/Providers.tsx`, `src/app/layout.tsx` — dark-first space default with existing theme override.
- `src/components/Navbar.tsx`, `src/lib/scroll.ts` — responsive CTA cascade, reduced-motion menu reveals, and instant reduced-motion anchor scrolling.
- `scripts/render-lifecycle.test.mjs`, `scripts/contact-nav.test.mjs`, `package.json` — repeatable lifecycle and navigation/accessibility coverage.
- `README.md`, `.github/skills/SKILL.md`, `skills-lock.json` — final documentation and reusable skill record.

## Verification record — 2026-12-31

- [x] `npm test` — **112/112 passed**, including the new render-lifecycle suite and the responsive/reduced-motion navigation guards.
- [x] `npm run typecheck` — strict TypeScript and Next route types passed.
- [x] `npm run lint` — ESLint passed across source, scripts, and configuration.
- [x] `npm run build` — production compilation and eight static pages passed.
- [x] Production route smoke tests — all expected page/API statuses verified. `/products` returned 307, unknown routes returned the immersive 404, `/api/blog` served seed posts, and `/api/health` returned 500 only because no PostgreSQL instance is attached.
- [x] Real Chromium journey — desktop WebGL `lite`, all six anchors, reverse scrolling, cross-route Contact, static mode, reduced motion, mobile-menu Contact, and both WebGL/static mind maps passed without unexpected browser errors.
- [x] Responsive visual review — 1440px, 1280px, 1024px, 834px, and 390px Chromium viewports; no horizontal overflow. Desktop, tablet, phone, static, reduced-motion, and mind-map screenshots were inspected.
- [x] README updated with the current dependencies and a generated 135-file project manifest after implementation and checks.
- [x] Changes left uncommitted, as requested.

### Remaining handoff items

- Physical-device/browser review is still recommended; the completed responsive review used Chromium viewports and emulated touch/reduced-motion settings.
- The requested four-subagent delegation could not be performed because this session provides no subagent launcher or CLI. If a launcher becomes available, the four workstreams above are the handoff manifest; do not represent the main-session implementation as delegated work.
