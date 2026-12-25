# 2026-12-25 — Immersive 3D Website + Applicant Role Requirements

## Goal

1. Rebuild every page's visual layer as an immersive 3D experience using **three.js** (WebGL scenes / 3D geometry / particles / camera motion) and **GSAP + ScrollTrigger** (scroll-linked timelines, reveals, pinning/scrubbing, reduced-motion fallbacks).
2. On `/policy`, turn the "For new applications" area into a tabbed experience:
   - A menu of role cards for **every** LoBot role, each with a representative logo/emblem.
   - Clicking a role card opens that role's requirements as a **3D timeline chart + mindmap**, merging **role-specific requirements** with the **uniform requirements** that apply to all roles.
   - A **"Return to menu"** button that takes the user back to the Policy tab (and resets the selected role).
3. Keep all existing copy, links, `data-testid`s, i18n keys, audio playback, blog rendering, GitHub stats, and API behavior intact.
4. Finish by updating `README.md` (tech stack + full file tree) and passing `npm run typecheck`, `npm run lint`, `npm run build` (with placeholder `DATABASE_URL`).

## Dependencies (already installed in package.json)

- `three` (runtime), `@types/three` (dev)
- `gsap` (runtime, plugins ScrollTrigger, ScrollToPlugin are bundled free)

## Design & Animation Rules (from web-animation-design + design-taste-frontend + web research)

- Architecture: **one fixed global WebGL canvas behind scrolling HTML** + per-section WebGL canvases where valuable. GSAP ScrollTrigger owns scroll progress; Three.js never listens to scroll directly.
- Render loop: cap `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`; clamp DPR; use `ResizeObserver`/resize handlers; dispose geometries/materials/renderers on unmount; pause work when offscreen (`IntersectionObserver`) or tab hidden.
- Camera motion: tween `camera.position` + a `lookAt` target; never tween raw Euler rotation for camera flight.
- GSAP: register `ScrollTrigger` once on the client; use `gsap.context()` / `ctx.revert()` cleanup; prefer `scrub: 1` for scroll-linked scenes; `gsap.matchMedia()` or `window.matchMedia("(prefers-reduced-motion: reduce)")` must provide a calm fallback (static render / no scroll flight / simple fades).
- SSR safety: all Three.js code lives in `"use client"` components and runs only inside `useEffect`; never touch `window`/`document` during render. HTML content must be readable/SEO-crawlable without WebGL (canvas is decorative, `aria-hidden="true"`, `pointer-events-none` unless interactive).
- Animation performance: only animate `transform` and `opacity` for DOM effects; UI hover/enter transitions <= 300ms with ease-out; avoid heavy blur; disable hover transforms on touch.
- Theme awareness: 3D scenes should read the current dark class (`document.documentElement.classList.contains("dark")`) and react to theme changes (MutationObserver) so scenes match light/dark themes. Brand palette: teal `#14b8a6`, `#2dd4bf`, `#5eead4`, deep slate/cyan darks.
- Preserve existing visual identity (LoBot teal/slate), all i18n copy, RTL-free LTR layouts, accessible focus states, min 44px touch targets, semantic headings.
- Do not introduce new npm dependencies beyond `three`, `gsap`, `@types/three`.
- Do not use remote assets/models; build geometry procedurally (icosahedrons, boxes, rings, lines, points, extruded shapes, shader-free basic/PBR materials with lights) to keep the site fast and offline-safe.

## Shared Core API (built by Agent 1 FIRST, used by Agents 3 & 4)

Agent 1 creates these files and exports:

### `src/components/three/ThreeStage.tsx`
```tsx
"use client";
export type ThreeStageContext = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  isDark: () => boolean;
  reducedMotion: boolean;
};
export type ThreeStageSetup = (ctx: ThreeStageContext) => {
  /** Called every animation frame while visible (unless reducedMotion). Optional. */
  update?: (time: number, delta: number) => void;
  /** Called once after resize. */
  resize?: (width: number, height: number) => void;
  /** Render one frame (used for reduced-motion + initial paint). */
  render?: () => void;
  /** Cleanup geometries/materials/listeners. */
  dispose?: () => void;
};
export function ThreeStage(props: {
  setup: ThreeStageSetup;
  className?: string;
  /** optional aria-label; canvas is aria-hidden when omitted */
  label?: string;
  /** render loop enabled (default true); when false use ctx-driven render calls */
  animate?: boolean;
}): React.JSX.Element;
```
Implementation requirements: create WebGLRenderer with `{ antialias: true, alpha: true, powerPreference: "high-performance" }` inside try/catch (render a CSS fallback div if WebGL unavailable), `renderer.setClearColor(0x000000, 0)`; handle DPR cap 2; call setup once; start `requestAnimationFrame` loop only when visible; cleanup on unmount; on dark-mode mutation update nothing automatically (setup can read `isDark()` in update); expose reducedMotion boolean.

