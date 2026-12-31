# Skills used for the TecnoIndicator launch video + "LoBot 2026 Recap"

Date: 2026-12-26

## `frontend-design` (fetched)

- Source: https://skills.sh/anthropics/skills/frontend-design
- Repository: `anthropics/skills`
- Path: `skills/frontend-design/SKILL.md`
- Commit: `719bc4d770751e89b8937629f83a2f87bcdef070` (`git ls-remote https://github.com/anthropics/skills HEAD`)
- SHA-256 of the fetched markdown: `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`
- Lockfile: `skills-lock.json` → `skills.frontend-design`

### What it prescribes

- Design like a design lead at a studio: make deliberate, opinionated choices for
  the specific brief instead of templated defaults. Ground the design in the
  subject matter and its audience.
- Treat typography as the personality of the page: one or two clearly distinct
  families, a clear type scale, default line lengths under ~80 characters.
  Avoid generic tells such as single-word accenting in headlines, all-caps
  labels, and unneeded labels above content.
- Visual structure is information: borders, outlines, numbering and dividers
  must encode something real, not decorate.
- Be restrained with non-user-triggered motion. One orchestrated reveal beats
  scattered fade-and-slide entrances on every section.
- Spend boldness in one place; keep everything around it quiet. Build to a
  quality floor without announcing it: responsive down to mobile, visible
  keyboard focus, reduced motion respected, accessible contrast.
- Write copy from the end user's perspective, in plain language, with active
  verbs and consistent action names.
- Work in two passes: plan (colour, type, layout, principles), review the plan
  against the brief, then build and self-critique with screenshots where
  possible.

### How it was applied here

- **TecnoIndicator launch video section** (`src/components/pages/ProductContent.tsx`):
  placed between the illustrative `ScenarioChart` dashboard (`</PageHero>`) and
  the "Core problem" chapter. It reuses the existing `Section`, `SectionHead`
  (`index="00"`) and `Reveal` components, the rounded
  `aspect-video` frame with the product's teal-tinted edge
  (`rounded-[1.8rem] border-teal-400/20 bg-black`), and the black video
  canvas so the footage reads as the single focal element without competing
  chrome.
- **Blog video renderer** (`src/components/pages/BlogContent.tsx`): the
  `__VIDEO__:` marker renders inside a `<figure className="my-10">` with a
  `rounded-2xl border border-[var(--edge)] bg-black` frame and the same mono
  uppercase caption style as `__IMAGE__:`, so it sits in the established
  editorial rhythm of the article.
- **Copy**: all video titles, descriptions and aria labels live in
  `en.ts`, `es.ts` and `vi.ts` under `product.launchVideo` (and the blog body
  in each locale), so no language falls back to English silently and every
  label is written for the reader.
- **Accessibility / quality floor**: `controls`, `playsInline`,
  explicit `width={1280} height={720}`, `aria-label`, `preload="metadata"`,
  and `loading="lazy"` on below-the-fold video.

## Local skills used

### `modern-web-guidance` (guide: `lazy-load-video-and-audio`)

- Pair `loading="lazy"` with explicit integer `width` and `height` attributes to
  reserve layout space and avoid layout shift.
- Include `controls` so users keep full playback control, and
  `preload="metadata"` so duration/poster metadata loads without downloading
  the whole file.
- Keep a progressive-enhancement fallback (`<source type="video/mp4">`) and
  never autoplay video with sound.
- Applied in both the ProductContent launch video and the BlogContent
  `__VIDEO__:` renderer. `loading` is passed via
  `{...({ loading: "lazy" } as Record<string, string>)}` because the installed
  React `VideoHTMLAttributes` type does not declare `loading` on `<video>`;
  the attribute still ships in SSR HTML.

### `writing-plans`

- Used to structure this work as the plan at
  `docs/plans/2026-12-26-tecnoindicator-video-and-lobot-2026-recap.md`:
  exact files, interfaces, tests first, then implementation, followed by full
  verification (`npm test`).

---

# Skill used for the community stat logos (2026-12-28)

