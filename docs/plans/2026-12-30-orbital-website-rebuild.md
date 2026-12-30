# LoBot orbital website rebuild — 2026-12-30

## Brief and design direction

Rebuild the shared website experience around LoBot's actual subjects: AI-native decision intelligence, open-source logistics software, and TecnoIndicator's ten-year oil/electricity/water forecasts. The visual direction is **LoBot Orbital Operations**: a deep-space navigation console with an asymmetric hero, a living orbital core, commodity signal instruments, and route-aware chapters. It is not a generic dashboard or a collection of identical SaaS cards.

The implementation must remain useful when WebGL or hardware acceleration is unavailable. Semantic HTML, the CSS-3D world, readable surfaces, and all navigation remain present without a canvas.

## Four-agent work breakdown

These are the four tasks to delegate, in order. At most two agents may work concurrently; each agent must report its changed files and verification results before the next dependent task starts.

### Agent 1 — Foundation, tokens, and semantic shell

- **Owner files:** `src/app/layout.tsx`, `src/app/globals.css`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/fx/WorldToggle.tsx`, `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`.
- **Tasks:**
  1. Preserve the existing routes and dictionaries while establishing the orbital palette, type scale, reading surfaces, and responsive layout tokens.
  2. Add a skip link to the main content and a visible main-content target.
  3. Audit interactive controls for accessible names, keyboard/focus behavior, and reduced-motion handling.
  4. Keep the existing language and theme controls working in all three locales.
- **Acceptance criteria:** `npm run typecheck`, `npm run lint`, and the relevant source-level regression tests pass; the skip link is the first focusable element; no route loses its existing navigation.
- **Depends on:** none.

### Agent 2 — Three.js journey and company-specific scenes

- **Owner files:** `src/components/world/**`, `src/lib/world.ts`, `src/lib/world-mode.ts`, `src/components/pages/HomeContent.tsx`, `src/components/ui.tsx`.
- **Tasks:**
  1. Rebuild/refresh the orbital mission-control hero and its forecast/signal instruments using the existing translated company content.
  2. Preserve the six Three.js zones: Origin, Fracture, Lattice, Monolith, Neural, and Portal.
  3. Keep GSAP ScrollTrigger/Lenis camera choreography lazy-loaded and paused or static when reduced motion is requested.
  4. Ensure the WebGL error boundary and capability probe never prevent the page from rendering.
- **Acceptance criteria:** the home page contains the hero, product, forecasting, AI, and contact compositions; `npm test` world/mode/boot tests pass; no canvas is required for content or navigation.
- **Depends on:** Agent 1's shell and tokens.

### Agent 3 — No-acceleration and reduced-motion fallback

- **Owner files:** `src/components/world/DomWorld.tsx`, `src/components/world/WorldCanvas.tsx`, `src/components/fx/SmoothScroll.tsx`, `src/components/fx/motion.tsx`, `src/app/globals.css`, `scripts/world-boot.test.mjs`, `scripts/ui-regressions.test.mjs`.
- **Tasks:**
  1. Make the CSS-3D world a complete first-paint and no-WebGL fallback, not a blank canvas or a hidden page.
  2. Respond to live `prefers-reduced-motion` changes, including pointer parallax and GSAP scroll effects.
  3. Stop infinite decorative CSS animation when reduced motion is requested and preserve a readable static composition.
  4. Add regression coverage for the no-context path and live motion changes.
- **Acceptance criteria:** with every WebGL context refused, the server HTML and hydrated page still contain the world, content, links, and controls; reduced-motion mode has no ambient animation or pointer drift; existing 107 tests plus new guards pass.
- **Depends on:** Agent 2's scene interfaces.

### Agent 4 — Documentation, skill record, and full verification

- **Owner files:** `README.md`, `.github/skills/SKILL.md`, `.github/skills/references/web-interface-guidelines.md`, `skills-lock.json` if updated, `docs/plans/2026-12-30-orbital-website-rebuild.md`, all changed source/test files.
- **Tasks:**
  1. Record the fetched skills and the orbital design/implementation decisions.
  2. Refresh the README tech stack and project-tree inventory to match the actual checkout, excluding dependencies and generated output.
  3. Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`; smoke-test all routes and the no-WebGL fallback where the environment permits.
  4. Leave the work uncommitted, as requested.
- **Acceptance criteria:** every command exits successfully, the README accurately describes the final files, and `git status` shows only intended source/documentation changes.
- **Depends on:** Agents 1–3.

## Verification checklist

- [x] `npm test` — 114/114 passing
- [x] `npm run typecheck` — clean
- [x] `npm run lint` — clean
- [x] `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build` — clean
- [x] Home, About, Policy, Products/TecnoIndicator, Blog, Blog article, Careers, 404, and API smoke checks
- [x] Reduced-motion and no-WebGL fallback checks
- [x] README and skill records updated
- [x] No local commit or remote push

## Research and skill sources

- Three.js documentation: https://threejs.org/docs/
- Skills directory: https://www.skills.sh/
- `frontend-design`: https://www.skills.sh/anthropics/skills/frontend-design
- `web-design-guidelines`: https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines
- Web Interface Guidelines reference: https://github.com/vercel-labs/agent-skills/blob/HEAD/skills/web-design-guidelines/references/command.md