### `src/components/three/WorldBackground.tsx`
Fixed full-viewport WebGL layer behind all content: deep starfield/particles + connected logistics network nodes/lines + slowly rotating wireframe icosahedron/torus artefacts + subtle mouse parallax + GSAP ScrollTrigger scrub rotating/translating camera & world based on document scroll progress. Theme-aware colors. `position: fixed; inset: 0; z-index: 0; pointer-events: none;` and content wrapper in layout is `relative z-10`. Reduced motion: static render, no scroll flight. Must not block clicks; pause when tab hidden.

### `src/components/three/TiltCard.tsx`
`<TiltCard className? intensity? glare?>children</TiltCard>` — pointer-driven 3D tilt using GSAP `quickTo` on `rotationX/rotationY` (perspective 900px, `transform-style: preserve-3d`), resets on leave, disabled for touch/reduced-motion. Must keep child interactive elements clickable.

### `src/lib/motion.ts`
Client-safe helpers: `registerGsap()` (registers ScrollTrigger once), `prefersReducedMotion()`, and `useReveal` hook (or `Reveal` component in `src/components/motion/Reveal.tsx`) that animates `[data-reveal]` children with GSAP/ScrollTrigger `y: 24 -> 0`, `opacity: 0 -> 1`, stagger, `ease: "power3.out"`, `duration: 0.7`, `once: true`. Initial hidden state applied via CSS class only after JS runs / or use `gsap.fromTo` with `immediateRender` carefully to avoid content permanently hidden without JS. Prefer `gsap.from` on scroll enter (`start: "top 85%"`) with no CSS pre-hiding, so no-JS/reduced-motion content remains visible.

### `src/components/ui.tsx` (Agent 1 edits)
- Keep exported `Section`, `SectionHeader`, `NumberBadge`, `PageHero` API identical.
- Add `Reveal` wrapper usage / GSAP reveal hooks + 3D tilt/decorative accents; `PageHero` gets a reusable 3D backdrop (`PageHero3D` or CSS+WebGL light accents) while keeping children support.
- Ensure `Section` allows translucent backgrounds so global canvas shows through subtly; content stays readable.

### `src/app/layout.tsx` (Agent 1 edits)
Render `<WorldBackground />` inside `Providers` before Navbar, wrap Navbar/main/Footer in `<div className="relative z-10 flex min-h-screen flex-col">`; add skip-to-content if useful; keep metadata, theme script, Analytics, SpeedInsights identical.

## Feature 2 Spec — Policy / For new applications (Agent 2)

Files owned:
- `src/components/pages/PolicyContent.tsx`
- `src/components/RoleLogos.tsx` — **canonical role logo map** for all 7 roles: `software-engineer`, `devops-engineer`, `hr-specialist`, `external-relations-coordinator`, `market-research-analyst`, `content-manager`, `graphic-designer`. Unique SVG mark per role + accent color. Export `ROLE_IDS`, `RoleLogo({ roleId, className })`, `ROLE_ACCENTS`.
- `src/components/policy/` new components: e.g. `RoleEmblem3D.tsx` (Three.js 3D emblem per role using distinct primitive geometry + wireframe/particles, theme-aware, reduced-motion safe), `RoleRequirementsView.tsx` (detail view), `RequirementMindmap.tsx` (3D-perspective SVG/DOM mindmap with animated connector draw via GSAP ScrollTrigger + hover/focus expansion), `RequirementTimeline.tsx` (3D timeline chart using GSAP scroll-scrub or SVG + CSS 3D; mark uniform steps vs role-specific steps).
- `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts` — **only** extend `policy` (and safe additive keys such as `policy.tabs`); keep all existing keys/values untouched. Translations must be complete in all 3 languages.