## `icon-design` (fetched)

- Source: https://www.skills.sh/arnavpuri/designskills/icon-design
- Repository: `arnavpuri/designskills`
- Path: `skills/icon-design/SKILL.md` (github.com/arnavpuri/designskills)
- Fetched 2026-12-28 via skills.sh (full text cross-checked on the LobeHub
  mirror); repo `HEAD` at fetch time:
  `a2196abf00ec9a2ef149b745fb74025ddd64fc6e` (`git ls-remote`).
- Not added to `skills-lock.json`: this notes file is the record the repo
  already uses for fetched skills that guide a single change, and the icon
  system itself lives in `src/components/Glyphs.tsx`, not in a dependency.

### What it prescribes

- Read the existing icon library first and match its grid/style instead of
  mixing in a second style; prefer the library's icon over drawing a new one.
- One style per set: `viewBox="0 0 24 24"`, `fill="none"`,
  `stroke="currentColor"`, one consistent stroke width, round caps/joins,
  a 20x20 live area inside the 24px trim, optical corrections for circles.
- Semantic selection: the mark must say what the label says (person for a
  user, branching nodes for a fork/PR), never a decorative stand-in.
- Accessibility: icons next to a text label are decorative —
  `aria-hidden="true"` (plus `focusable="false"` where legacy engines need
  it); never rely on the icon alone for meaning; icon-only controls own
  their accessible name on the control itself.

### How it was applied here

- **Matched, not mixed**: the six "LoBot's open-source community" stat
  cards (About, chapter 06) previously had no logo at all. Each now leads
  with the same emblem tile the Mission/Culture cards already use
  (`h-11 w-11`, teal border/background) — no new chrome, no new dependency.
- **Reused before drawing**: `code` (developers), `users` (human
  contributors) and `bot` (AI Agents & Bots) already existed in
  `src/components/Glyphs.tsx` and were reused as-is.
- **Drew only the missing git marks**: `gitCommit`, `gitPullRequest` and
  `gitFork` were added to the same `PATHS` table — single-path strokes on
  the shared 24px grid, `currentColor`, round caps/joins, circles drawn
  with the arc idiom the existing `target`/`globe` glyphs use. Their
  geometry follows the canonical marks fetched before coding: GitHub
  Primer Octicons (`git-pull-request`, `git-commit`, fork/people) and
  Lucide's `git-commit-horizontal` / `git-pull-request` / `git-fork`
  stroke geometry.
- **Decorative, label-carried**: `Glyph` already renders
  `aria-hidden="true"`, and the tile wrapper repeats it; the visible
  (en/es/vi) label under each number is the accessible name, so no locale
  copy changed. Cards are keyed by a stable slug (`developers`, `humans`,
  `agents`, `contributions`, `pulls`, `forks`), never by translated text.
- **Guarded**: `scripts/ui-regressions.test.mjs` §7 asserts the exact
  key→icon mapping, that all six icons are distinct and exist in
  `Glyphs.tsx`, and that the tile renders above the counter. Plan:
  `docs/plans/2026-12-28-community-stat-logos.md`.
- `frontend-design` (above, re-fetched from skills.sh for this task) was
  applied alongside it: restraint — one teal tile vocabulary, no per-card
  rainbow accents, boldness left to the numbers and the 3D world.

---

# Skill used for the deep-space rewrite (2026-12-31)

## `build-threejs-scroll-worlds` (fetched from skills.sh)

- Source: https://www.skills.sh/mengto/skills/build-threejs-scroll-worlds
- Repository: `mengto/skills`
- Path: `agent-skills/web-design/build-threejs-scroll-worlds/SKILL.md`
- Commit: `e822e1e038c94172ed35ecf986c81249795bb7a8`
- References read: `references/world-bible.md`,
  `references/realtime-architecture.md`, `references/quality-and-qa.md`, and
  `references/kage-anatomy.md`.
- Lockfile: `skills-lock.json` → `skills.build-threejs-scroll-worlds`.

### What it prescribes

