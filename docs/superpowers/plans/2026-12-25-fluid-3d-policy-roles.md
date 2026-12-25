# 3D Fluid Site Animation + Policy "For New Applicants" Role Explorer — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the entire LoBot homepage into a site with a real-time 3D fluid WebGL background (three.js) plus GSAP scroll motion, and rebuild the Policy page's "For new applicants" section into an interactive role-card explorer (logos, per-role requirements shown as a timeline/mindmap, uniform requirements preserved, "Return to menu" button).

**Architecture:** A client-only three.js shader plane (simplex-noise fBm + domain warping + mouse influence) renders a fixed, pointer-transparent canvas behind all pages, mounted once in the root layout. All GSAP animation lives inside `useGSAP()` with scopes from a shared `src/lib/gsap.ts` registration module so cleanup is automatic in the Next.js App Router. The Policy applicant section becomes a state-driven two-view explorer (role menu grid → role detail timeline/mindmap) driven by trilingual i18n data.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, three.js (+@types/three), gsap, @gsap/react (all pre-installed by the orchestrator — no agent may run `npm install`).

**Spec:** User request (2026-12-25): (1) site-wide 3D fluid animation via three.js and/or GSAP keeping all core functionality; (2) Policy "For new applicants": role cards with logos for every LoBot role, click → requirements via timeline chart and/or mindmap, uniform cross-role requirements kept for each role, "Return to menu" button back to the Policy tab; (3) README tech-stack + project-structure refresh; (4) full repo test before any commit — **never commit locally**.

## Global Constraints

- **Never run `git commit` or `git push`.** The orchestrator controls the tree.
- **Never run `npm install` / `npm ci`.** Dependencies are pre-installed: `three`, `gsap`, `@gsap/react`, `@types/three`.
- All new client components start with `"use client"`. No three.js or GSAP call may execute during SSR.
- Respect `prefers-reduced-motion` (skip/disable continuous animation) and both light/dark themes.
- All user-facing strings must be added to **all three** i18n dictionaries (`en`, `es`, `vi`) in `src/i18n/`.
- Existing functionality (navbar dropdowns, theme & language toggles, blog, audio player, mailto CTAs, testids like `nav-policy`, `careers-email`) must keep working.
- Do not change public API route behavior, DB code, or site metadata structure.
- File-ownership map to prevent collisions:
  - **Task 1 (fluid/GSAP) owns:** `src/lib/gsap.ts`, `src/components/three/*`, `src/components/motion/*`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/ui.tsx`.
  - **Task 2 (policy explorer) owns:** `src/components/pages/PolicyContent.tsx`, `src/components/Icons.tsx`, `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`.
  - Cross-ownership is forbidden; new shared CSS goes in Task 1's files, explorer styling in Tailwind utility classes only.

## Review Focus

- Reduced-motion / WebGL unavailable: page must render normally with no console errors (fluid skipped or static).
- Theme + language switching after mount: fluid palette must follow dark/light without remount bugs; new explorer strings must localize in en/es/vi.
- Layout stacking: the fixed canvas must never intercept clicks, capture scroll, or appear above content/navbar/footer.
- Explorer state: direct load of `/policy`, browser back, and repeated card open/close cycles must not leave stale DOM or scroll position.
- Uniform requirements: every role's detail view must repeat the shared (round-1 intro, respect, wait-for-email, and round-2) requirements alongside role-specific ones.

---

### Task 1: Site-wide 3D fluid background + GSAP motion layer

**Files:**
- Create: `src/lib/gsap.ts`
- Create: `src/components/three/FluidCanvas.tsx`
- Create: `src/components/motion/Reveal.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/ui.tsx` (optional GSAP reveal integration in PageHero/cards)
- Modify: `src/app/globals.css`

**Interfaces:**
- Produces: `export { gsap, ScrollTrigger, useGSAP }` from `src/lib/gsap.ts` with `gsap.registerPlugin(ScrollTrigger, useGSAP)` executed once at module scope.
- Produces: `export function FluidCanvas(): JSX.Element | null` — client component, no props; renders a `fixed inset-0 -z-10 pointer-events-none` `<canvas>` (aria-hidden).
- Produces: `export function Reveal({ children, className, stagger }: { children: ReactNode; className?: string; stagger?: number })` — wraps children in a div, fades/slides `[data-reveal]` descendants in on scroll via ScrollTrigger.

- [ ] Step 1: Create `src/lib/gsap.ts` exactly as the Interfaces line specifies.
- [ ] Step 2: Create `src/components/three/FluidCanvas.tsx`: orthographic camera + single full-clip plane; fragment shader with simplex-noise fBm and domain warping ("fluid ink" look) in brand teal/emerald/cyan; uniforms `uTime`, `uMouse` (lerped), `uDark` (0/1 from `document.documentElement.classList.contains("dark")`, observed via MutationObserver on `documentElement` class attribute), `uReduced` (from `matchMedia("(prefers-reduced-motion: reduce)")`). Canvas DPR clamped to ≤1.5, animation loop via `requestAnimationFrame`, all resources disposed on unmount (renderer, geometry, material, listeners, observers). Skip rendering entirely (return null) when WebGL is unavailable. Wrap mount logic in `useEffect`; no SSR execution.
- [ ] Step 3: Mount `<FluidCanvas />` in `src/app/layout.tsx` inside `<body>` before `<Providers>`; ensure `globals.css` body background stays readable — fluid should be subtle site-wide (canvas opacity ~0.3–0.5 or dimmed layer) with content background `transparent`/translucent so text contrast passes in both themes; keep the existing `.hero-canvas`/`.bg-grid` visuals working.
- [ ] Step 4: Create `src/components/motion/Reveal.tsx` per Interfaces; use `useGSAP` with a scope ref, `gsap.from` fade-up on `[data-reveal]` with ScrollTrigger `start: "top 85%"`, `once: true`, honoring reduced motion (skip tween). Apply `Reveal` to `SectionHeader`-adjacent card grids in `ui.tsx` or at least the homepage hero/cards so the effect is visible sitewide without touching Task 2's files.
- [ ] Step 5: Verify: `npm run typecheck` passes; `npm run build` passes with `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db`; no browser console errors on `/` and `/policy`.

### Task 2: Policy "For new applicants" role explorer

**Files:**
- Modify: `src/components/pages/PolicyContent.tsx`
- Modify: `src/components/Icons.tsx` (add per-role icons if missing)
- Modify: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`