Behavior:
- `/policy` page has a tab bar: **Policy** (existing internal employee rules) and **For new applications** (waster: heading `For new applicants` translation can stay; tab label uses new i18n key, English "For new applications"). Tabs are accessible (`role="tablist"`, `role="tab"`, `aria-selected`, keyboard arrow/Enter support), active tab synced with URL hash `#applicants` (optional but preserve deep-linking `/policy#applicants`) and no page reload.
- Policy tab: existing employee rules section (all 7 cards) + maybe applicant overview? Keep exactly policy employee rules on Policy tab; tabs at top below PageHero.
- For new applications tab:
  - Shows intro + **role cards grid** of all 7 LoBot roles (source titles/descriptions match `careers.roles.items` semantically; include dept, contract type `Remote / Hybrid`, role logo, 3D tilt/hover, counts). Clickable cards (button or link semantics, keyboard accessible, `data-testid="role-card-<id>"`).
  - Clicking a role card switches to **role detail view** (no route change needed; state machine + optional hash `#applicants/<id>`). Scroll to top of section.
  - Detail view contains: role header (logo + 3D emblem + dept/title/desc), and requirements displayed via **both** a timeline chart and a mindmap (requirement: "timeline chart and/or mindmap" — deliver both for wow factor):
    - **Timeline chart**: stages 01 Prepare → 02 Submit application (email with CV + proof of work) → 03 First-round review → 04 Executive Board interview → 05 Result; each stage shows role-specific + uniform requirements.
    - **Mindmap**: central role node branching into: Role-specific requirements (exact requirements from existing policy copy), Uniform requirements (applies to every role), Process/tips.
  - **Uniform requirements kept for every role** (data from existing `policy.applicants.firstRound/secondRound`): respectful emails/interview, CV with email address required, CV must include demonstrable proof of work + motivation, waiting for results email, second round EB meeting online/offline, camera+mic on for online, offline location is company-chosen cafe/restaurant.
  - Role-specific requirements (preserved from existing policy text + careers):
    - Software Engineer: repository URL, ≥1 project; >50% of desktop/web/mobile projects deployed as usable end products with required formats (desktop `.exe` + `.flatpak`, web hosted, mobile `.apk`); non-categorized projects require excellent readable traceable install/deploy/use docs; API/MCP/protocol repos exempt from end-product rule; tracks Full-stack/Backend/Front-end; levels Junior/Senior.
    - DevOps Engineer: same repository/project/deployment/documentation rule; infrastructure focus (Vercel/Supabase etc.); levels Junior/Senior.
    - HR Specialist: show 2 organizations worked with, with images; levels Junior/Senior.
    - External Relations Coordinator: show 2 organizations worked with, with images (events/negotiation focus); levels Junior/Senior.
    - Market Research Analyst: show 2 regions or platforms researched, what you learned, repository (CSV/Markdown + other formats); levels Junior/Senior.
    - Content Manager: show 2 content projects created, with URLs; levels Junior/Senior.
    - Graphic Designer: show 1 design project in any format; levels Junior/Senior.
  - **"Return to menu"** button clearly visible in role detail view (and accessible). It sets active tab back to **Policy** tab and clears selected role (scrolls to top of policy tabs). Text in i18n: en "Return to menu", es "Volver al menú", vi "Quay lại menu". Also include a secondary "Back to roles" button within the applications tab if helpful, but the primary required button must return to Policy tab as specified.
  - Existing firstRound/secondRound content should remain reachable/represented (e.g., included in the uniform/process branches and timeline so nothing is lost).
- Role logos must be used on role cards (and can be reused on careers page by Agent 3).

## Page Rebuild Specs (Agents 3 & 4)

### Agent 3 — About, Product, Careers, Navbar, Footer, AudioPlayer
- **About (`AboutContent.tsx`)**:
  - Hero with 3D scene/accents; mission cards with 3D tilt; values + stack chip cloud with 3D tilt/GSAP stagger; **milestone timeline as a 3D scroll-driven timeline** (GSAP scrub line/progress + 3D marker cards; optionally Three.js orbit scene / `AboutScene.tsx` with orbiting milestone nodes/particles); community stats cards with count-up/reveal GSAP; culture cards 3D tilt; anthem AudioPlayer kept fully functional, styled with animated 3D-ish visualizer (graceful without Web Audio).
  - Keep all 42 stack chips, milestone ordering/text, GitHub stats images/links, `GithubIcon`, etc. Do not change props/signature `AboutContent({ stats }: { stats: CommunityStats })`.