- Use one persistent Three.js world and one reversible native-scroll conductor,
  rather than independent section canvases or a hijacked wheel.
- Write a world bible and chapter/camera/material/interaction ledgers before
  adding visual detail; keep semantic DOM copy above the canvas.
- Compose desktop and mobile camera endpoints, cap DPR and draw calls, pause
  hidden/off-screen work, dispose resources, and test the complete journey.
- For reduced motion, snap to composed chapter frames and stop ambient loops.
  For unavailable WebGL, provide a composed poster or CSS-3D equivalent.
- Verify slow/fast/reverse scrolling, anchor navigation, resize, hidden-tab
  resume, context failure, keyboard order, and readable fallback output.

### How it was applied here

- The existing six `Chapter` anchors and `CameraRig` spline are preserved as
  the continuous world. The home presentation now reads as Origin → Fracture
  → Lattice → Monolith → Neural → Portal, with company-specific forecast,
  logistics, AI, and contact content in semantic HTML.
- `src/lib/render-lifecycle.ts` makes the demand/always decision pure and
  testable. `Scene.tsx` observes intersection, document visibility, and motion
  preferences; `SmoothScroll.tsx` tears down Lenis when reduced motion changes.
- `DomWorld.tsx` retains the CSS perspective/rings/nodes/cage fallback and now
  adds a deterministic CSS star field and comet. `CoreProblemMap.tsx` and
  `CoreProblemScene.tsx` were not replaced: orbit, hover/focus, reset, Escape,
  lazy mounting, and the SVG tether fallback remain intact.
- `docs/plans/2026-12-31-deep-space-rewrite.md` records the world bible,
  four-workstream handoff, dependencies, verification gates, and execution
  record for future agents.
- Real Chromium QA completed the skill's endpoint, reverse-scroll, fallback,
  and reduced-motion sequence at desktop, tablet, and phone widths. It also
  caught and fixed two responsive/accessibility regressions: the shared `.btn`
  display rule overrode the desktop CTA's phone `hidden` class, and the mobile
  menu reveal had not been motion-preference guarded.
- The final pass mounted both the persistent WebGL world and the actual
  WebGL core-problem map, verified the static CSS/SVG alternatives, checked
  Contact navigation and mind-map focus/reset, and found no unexpected browser
  errors or horizontal overflow.

## Required typography correction (2026-12-31)

- The required pairing is **Bricolage Grotesque Variable** (display, weight
  200–800 plus optical size), **Geist Variable** (text/UI, 100–900),
  **Geist Mono Variable** (labels/figures, 100–900), and **Instrument Serif**
  (400 roman + italic accent).
- `src/app/fonts.css` imports the Fontsource variable files, including
  Bricolage's `opsz.css`; `src/app/globals.css` maps those exact family names
  to the display, body, mono, and serif tokens.
- `scripts/experience.test.mjs` guards the font imports/dependencies, display
  classes, persistent space chapters, CSS fallback, and both mind-map layers.
  The existing `frontend-design` and `build-threejs-scroll-worlds` skill records
  above remain the design and interaction references for this correction.

### Stray-geometry cleanup follow-up (2026-12-31)

- Applied the fetched `build-threejs-scroll-worlds` scene-ledger and fallback
  guidance to the final visual pass instead of adding another decorative object.
- Removed the extra celestial companion from `src/components/world/zones/Origin.tsx`
  because it could read as the reported stray quarter-circle. The data core,
  orbital rings, satellite nodes, intentional `OrbitalScope` instrument, and
  both mind-map implementations remain intact.
- Added a source regression guard for the cleaned Origin composition and ran
  the complete **117/117** test, typecheck, lint, production-build, and Chromium
  WebGL/static verification passes. The cleanup was committed and pushed as
  `82c7cac`; the mission-console rewrite below remains uncommitted.

---

# Skill used for the live mission console (2026-12-31)

## `threejs-interaction` (fetched from skills.sh)