**Interfaces:**
- Consumes: `t.policy.applicants` (existing: `title`, `subtitle`, `firstRound`, `secondRound`) and `t.careers.roles.items` (7 roles: `dept`, `title`, `desc`, `tracks`, `levels`).
- Produces: new i18n subtree `t.policy.applicants.explorer` with keys: `menuTitle`, `menuSubtitle`, `viewRequirements`, `backToMenu`, `roleSpecific`, `uniform`, `timelineTitle`, `mindmapTitle`, `logoAlt` (string template using role title), plus per-role requirement text mapped by role title under `explorer.requirements[roleTitle]: string[]`. Spanish and Vietnamese dictionaries must translate every key.
- Produces: `RoleIcon` mapping (7 entries) in `Icons.tsx` keyed by role title → SVG glyph.

- [ ] Step 1: Add the `explorer` i18n subtree to `en.ts`, then mirror it in `es.ts` and `vi.ts` (translations must be real, not English copies). Uniform requirements = existing `firstRound.items` entries 1, 7, 8 plus the entire `secondRound.items` list; role-specific requirements = the role-matching entries (SWE/DevOps, HR/ER, Market Research, Content Managers, Designers) from `firstRound.items` 2–6.
- [ ] Step 2: Add 7 role icons to `Icons.tsx` (simple branded SVG line icons: code brackets for Software Engineer, server/infrastructure for DevOps, people for HR, handshake/globe for External Relations, magnifier/chart for Market Research, pen/megaphone for Content Manager, palette for Graphic Designer).
- [ ] Step 3: Rewrite the `#applicants` section in `PolicyContent.tsx` as a state-driven explorer: view `"menu"` shows a responsive card grid (one card per role: icon, title, dept badge, hover/tap affordance); clicking a card switches to view `"detail"` for that role, rendering the requirements as (a) a **vertical timeline chart** (numbered stages with connecting line + dots, alternating role-specific/uniform stages) **and** (b) a compact **mindmap** (SVG: central role node → branches to each requirement group) — both must be keyboard-accessible (cards are `<button>`) and localized. Detail view includes a **"Return to menu" button** (`explorer.backToMenu`) that resets state to the menu and scrolls back to the `#applicants` section (this is the way back to the Policy tab content). Keep the original first/second round card content intact as the source of uniform data — the two existing round cards may remain below the explorer.
- [ ] Step 4: Verify: `npm run typecheck` and `npm run lint` pass; manual dev-server check on `/policy`: 7 cards visible, each opens detail, timeline + mindmap render, return button works, all three languages render (toggle via navbar), light + dark both legible.

### Task 3: README refresh

**Files:**
- Modify: `README.md`

**Interfaces:**
- Consumes: final state of `package.json`, `src/` tree after Tasks 1–2.

- [ ] Step 1: Update the **Tech Stack** table: add three.js (WebGL fluid shader background), GSAP 3 + @gsap/react (ScrollTrigger motion layer), @types/three; note Next.js 16 App Router client-only mounting.
- [ ] Step 2: Regenerate the **Project Structure** tree from the actual repo (`git ls-files` + untracked, excluding `.git/`, `node_modules/`, `.next/`), including the new `src/lib/gsap.ts`, `src/components/three/`, `src/components/motion/`, updated `PolicyContent.tsx`, `Icons.tsx`, i18n files, and this plan doc. Update the file-count sentence.
- [ ] Step 3: Verify README renders correctly (code fence balanced, paths exist).

### Task 4: Full-repo QA + fixes

**Files:**
- Modify: only files needed to fix defects found in Tasks 1–2 (respect Global Constraints).

**Interfaces:**
- Consumes: completed Tasks 1–2. Skill: use the **webapp-testing** skill (Playwright) for browser verification.

- [ ] Step 1: Run `npm run typecheck`, `npm run lint`, `npm run build` (with placeholder `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db`). All must pass.
- [ ] Step 2: Start `npm run dev`, then browser-test: `/` (fluid canvas visible, no console errors), `/about`, `/careers`, `/policy` (7 role cards → click each → timeline/mindmap → Return to menu), `/products/tecnoindicator`, `/blog` + one post, theme toggle light/dark, language toggle en/es/vi on `/policy`, mobile viewport 390px, `prefers-reduced-motion` emulation.
- [ ] Step 3: Fix any defect found (smallest possible change), re-run Step 1, and report a pass/fail matrix per page and per check.