- **Product (`ProductContent.tsx`)**:
  - 3D hero with `ProductScene.tsx` (Three.js energy forecast: 3D bars/terrain + orbiting rings/particles, scroll-reactive camera) and Tecno logo; keep `data-testid="try-now"`, `data-testid="tecno-github"`, links, table, sections; add 3D tilt/reveal to cards, animated 3D comparison table highlight, staggered GSAP scroll reveals.
- **Careers (`CareersContent.tsx`)**:
  - 3D hero / `CareersScene.tsx` (constellation / growth nodes) with GSAP scroll effects; 3D tilt cards for believe/operate/hiring; role cards keep exact level/track toggle behavior + `mailto` apply button and use `RoleLogo`/3D emblem from Agent 2 where sensible; keep `data-testid="careers-email"`, `CopyButton`, `#apply` anchor.
- **Navbar/Footer**: enhance with scroll-aware glass/3D depth (GSAP or CSS transitions, keep sticky, dropdowns, theme/lang menus, mobile menu, all `data-testid`s and aria attributes intact). Footer add subtle 3D/reveal polish without breaking links/social icons.
- **AudioPlayer**: preserve exact behavior/errors/labels; visual polish only if safe.
- Reuse Agent 1's `ThreeStage`, `TiltCard`, `Reveal`/reveal utilities; self-contained new scenes allowed under `src/components/three/AboutScene.tsx`, `ProductScene.tsx`, `CareersScene.tsx`.
- Do NOT edit `globals.css`, `ui.tsx`, `Providers.tsx`, `i18n/*`, `PolicyContent.tsx`, `RoleLogos.tsx`, `layout.tsx`, or `HomeContent.tsx`.

### Agent 4 — Blog, 404, Products index, README follow-up
- **Blog (`BlogContent.tsx`)**: preserve all markers (`__IMAGE__`, `__SUBTITLE__`, `__CTA__`, `__CAREERS_CTA__`, `__LAUNCH_CTA__`), citations `[n]`, references, launch/careers same-tab buttons, `data-testid="blog-card"`, `data-testid="post-date"`, reading time, locale fallback. Add immersive 3D: `BlogScene.tsx` (Three.js floating article/ink/constellation scene for list + article hero), 3D tilt/parallax on blog cards, GSAP ScrollTrigger reveal for article blocks, 3D-ish styled cover frame. Ensure article body remains crawlable.
- **404 (`src/app/not-found.tsx`)**: 3D-styled immersive not-found (can use CSS 3D + GSAP or ThreeStage) keeping home link.
- **Products index (`src/app/products/page.tsx`)**: inspect; enhance presentation if trivial without breaking.
- Do NOT edit files owned by other agents (`globals.css`, `ui.tsx`, `i18n/*`, `layout.tsx`, `HomeContent.tsx`, `PolicyContent.tsx`, `AboutContent.tsx`, `ProductContent.tsx`, `CareersContent.tsx`, `RoleLogos.tsx`, `Navbar.tsx`, `Footer.tsx`).
- Follow-up task after all agents complete: update `README.md` tech stack (add three.js, GSAP + ScrollTrigger/ScrollToPlugin, `@types/three`, 3D architecture notes) and Project Structure to match actual final file tree (run `git ls-files` + untracked list), document new Policy/applications feature + 3D experience + i18n keys.

## Verification Checklist (main + agents)
- `npm run typecheck` passes.
- `npm run lint` passes (no unused vars, no hook rule violations; watch `react-hooks/set-state-in-effect`).
- `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build` passes.
- Dev server smoke test: `/`, `/about`, `/policy`, `/careers`, `/products/tecnoindicator`, `/blog`, a blog post, `/nonexistent` render without runtime errors; check browser console for WebGL/GSAP errors; policy tabs and role cards clickable, return-to-menu works.
- No local commit until all work + tests complete.
