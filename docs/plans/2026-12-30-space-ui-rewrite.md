# LoBot space UI rewrite — 2026-12-30

## Brief

Replace the previous component-only orbital enhancement with a ground-up, whole-interface redesign. The shared shell, navigation, motion system, and every route (`/`, `/about`, `/policy`, `/products`, `/products/tecnoindicator`, `/blog`, `/blog/[slug]`, `/careers`, and the not-found page) use one coherent space-themed design language. Three.js and GSAP provide the visual experience; semantic HTML and a CSS-space composition keep the complete site usable when WebGL or hardware acceleration is unavailable.

The design direction is **LoBot Mission / Deep Orbit**: an ink-black navigation deck, electric cyan and warm ion accents, large editorial typography, orbital diagrams, signal traces, and product-specific telemetry. It is grounded in LoBot's AI, logistics, productivity, open-source, and TecnoIndicator subjects rather than a generic SaaS template.

## Research and skill foundation

Fetched before implementation:

- `threejs-web`: https://www.skills.sh/cesartevisual/threejs-skills/threejs-web
- `threejs-accessibility`: https://www.skills.sh/cesartevisual/threejs-skills/threejs-accessibility
- `gsap-core`: https://www.skills.sh/greensock/gsap-skills/gsap-core

The skills are recorded in `.github/skills/SKILL.md`. Apply installed-version API checks, semantic controls and HTML equivalents, visible focus, live reduced-motion handling, stable fallback states, and GSAP `matchMedia` cleanup.

## Four-agent work breakdown

These are the four tasks for the requested subagent delegation. No more than two may run concurrently and no more than four may be launched in total. The current Arena session does not expose a subagent/spawn tool; until that capability is available these remain work packages, not claims of completed delegation. Each agent must report changed files and verification before dependent work starts.

### Agent 1 — Shared space shell and design system

- Owner files: `src/app/layout.tsx`, `src/app/globals.css`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/ui.tsx`, `src/components/SkipLink.tsx`, `src/i18n/{en,es,vi}.ts` only if new UI labels are needed.
- Replace the shared header/footer, page primitives, reading surfaces, responsive navigation, language/theme controls, and focus/skip behavior with the new visual system.
- Preserve route links, localized content, `data-testid` contact/navigation hooks, and keyboard operation.
- Acceptance: shared shell typechecks/lints; all routes have one consistent shell; skip link and mobile menu work without motion.

### Agent 2 — Three.js/GSAP scene and route compositions

- Owner files: `src/components/space/SpaceScene.tsx`, `src/components/space/SpaceMotion.tsx`, `src/components/pages/*.tsx`, `src/components/space/OrbitalTelemetry.tsx`, `src/lib/gsap.ts` as needed.
- Build one adaptive Three.js space scene with GSAP tweens/staggers and `gsap.matchMedia`; implement new Home, About, Policy, Product, Careers, Blog list/article, and 404 compositions using existing translated data and APIs.
- Keep the forecast chart, launch videos, audio player, applicant explorer, role application links, blog citations, and community stats functional.
- Acceptance: every route has a distinct new layout, all existing content remains reachable, and no scene is required for navigation or reading.

### Agent 3 — No-acceleration fallback and motion safeguards

- Owner files: `src/components/space/SpaceScene.tsx`, `src/components/space/CSSSpaceScene.tsx`, `src/components/fx/SmoothScroll.tsx` (or replacement), `src/lib/use-reduced-motion.ts`, `src/app/globals.css`, and new regression tests.
- Probe WebGL safely; retain a complete server-rendered CSS-space scene with planet/rings/stars and semantic telemetry when context creation fails, software rendering is detected, or the context is lost.
- React to live reduced-motion changes; stop nonessential animation and scrolling, preserve stable content, and clean up Three.js/GSAP resources.
- Acceptance: WebGL-refused and reduced-motion fixtures retain all content and controls; no blank canvas or removed functionality; new tests pass.

### Agent 4 — Tests, documentation, and verification

- Owner files: `README.md`, `.github/skills/SKILL.md`, `skills-lock.json` if changed, `docs/plans/2026-12-30-space-ui-rewrite.md`, `scripts/*.test.mjs`, and all changed source files.
- Replace obsolete orbital-specific source assertions with tests for the new scene/fallback and route contracts. Refresh the README with the actual installed stack and complete non-generated project inventory.
- Run the full test suite, typecheck, lint, production build, route/API smoke checks, and browser visual checks if a browser is available. Leave all changes uncommitted.
- Acceptance: accurate documentation and skill record; every available check passes; browser limitations are reported explicitly.

## Verification checklist

- [x] Web research and fetched skill record completed
- [ ] Four-agent delegation (blocked: no subagent tool exposed)
- [x] Whole shared UI and every page rewritten
- [x] Three.js + GSAP scene and no-acceleration CSS fallback implemented
- [x] Existing language, theme, contact, forecast, media, policy, careers, and blog interactions preserved
- [x] Full tests (36/36), typecheck, lint, production build, and route/API smoke checks
- [x] README and skill documentation refreshed
- [ ] Real-browser visual verification (no browser binary available in the sandbox)
- [x] No local commit or remote push