- Source: https://www.skills.sh/cesartevisual/threejs-skills/threejs-interaction
- Repository: `cesartevisual/threejs-skills`
- Path: `skills/threejs-interaction/SKILL.md`
- Commit: `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`
- SHA-256 of the fetched markdown: `9147ab0433fa21f0e7d686264030a9b3b597143edb9147c23ef72ad5e0b002e6`
- The complete skill was retrieved with `fetch_page`; the same commit was
  cross-checked through a shallow GitHub clone.

### What it prescribes

- Pick with normalized coordinates derived from the actual canvas rectangle,
  stable selection IDs, explicit hit targets, and descendants/instance handling.
- Separate clicks from drags with a travel threshold and capture the pointer
  beyond the canvas. Handle cancellation/lost capture and restore orbit control
  on every exit path.
- Throttle expensive hover work, dispose listeners, and route pointer, touch,
  keyboard, and HTML actions through shared application state.

### How it was applied here

- `src/lib/mission.ts` owns the five stable mission IDs, layout, pointer-NDC
  conversion, drag threshold, rotation/orbit math, and deterministic simulated
  telemetry. The WebGL and CSS-3D stages consume the same model.
- `src/components/mission/MissionScene.tsx` uses an explicit `THREE.Raycaster`
  against named mission roots and transparent pick targets. Native pointer
  capture, click-versus-drag detection, cancellation recovery, frame-throttled
  hover picking, and listener cleanup are implemented in one gesture owner.
- `MissionCssStage.tsx` provides equivalent real buttons, pointer capture,
  CSS-3D rotation, and arrow-key controls when WebGL is unavailable. The HTML
  object list, scan/reset buttons, fine-rotation controls, and live region stay
  available in both modes.
- `scripts/mission.test.mjs` covers the pure gesture/coordinate contracts,
  locale shape, stable IDs, and source-level WebGL/fallback contracts. Browser
  QA exercises actual raycast picking, dragging, scanning, reset, static mode,
  reduced motion, and responsive layouts.

---

# Skill used for the interactive universe rewrite (2026-12-31)

## `build-threejs-scroll-worlds` + `threejs-interaction` (existing fetched records reused)

- Sources: https://www.skills.sh/mengto/skills/build-threejs-scroll-worlds and
  https://www.skills.sh/cesartevisual/threejs-skills/threejs-interaction
- The existing pins in `skills-lock.json` remain the source of truth: scroll-world
  commit `e822e1e038c94172ed35ecf986c81249795bb7a8`, interaction commit
  `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`.
- Applied one persistent spatial world, reversible native scroll, semantic DOM
  chapter controls, stable raycast IDs, actual-canvas NDC coordinates, pointer
  capture/cancellation, click-versus-drag thresholds, orbit suspension, throttled
  hover work, keyboard/HTML equivalents, and cleanup.

## `build-game-camera-controls` (fetched from skills.sh)

- Source: https://www.skills.sh/mengto/skills/build-game-camera-controls
- Repository: `mengto/skills`; the skill page was fetched successfully during
  this rewrite. No new lockfile pin was invented for this page.
- Applied independently damped position/look-at targets, bounded orbit/pitch,
  temporary camera modifiers, separate object versus empty-space gesture zones,
  reset framing, and reduced-motion behavior in `CameraRig.tsx` and
  `WorldInteraction.tsx`.

### How the universe pass used them

- `src/lib/universe.ts` is the shared model for six stable chapter/object IDs and
  selection, rotation, orbit, drag, scan, and reset state.
- `src/components/world/WorldInteraction.tsx` owns native WebGL picking and
  gestures; `src/components/world/DomWorld.tsx` provides the equivalent real
  CSS-3D buttons and pointer-captured fallback gestures.
- `src/components/world/WorldExplorer.tsx` keeps semantic chapter, rotation,
  scan, reset, and live-selection controls above the canvas in every mode.
- `scripts/universe.test.mjs` guards the shared model, locale parity, source
  contracts, and preservation of the mission/core-problem implementations.
- Development and production Chromium checks covered live picking, dragging,
  orbit, chapter navigation, keyboard controls, static fallback, reduced motion,
  mobile layout, and the fresh optimized build.
