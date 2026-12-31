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

# Skill used for the immersive upgrade (2026-12-31)

## `awwwards-web-design` (fetched)

- Source: https://www.skills.sh/owenisas/awwwards-web-design
- Repository: `owenisas/awwwards-web-design`, MIT, author `owenisas`
- Fetched 2026-12-31 via skills.sh. References read:
  `SKILL.md`, `references/typography.md`, `references/webgl-3d.md`.
- Not added to `skills-lock.json`: this section is the record for a fetched
  skill that guided a single change, consistent with `icon-design` above.

### What it prescribes

- **One owned idea**: pick a single strong concept and let everything else
  support it; restraint around the bold move reads as intentional design, not
  template assembly.
- **Content is visible by default**: words live in the DOM and render on first
  paint; enhancement layers (WebGL, motion) sit on top of readable content and
  never gate it.
- **Typography off the Google shelf**: distinctive self-hosted display type,
  one display voice + one quiet body face + data mono, with explicit fallbacks
  and `font-display: swap`.
- **3D only when it carries the subject**: a WebGL scene should express the
  product/subject, ship tiered quality (`poster` / lite / full), pause when
  unseen, and let the DOM own the words. A real CSS fallback keeps the
  experience intact when WebGL is unavailable.
- **Restrained bloom**: keep bloom for genuine hotspots — threshold `≥ 1`
  (practical ~0.9 on ACES) and strength `≤ 0.3` — never a blanket glow over
  text.
- **Accessibility is part of the art direction**: a skip link to `#main`,
  visible keyboard focus, the native cursor kept (never `cursor: none`), a
  preloader under ~1.5 s that is skippable by key/click and has a failsafe.
- **Reduced motion is a designed state**: `prefers-reduced-motion` removes
  movement while preserving the composition — static starfield/planet, frozen
  shaders, no ambient animation.

### How it was applied here

- **Typography**: replaced Bricolage Grotesque + Instrument Serif with
  self-hosted Fontshare **Pally** (display 400/500/700) and **Sentient**
  (accent serif 400 + italic) — 5 woff2 files in `public/fonts/` (~111 KiB,
  `font-display: swap`), preloading only `pally-700.woff2` in `layout.tsx`;
  Geist + Geist Mono remain the quiet body and data mono. `@theme` tokens
  `--font-display` / `--font-serif` now point at Pally / Sentient.
- **DomWorld space fallback**: added a 3-depth CSS starfield (`stars-far` /
  `stars-mid` / `stars-near`), a ringed planet with a moon and three meteor
  streaks, with GSAP scroll parallax; reduced motion freezes the sky and hides
  the streaks while keeping the static composition.
- **Starfield**: new `src/components/world/Starfield.tsx` is the WebGL echo —
  one additive `THREE.Points` draw call (840 points full / 300 lite), seeded
  positions/colours, no textures, frozen under reduced motion and when the tab
  is hidden; mounted in `Scene.tsx`.
- **Bloom tuning**: `Scene.tsx` Bloom set to luminanceThreshold `0.9`,
  smoothing `0.25`, intensity `0.28` dark / `0.18` light, radius `0.55`;
  `Vignette` kept and the post chain skipped in `lite` and reduced motion.
- **Accessibility / motion polish**: skip link `href="#main"` as the first
  focusable element + `<main id="main" tabIndex={-1}>`; native cursor kept
  (custom cursor is a decorative accompaniment, no `cursor: none`); preloader
  shortened to ~1.2 s, skippable on any key or pointer press, with a 2.2 s JS
  failsafe and 2.4 s CSS failsafe.
- **Guarded**: `scripts/immersive-upgrade.test.mjs` asserts the self-hosted
  fonts (`wOF2` magic, sizes, no stale Fontsource imports, preload), the
  DomWorld space elements and reduced-motion rules, the Starfield/no-texture
  contract, the Bloom bounds, the skip link, native cursor, and preloader
  skip/timing.

### Casebook applied (2026-12-31): "the world is the hero"

The skill's `references/casebook.md` (51 Awwwards teardowns) was fetched and
applied this pass to the live-3D interaction work. The law it states —
*the world is the hero* — appears throughout the casebook:

- **Lando Norris** — the WebGL scene *is* the hero composite; the interface
  composes around it instead of boxing it into a card.
- **Messenger's planet title screen** — one full-bleed live planet with the
  words floating over it.
- **Igloo Inc** — a single realtime world carries the whole site.
- **Active Theory V6** — stacked realtime scenes behind real DOM content.

Applied concretely:

- **Live 3D objects are unboxed and integrated with the fixed scene.** The
  home hero no longer renders a `<LiveObject>` widget at all: it composes a
  `hero-reticle` (pointer-events-none dashed instrument ring + crosshair over
  the world core's offset position, `lg+`, `aria-hidden`) and a
  `hero-livecore` telemetry strip (mono "LIVE CORE" + hint reusing
  `t.product.problem.mapDrag`) over the interactive Origin core that the fixed
  WebGL world already draws there. The TecnoIndicator page got the inverse
  treatment for its standalone object: a full-bleed unboxed stage —
  `h-[70vh] min-h-[520px] w-full` — with `variant="nebula"` filling the
  section and `pointer-events-none` floating HUD chrome at the edges
  (`.hud-strip` hairline, "04 / live core" call-sign, localized hint,
  `transmission` block composed over the object), not a framed card.
- **DOM HUD composes around/over the object; never small framed widgets.**
  The anti-pattern this corrected was the previous pass's "unwanted map
  part": the hero boxed the live object into a `.hud-frame` card widget with
  its own IDLE/PULSE ORBIT/RESET HUD (`.live-object--hero`), which rendered
  as a thin invisible line in light mode. The widget, its sizing helper and
  its CSS were deleted; `scripts/immersive-upgrade.test.mjs` now asserts the
  hero contains *no* `<LiveObject` and that the reticle/telemetry chrome
  exists instead.
- **Pointer/raycast interaction is the main theme.** Drag (with release
  inertia), raycast hover and the tap pulse are the headline gestures of both
  tiers — `DomWorld` now publishes `world.interactTarget` (`"dom-rig"`) and
  decays drag velocity with the same `Math.exp` curve as the WebGL store, so
  the CSS-3D no-acceleration world honours the same interaction contract.
- **Content stays real DOM text over the world.** Every word over the stages
  remains i18n dictionary copy (`p.problem.mapHint`, `p.features.title`,
  `p.tagline`) inside real DOM elements — the world never encodes copy.

Guarded: `scripts/immersive-upgrade.test.mjs` §6 — hero composition (no
boxed widget, reticle + telemetry present), the product full-bleed nebula
stage, the DomWorld `interactTarget`/inertia parity, and the light-mode CSS
fixes (`--lo-*` deep-teal overrides, `cursor: grab`, stage-proportional
pulse, `.live-object` self-sufficient backdrop, no `.live-object--hero`).

#### Casebook teardown applied later (2026-12-31): Vast / Haven-1 hotspots

The same casebook's Vast / Haven-1 teardown describes 3D-anchored hotspots:
small (~30 px) markers pinned to projected 3D points that clip open into
labels and callouts on hover/focus/click, with the interface chrome stepping
back while the visitor drags and the camera easing in on focus. This was
implemented as the `LiveObject` floating hotspot layer: `LiveObject.tsx`
accepts `hotspots` and renders marker buttons anchored from the shared
`src/lib/live-anchors.ts` store; the WebGL scene projects anchors with
`Vector3.project(camera)` every frame and the CSS-3D fallback projects them
with `projectRigPoint`; hover/focus/click stay two-way synced with the 3D
nodes through the shared `liveObject` store (focused piece, drag moves
hotspots live). This supersedes the earlier hero-reticle hero: the home hero
now mounts `<LiveObject variant="horizon" hotspots={…}>` inside
`.hero-horizon`.

#### `webgl-3d.md` law applied (2026-12-31): the interactive-foreground pass

The same skill's `references/webgl-3d.md` — the 51-teardown 3D/WebGL
reference (fetched 2026-12-31) — was applied this pass, when the fixed
world stopped being wallpaper and became a pointer-interactive foreground
layer ("exploring the universe" instead of watching one):

- **Rule 14 / crafted accessibility, item 2 — every raycast target has a DOM
  `<button>` positioned each frame from its projected 3D anchor
  (`Vector3.project` → CSS transform), in tab order, with a visible focus
  state.** Implemented as `src/lib/world-anchors.ts` + the `ZoneAnchorRig` in
  `Scene.tsx` (per-frame `Vector3.project(camera)`, behind-camera detection,
  edge clamp/fade, depth scale) + `src/components/world/ZoneInstruments.tsx`:
  each of the six zones gets a real, tabbable instrument `<button>`
  (`aria-pressed`, localized label, `:focus-visible` ring, `data-visible`
  off-stage inert state) whose transform is written straight from the anchor
  store by a rAF loop — no React render per frame, no `left/top`.
- **DOM-synced surfaces** (the gil-huybrecht image planes / Emotion Agency
  whole-site-in-one-scene pattern: the DOM stays the source of truth and the
  scene responds to it and vice versa). The DomWorld CSS-3D fallback writes
  the same anchors from the *real* `.dom-node--0..5`
  `getBoundingClientRect()` rects (rAF; a 300 ms interval under reduced
  motion), so the fallback tracks actual DOM while the scrub/spin moves the
  rig; and clicking a zone — mesh in WebGL, node in DOM — focuses it and the
  camera/spotlight responds back.
- **One-canvas rule.** Still exactly one fixed `<Canvas>` for the whole world
  (`WorldCanvas.tsx`); the interactive-foreground work added no second canvas
  and no per-effect layers.
- **`touch-action: pan-y` — never hijack scroll.** The canvas ships
  `style={{ touchAction: "pan-y" }}` and the `.world-zone-instrument` chrome
  repeats it; drag handlers `preventDefault()` mouse pointers only, and on
  touch the vertical scroll gesture wins (pointercancel ends the candidate
  drag).
- **No idle auto-rotate under copy.** At rest the camera follows the composed
  spline; rotation comes only from the user's drag (inertia decays with the
  shared `exp(-2.6·dt)` curve), and pointer parallax steps aside while the
  visitor is steering so the two never fight over the same degrees of freedom.
- **Poster/DOM copy paints first.** `DomWorld` stays server-rendered and
  always mounted (first paint and permanent fallback), and the copy keeps its
  readable surface — the pass *lightened* the reading scrims (base mid
  `0.18`, column `0.5`/`0.14`, edge `0.5` alpha) instead of re-stacking
  layers, so the now-interactive world reads as foreground depth while the
  words stay on a known surface.

---

# Skill used for the space-UI rewrite (2026-12-31)

## `design-taste-frontend` (fetched)

- Source: https://www.skills.sh/leonxlnx/taste-skill/design-taste-frontend
- Repository: `leonxlnx/taste-skill` (install: `npx skills add https://github.com/leonxlnx/taste-skill --skill design-taste-frontend`)
- Fetched 2026-12-31 via skills.sh (the registry page's rendered
  `SKILL.md`; "Concise, distinctive landing pages and portfolios that avoid
  templated AI aesthetics").
- Not added to `skills-lock.json`: consistent with `icon-design` and
  `awwwards-web-design` above — this notes file is the record for a fetched
  skill that guided a single change.

### What it prescribes

- **Infer the aesthetic direction from the brief before coding** (SaaS
  minimalist, agency experimental, premium consumer, …), so the page is a
  decision instead of "the average of every page the model has seen" — the
  centred headline, the little label above it, the row of icon cards, the
  soft gradient, the thin rules and the monospace caption that no one chose.
- **Three dials drive layout, animation and spacing**: *design variance*,
  *motion intensity*, *visual density*. Set them deliberately, from the
  direction, not from defaults.
- **An anti-pattern list**, including templated AI aesthetics: three equal
  feature cards, soft gradient defaults, generic serif fonts, beige+brass
  "premium" palettes, em-dashes as a voice; audit every visible string for
  AI hallucination.
- **Real design systems vs custom aesthetics**: implement a real design
  system (Material, Carbon, Fluent, Polaris, Primer, GOV.UK) when the
  project calls for one; otherwise build a custom aesthetic with Tailwind,
  Motion and GSAP — deliberately, not by drift.
- **A mandatory pre-flight checklist of 50+ production-readiness gates**
  before shipping, including contrast, button wrapping, hero fit, colour
  consistency, and a justification for every motion.

### How it was applied here (the space-UI pass)

- **Direction inferred first.** The subject of this site is a journey: the
  WebGL world already flies a camera spline through six named zones
  (origin → fracture → lattice → monolith → neural → portal). The home UI
  was therefore rewritten as the *mission log* of that flight — launch
  window, debris field, constellation, the flagship on its pad, the AI
  nebula, arrival — so the interface and the 3D world argue for the same
  idea instead of two.
- **The dials, tuned restrained.** *Design variance* low-to-medium: one
  idea — orbital/HUD instrumentation — repeated at every scale, no new
  trick per section. *Motion intensity* low: every animation is slow,
  compositor-only (transform/opacity) and declared only inside
  `@media (prefers-reduced-motion: no-preference)`, so the static pose is
  the base style; the lone unconditional animation is the aria-hidden
  `.hud-dot` status light, and it is opacity-only. *Visual density*
  medium: mono micro-labels, `00…05` index numerals, sparklines and dashed
  routes read as instruments, not filler.
- **Anti-patterns replaced with instruments.** The generic card grids were
  reframed: `.hud-frame` command frames with corner brackets and a
  `.hud-dot` status light, the forecast terminal cradled in `.orbit-stage`
  dashed rings with slow `.orbit-arm` satellites, debris-field problem
  cards with sparklines and a debris trajectory, a dashed SVG constellation
  wire map behind the lattice, transmission signal-deck cards, an orbital
  map of the live data nodes (oil / electricity / water / AI core),
  neural telemetry panels and `.portal-rings` behind the contact CTA.
  No invented copy — every word stays i18n dictionary text (en/es/vi).
- **Custom aesthetic, real tokens.** No design-system library is imported;
  the chrome builds on the existing Tailwind tokens, the teal palette and
  the `--ink` family (the CSS comment in `globals.css` states the contract:
  these rules paint backdrops, brackets and hairlines, never copy).
- **Pre-flight checklist executed as gates**: `npm test`,
  `npm run typecheck`, `npm run lint`, `npm run build`; contrast kept by
  the standing token guards (`scripts/readability.test.mjs` still measures
  `--ink`/`--ink-soft`/`--ink-mute` and the gradient stops in both themes);
  hero fit preserved (`reading-text` + `ScrubFade` untouched on chapter 00);
  button wrapping (`flex-wrap` on every CTA row); colour consistency (the
  new chrome reuses the `teal-400`-family tokens, no new palette); motion
  justification (each animation names what it means — a satellite orbits,
  a status light blinks, a lattice breathes).
- **Guarded**: `scripts/immersive-upgrade.test.mjs` gained three source
  guards — the 00–05 chapter contract with `id="contact"` only on chapter
  05, the file's last `reduce` block still being the DomWorld one, and the
  no-preference-only rule for the appended sections' motion.
- The existing `awwwards-web-design` section above remains the record for
  the typography/world pass; this pass restored that pass's *original*
  mandated type system (Bricolage Grotesque Variable / Geist / Geist Mono /
  Instrument Serif via Fontsource) — the Pally/Sentient Fontshare interim
  described there was reverted, and the space UI was built on the restored
  families.

---

# Skill used for the live 3D interaction pass (2026-12-31)

## `web-3d` (fetched)

- Source: https://www.skills.sh/kiln-skills/kiln/web-3d
- Repository: `kiln-skills/kiln` (install: `npx skills add https://github.com/kiln-skills/kiln --skill web-3d`)
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`: consistent with `icon-design`,
  `awwwards-web-design` and `design-taste-frontend` above — this notes file is
  the record for a fetched skill that guided a single change.

### What it prescribes

- **3D is the heaviest thing on a page.** Treat it as progressive enhancement
  layered on a page that already works and looks good without it — content and
  layout first, canvas on top, never the other way round.
- **Tool selection table**: `model-viewer` for product models; **Spline** for
  designer-built scenes; **React Three Fiber** for custom interactive
  React/Next scenes; **Three.js directly** for vanilla JS; a **single
  fullscreen shader plane** for gradient/noise backdrops.
- **Asset guidance**: compressed GLB via `gltf-transform`; textures
  power-of-two and ≤2048 in WebP/KTX2; bake lighting rather than paying for
  real-time lights everywhere; type R3F assets via `gltfjsx` so geometry and
  materials are typed React components.

### How it was applied here

- **R3F for the custom interactive scene, and no assets at all.** The reusable
  `LiveObject` module (`src/components/live/LiveObject.tsx` +
  `LiveObjectScene.tsx` + `LiveObjectDom.tsx`, store in
  `src/lib/live-object.ts`) builds its orbital core procedurally — an
  icosahedron with a wireframe shell, three rings, satellites, a seeded
  `THREE.Points` burst — so there is no GLB to ship, load or decode.
- **Cost is capped, always.** `dpr` is `[1, 1.6]` full / `0.6` lite, `lite`
  (low quality or the lite world tier) uses `low-power`, drops the core
  icosahedron to detail 0, cuts ring segments from 72 to 36 and particles from
  230/320 to 90. Every geometry created with `useMemo` is disposed in a cleanup
  effect.
- **Mounted only when needed, and never fatal.** `LiveObject` uses
  `next/dynamic(..., { ssr: false })` and an `IntersectionObserver` (240 px
  rootMargin) so the WebGL canvas mounts only near the viewport; a class error
  boundary swaps any failure to the CSS-3D fallback (`LiveObjectDom`) which
  shares the same interaction store (pointer drag, hover, tap pulse, keyboard
  arrows + Enter/Space).
- **Reduced motion = static pose.** Under `prefers-reduced-motion: reduce` the
  wrapper never mounts WebGL and renders the DOM fallback in its composed pose;
  the store's `stepLiveObject` zeroes inertia and snaps rotation to its target.
- **One shared mutable store, GSAP for the discrete bits.** Hover, drag
  inertia, keyboard offsets, pulse energy and a status snapshot live in
  `liveObject` (`src/lib/live-object.ts`); pointer handlers write to it, the
  render loop reads it, and GSAP runs only the click/tap pulse timeline (and
  reset tween). React subscribes to discrete status transitions only, never to
  frames. The canvas is `aria-hidden="true"` and copy/labels stay in the DOM
  (the stage is focusable, `role="application"`, with real Pulse / Reset
  buttons and a polite live status readout).
- **The main world follows the same technique**: `InteractionRig` in
  `src/components/world/Scene.tsx` preallocates one `THREE.Raycaster`, collects
  only `userData.interactive` meshes in the active zone, damps a single
  `world.hover` value (`damp`), sets `world.interactTarget`, and a
  click/tap (ignoring UI targets and drags > 6 px) fires a GSAP-tweened
  `world.pulse` decay; zones combine `hover` and `pulse` into amplitude, scale,
  emissive and speed changes. `DomWorld` mirrors it with `gsap.quickTo` drag
  inertia, hover charge and a tap pulse timeline. The Codrops Trionn
  case-study technique — raycast hover against the real geometry, collapse the
  interaction into one combined eased value, and let damping do the smoothing —
  is exactly the shape used here.

---

# Skill used for the immersive 3D web pass (2026-12-31)

## `immersive-3d-web` (fetched)

- Source: https://www.skills.sh/flaeren/immersive-3d-web/immersive-3d-web
- Repository: `flaeren/immersive-3d-web`, branch `master`, HEAD
  `ed1afe7d05f593c6737d79145ba79c270cc5469b` (`git ls-remote` at fetch time)
- Install: `npx skills add https://github.com/flaeren/immersive-3d-web --skill immersive-3d-web`
- Fetched 2026-12-31 via skills.sh; reference files read from the repo:
  `reference/concept-to-form.md`, `reference/hero-dressing.md`,
  `reference/gsap-scroll.md`, `reference/patterns-and-antipatterns.md`.
- Not added to `skills-lock.json`: consistent with `icon-design`,
  `awwwards-web-design`, `design-taste-frontend` and `web-3d` above — this
  notes file is the record for a fetched skill that guided a single change.

### What it prescribes

- **Concept-to-form**: before writing geometry, write the sentence "This
  scene shows ___, moving like ___, because ___." Form *and* motion character
  must be derived from the subject — the named anti-pattern is the generic
  faceted polyhedron / torus knot / icosahedron floating centre-screen, which
  would look equally "premium" on any three unrelated sites. For
  finance/data/monitoring the table suggests line charts, network graphs or
  node clusters with gentle independent per-node drift (each node its own
  phase/speed), sharp event pulses, not a bulk rotation. "Calm at rest" is
  not frozen: a scene with nothing moving reads as broken; use distributed
  per-element micro-motion (low-amplitude sine drift with per-node phase and
  speed) so the overall shape stays still while every part is quietly alive.
- **Hero dressing**: the background-media stacking contract — media in an
  `absolute inset-0` layer, the content wrapper on top also
  `pointer-events-none`, and individual interactive children (buttons,
  links) opt back in with `pointer-events-auto`; blend media into the page
  background with a gradient mask matched to the page colour instead of a
  hard `overflow-hidden` crop; the CSS-only liquid-glass border
  (`mask-composite: exclude` + padding overlay); staggered entrances
  (eyebrow → headline → copy → CTA, ~0.15–0.2 s apart) with ease-out-expo
  `[0.16, 1, 0.3, 1]`; `prefers-reduced-motion` is **not optional** (gate CSS
  unconditionally and gate JS `useFrame`/`rAF`/ScrollTrigger with
  `matchMedia`); fluid `clamp(min, preferred-vw, max)` type for hero
  headings; cheap decorative structure (thin grid lines, blurred blobs,
  gradient-text, breathing watermark) gated behind reduced-motion too.
- **GSAP scroll**: `scrub` makes scroll position the animation's playhead;
  never tween Three.js objects through GSAP's DOM/CSS tweening — read
  `ScrollTrigger` progress in `onUpdate` and apply it inside `useFrame` (or
  `onUpdate` itself), keeping the work cheap and precomputed (allocate
  geometry/materials/buffers once and mutate, never inside the frame loop);
  use GSAP `matchMedia()` to disable/simplify scroll-driven 3D on mobile;
  check `prefers-reduced-motion` before creating the trigger and inside
  continuous `useFrame` rotation; dispose manually created geometries /
  materials / textures, and clamp DPR.

### How it was applied here

- **Subject-derived form — "Signal Horizon" replaces the generic orbital
  icosahedron as the primary object.** `LiveVariant` gained `"horizon"`, and
  `horizon`/`nebula` render `SignalHorizon` in `LiveObjectScene.tsx`:
  layered 1–10 year forecast ribbons across a signal horizon with four
  market-signal nodes — piece 2 Brent Oil, 3 Electricity, 4 Water, 5 AI Core —
  each on its own stem/tether, drifting on its own phase and speed with sharp
  event pulses and data packets flowing along the curves. Rotation only
  comes from the user (drag inertia); at rest the scene is never frozen,
  it uses independent per-node micro-motion. `LiveObjectDom.tsx` renders the
  CSS/SVG signal-horizon fallback (three SVG scenario curves, four nodes,
  `projectRigPoint` anchors) for no-acceleration and reduced-motion users.
- **Hero dressing applied to the home hero**: chapter 00 composes an unboxed
  full-bleed `<LiveObject variant="horizon" hotspots={…}>` in `.hero-horizon`
  (right 64–66vw bleeding to the viewport edge on `lg+`, masked quiet
  underlay under the copy below `lg`). The copy wrapper is `pointer-events-none`
  with only the CTA row `pointer-events-auto`, so drags and hotspot taps pass
  through empty space to the live stage. The radial `mask-image` on the
  canvas feathers its edges into the page/world (no hard stage rectangle);
  mobile density rules reduce canvas opacity and hide status/hint/controls
  below 1024 px; the floating `ForecastTerminal` in its orbit cradle is
  `pointer-events-none` and layered bottom-right. Staggered `Reveal`
  entrances remain, reduced motion stays static, and copy stays real DOM
  text (`reading-text`).
- **Pointer / GSAP choreography + 3D-anchored hotspots** (Vast/Haven-1
  pattern): `src/lib/live-anchors.ts` stores per-frame projected anchors;
  the WebGL scene writes them via `Vector3.project(camera)` and the DOM
  fallback via `projectRigPoint`; `LiveObject.tsx` renders ~30 px reticle
  marker buttons positioned per frame from the store (rAF transforms, no
  React render per frame) that clip open into label/sub/value callouts with
  a GSAP `clipPath` timeline, leader line, side flip and
  `aria-expanded`/`aria-controls`; markers and 3D nodes stay two-way synced
  (hover/focus/click/focused piece), drag publishes `data-dragging` so HUD
  chrome and hotspots step back, and reduced motion renders the static
  composition. Product page (`ProductContent.tsx`) uses the same
  `variant="horizon"` + four hotspots on its full-bleed 70vh stage.
- **Guarded**: `scripts/immersive-upgrade.test.mjs` §7 (hotspot API +
  accessibility, WebGL/CSS-DOM anchor projection + `live-anchors.ts`,
  home hero/product horizon placements, the chapters/sub-pages
  floating/tethered rewrite, and the `space UI — horizon stage` CSS section +
  hotspot chrome).

---

# Research applied: HTML + WebGL integration (2026-12-31)

## IGC — "HTML and WebGL Integration" (fetched)

- Source: https://intelligentgraphicandcode.com/development/threejs-interfaces/html-integration
  (Intelligent Graphic and Code, three.js interfaces series).
- Fetched 2026-12-31 as research for the foreground-universe pass: the user
  wanted to actually *explore* the 3D universe with the base text boxes, not
  watch a background plate.
- Not a skill package: recorded here alongside the `awwwards-web-design`
  `webgl-3d.md` pass because both guided the same change.

### What it prescribes

- **HTML layer first.** Build the document/html composition first and let the
  WebGL canvas layer over it. Transparent overlays are `pointer-events: none`;
  individual interactive HTML children opt back in with `pointer-events: auto`,
  so DOM text stays selectable/interactive while the scene paints above it.
- **Transparent canvas layered above the text.** `alpha: true`, no opaque
  scene background, clear colour alpha `0`; the canvas itself is
  `pointer-events: none`. Input reaches the scene through **window/document
  level** listeners (pointermove for the pointer store, pointerdown/up for
  drag and click) plus raycasting against the camera.
- **Target exclusion (`isOverUI`-style).** Window-level handlers ignore any
  event whose target matches the UI selector (`a, button, input, select,
  textarea, [role='button']`) and, in our pass, `[data-no-world-drag]` so
  interactive panels and controls keep their native gestures.
- **CSS3DRenderer-style "panels in 3D space".** HTML panels can be placed in
  the same 3D space as the WebGL objects using CSS `perspective` +
  `transform-style: preserve-3d` with `rotateX/rotateY/translateZ`
  (CSS3DRenderer does this by projecting CSS matrices per element). Our
  `FloatPanel` is the same idea in miniature: CSS 3D plates that share the
  foreground universe.
- **Depth / occlusion trade-off (explicit in the article's approach).**
  CSS-3D HTML panels never participate in the WebGL depth buffer, so WebGL
  geometry cannot truly occlude them (and vice versa); the article's
  integration accepts compositing order over hard depth. In our version the
  canvas is pointer-transparent and the panels sit above it in DOM order, so
  the trade-off is deliberate: interaction and crisp text win over physical
  occlusion.
- **Foreground-canvas law.** For a canvas to read *over* text, keep
  `alpha: true`, drop the scene background (`setClearColor(0, 0, 0, 0)`), and
  calm fog so distance fades rather than veiling foreground objects; text
  stays crisp real DOM beneath it.

### How it was applied here

- **HTML layer first + inert overlay.** `WorldCanvas.tsx` renders `main`
  (z-10) as the base text layer; the `ReadingLayer` scrims move to a separate
  low `z-0` underlay, and the foreground universe is a
  `fixed inset-0 z-20 .world-foreground pointer-events-none` layer containing
  `DomWorld` (always) and the WebGL `Scene` wrapper. Stacking is `main` z-10 →
  foreground z-20 → `ZoneInstruments` z-30 → navbar z-40 → cursor z-70 →
  preloader. Final CSS pins the whole foreground subtree to
  `pointer-events: none !important` so the legacy inline wrapper can never
  block copy. Interactive children opt back in: every `FloatPanel` root
  carries `data-no-world-drag` and the hero panel wrapper sets
  `pointer-events-auto`.
- **Transparent canvas above text + window-level raycast/drag.**
  `Scene.tsx` uses `gl={{ alpha: true }}`, removes `<color attach="background">`,
  calls `gl.setClearColor(0x000000, 0)`, softens fog to lite 26–96 / full
  20–118, and sets the canvas `pointerEvents: "none"` with
  `touchAction: "pan-y"`. `InteractionRig` keeps `THREE.Raycaster` hover,
  window/document drag-orbit, click pulse and zone focus; `WorldCanvas`
  writes `world.px/py` on a window `pointermove`; both `UI_SELECTOR` (Scene)
  and `DomWorld`'s `uiSelector` include `[data-no-world-drag]`.
- **CSS3D-style panels in 3D space — `FloatPanel`.** New
  `src/components/fx/FloatPanel.tsx`: wrapper `data-fp-panel` with
  `perspective: 1400px` + `preserve-3d`; inner surface `data-fp-surface`
  transformed inline by `--fp-z / --fp-rx / --fp-ry`, written by GSAP
  `quickTo` on `pointermove` (fine pointer `(hover: hover) and (pointer: fine)`
  and not `prefers-reduced-motion` / `world.reduced`), hover/focus-within
  lift, optional `tether` streak (`tone="teal" | "rose"`), and CSS-only
  lift fallback for touch/reduced motion. Applied to Home hero/chapters,
  Product, About/Careers/Policy/Blog, Footer and 404; left un-wrapped:
  flagship marquee, Product's 70vh LiveObject stage, CoreProblemMap /
  ApplicantsExplorer internals, the footer wordmark, article body sheet and
  small control rows.
- **Foreground coherence CSS.** Appended `/* world — foreground universe */`
  and `/* world — foreground coherence */`: cancels the old desktop
  right-shift/mask, caps foreground opacity (WebGL/DomWorld 0.9 dark / 0.82
  light; inactive DomWorld 0.42), gives `DomWorld` a transparent sky/scene
  and `data-world-hover` parity with the WebGL raycast
  (`html[data-world-hover="1"]` → native crosshair hint), and adds
  `[data-fp-surface]` backdrop-filter + hover/focus-within edge highlight
  with an `@supports` near-solid fallback.
- **Guarded**: `scripts/immersive-upgrade.test.mjs` §9 — foreground z-20 inert
  layer + separate ReadingLayer underlay + transparent canvas props,
  FloatPanel API/gating/placements + un-wrapped invariants, foreground CSS
  sections + motion audit, DomWorld hover parity + `[data-no-world-drag]`,
  and the window pointer store (`world.px/py`) + `UI_SELECTOR` exclusion.

---

# Skill used for the zone ↔ section pairing pass (2026-12-31)

## `scrollytelling-and-parallax-data-visualization` (fetched)

- Source: https://www.skills.sh/openai/plugins/scrollytelling-and-parallax-data-visualization
- Repository: `openai/plugins` (install:
  `npx skills add https://github.com/openai/plugins --skill scrollytelling-and-parallax-data-visualization`)
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`: consistent with `icon-design`,
  `awwwards-web-design`, `design-taste-frontend`, `web-3d` and
  `immersive-3d-web` above — this notes file is the record for a fetched
  skill that guided a single change.

### What it prescribes

- **Scrolling is part of the explanation, not just navigation.** The scroll
  position should carry meaning: each stage of the journey answers a
  question, and a reader who stops anywhere should still understand where
  they are in the argument.
- **Author-led narrative with staged reveals.** The author decides what is
  revealed when; staged reveals connect foreground evidence to background
  context instead of dumping everything at once.
- **Preserve native scrolling.** Scrolljacking breaks the reader's mental
  model (and the browser's accessibility affordances); the native scroll
  gesture stays intact.
- **Every scene must be meaningful as a still.** A paused or
  reduced-motion frame is not a broken frame — it is the composition;
  motion only amplifies a scene that already reads.
- **Parallax/scrub only when it reduces interpretation cost.** Depth and
  scrubbing are explanatory devices, not decoration: apply them when the
  layering clarifies the subject, never as an ambient effect.

### How it was applied here (the zone ↔ section pairing pass)

- **The 3D zones are the narrative spine; the sections are the
  explanation.** `src/lib/zone-pairing.ts` registers, per page, which
  content section each of the six 3D zones explains
  (`setZoneSectionPairings`). Interacting with a zone (instrument marker
  click, WebGL zone-mesh click, DOM-tier node tap) travels the page to
  its paired section (`navigateToZoneSection`), so the journey reads as a
  two-way explanation rather than a scroll past decoration. With zero
  registration, zone `i` pairs with the `[data-chapter={i}]` section — the
  home mission log pairs itself.
- **Native scroll preserved.** Navigation hands off to the existing Lenis
  `scrollToId` (which waits out the preloader scroll lock), and the
  reverse direction — a section becoming current — is read by the
  engine's own `IntersectionObserver` over the same `-45%/-45%`
  visibility band `ScrollRail` uses, so the pairing *observes* the native
  scroll position instead of replacing it. Subscribers are notified on
  transitions only, never per frame.
- **The reverse direction is highlight-only.** Scrolling into a section
  softly lights its paired 3D zone (`world.zoneHighlight`: the marker's
  `data-paired-active` chip + a damped +15–30% emissive/opacity/scale
  boost in every zone mesh + a teal tether dot on the active rail item)
  but never writes `world.zoneFocus`, so the camera never dollies from a
  scroll the user owns — nothing fights the reader's scroll. `Escape` and
  empty-space clicks clear the camera focus only and never scroll.
- **Every scene meaningful as a still:** under `prefers-reduced-motion`,
  navigation is an instant native `scrollIntoView` (no tween) and the
  paired boost snaps instantly instead of damping, so the still
  composition carries the full pairing story. The parallax/scrub layers
  already in place were left untouched — the pairing adds meaning (which
  zone explains this section) at zero added motion cost.
- **Guarded**: `scripts/immersive-upgrade.test.mjs` §10 — the engine API +
  fallback, the three navigation paths + the Escape-never-scrolls
  contract, the cosmetic `zoneHighlight` boosts (never `zoneFocus`), the
  per-page registrations with id spot-checks, and the unregistered home +
  ScrollRail tether dot.

---

# Skill used for the spatial harmony / declutter pass (2026-12-31)

User issue: the interface between the 3D live components and the text boxes
was too cluttered; the live objects and the text boxes had to read cohesively
together, in harmony. The pass lowered interface density and separated the
reading plates from the live stages instead of stacking HUD chrome over both.

## `prism` (fetched)

- Source: https://skills.sh/goodman-pro/prism/prism
- Repository: `goodman-pro/prism`, raw `SKILL.md` at
  https://raw.githubusercontent.com/goodman-pro/prism/main/SKILL.md
- Install command (recorded, not executed — fetched via skills.sh):
  `npx skills add https://github.com/goodman-pro/prism --skill prism`
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`: this notes file is the record for a fetched
  skill that guided a single change, consistent with the earlier entries.

### What it prescribes

- **Score the design on two axes**: Awwwards Design 40 + Usability 30 = a 70%
  emphasis on craft and usability over spectacle. Spectacle is a multiplier on
  a sound interface, never a substitute for one.
- **DENSITY baseline 4, not cockpit.** Set the density dial deliberately; an
  airy interface with a clear dominant focal element beats packed instrument
  chrome.
- **One dominant focal element per view.** Everything else supports it;
  competing focal points cancel each other out.
- **Reduced-motion/static still must read** as the intended composition.
- **Verify pixels and real passes** rather than trusting the code alone.

### How it was applied here

- **DENSITY dropped toward airy (~3–4).** Home chapters 01–05 and the sub-pages
  lost the stacked `hud-frame`/`hud-strip`/`transmission` chrome, per-card
  hairlines, glow dots, decoy SVG, central orbit rings, drifting chips and
  duplicate counters; each section keeps one quiet `FloatPanel` surface and an
  aligned grid.
- **Split stage: one dominant reading plate + one dominant live 3D object.**
  The home hero became a `lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)]` flight
  deck (reading plate left, unboxed `.hero-horizon` stage right, compact
  `ForecastTerminal` docked in-flow beneath the stage) and Product's Signal
  Horizon became a
  `lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]` split stage with a reading
  plate (title/tagline/3 chips + `hud-strip` + `04 / live core`) and the
  unboxed `.horizon-stage` beside it. The old right-bottom terminal overlay and
  the Product `transmission` copy overlay over the 3D nodes are gone.
- **Reserved lanes so text never sits on the 3D object.** The split stages give
  each column its own lane; below `lg` both stack copy-first above the stage
  (`h-[44vh] min-h-[260px]`).
- **Calm chrome steps back.** Hero hides the duplicate stage status/hint and
  docks controls quietly bottom-right; hotspot markers became calm 26px circles
  with a hover/focus halo ring (no bracketed corners); `ZoneTag` lost its
  decorative hairline/glow dot.

## `hierarchy` (fetched)

- Source: https://skills.sh/aladicf/better-web-ui/hierarchy
- Repository: `aladicf/better-web-ui`
- Install command (recorded, not executed — fetched via skills.sh):
  `npx skills add https://github.com/aladicf/better-web-ui --skill hierarchy`
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`.

### What it prescribes

- **Grayscale test**: squint/desaturate the page — primary, secondary and
  tertiary content must still be identifiable by scale, weight, contrast and
  spacing alone, not colour decoration.
- **Two-second scan**: the viewer should identify the primary action/heading
  within about two seconds.
- **Priority and emphasis**: spend contrast/weight on what matters; de-emphasise
  support chrome.

### How it was applied here

- **One dominant reading plate per section** (left hero plate, Product left
  reading plate) and one dominant live 3D object per section; micro HUD labels
  and secondary hints sit at low emphasis (`--ink-mute`, 9–10 px mono).
- **Single locator per section**: one `ZoneTag` or `ZoneCallSign` per section,
  no duplicate counters/dots/hairlines competing with the heading.
- **Grayscale/2-second hierarchy check**: headings and primary CTAs carry the
  largest scale/contrast; section chrome is thin borders and quiet type, so the
  structure survives desaturation and reads in a quick scan.

## `user-interface` (fetched)

- Source: https://skills.sh/drawcall-ai/game-skills/user-interface
- Repository: `drawcall-ai/game-skills`
- Install command (recorded, not executed — fetched via skills.sh):
  `npx skills add https://github.com/drawcall-ai/game-skills --skill user-interface`
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`.

### What it prescribes

- **Decide where the UI lives**: spatial (world-locked/anchored in the 3D
  space) vs screen-space (flat HUD/menu over the canvas).
- On a non-XR canvas, flat HUD/menu chrome is plain HTML/CSS; keep it minimal
  and don't fake 3D chrome where a screen-space control is clearer.
- **Panel placement**: anchor primary content in a stable lane; world-locked
  markers stay minimal and step back when they overlap reading surfaces.

### How it was applied here

- **Screen-space reading plates vs spatial markers.** Text panels stay plain
  HTML/CSS `FloatPanel` plates in their own grid lanes; the 3D-anchored markers
  are the only spatial controls.
- **Collision-aware quiet zone markers**: `ZoneInstruments` caches protected
  rects for `[data-fp-panel], .hero-horizon, .horizon-stage,
  .live-object__hotspots` (refreshed on resize and every 8th frame) and hides
  any projected marker over those surfaces (`data-visible="false"`,
  `data-occluded="true"`, `visibility: hidden`, `tabIndex = -1`,
  `pointer-events: none`) unless hovered/focused.
- **One marker vocabulary**: compact `min-h-[28px]` pill with dot + `Z-0x`;
  label expands only on hover/focus-visible or `active || pairedActive`; all
  focus-toggle and navigate pairing semantics preserved; `ZoneTag` simplified
  to a single quiet locator button.

## Spatial UI design notes (research, not a skill package)

- Source: https://sungjin9288.github.io/design-ai/knowledge/spatial/spatial-ui-elements
- Fetched 2026-12-31.
- **Panel anchoring table**: world-locked is the default for primary content;
  minimal spatial HUD. Applied as reserved reading lanes (primary content on
  stable screen-space plates) with minimal 3D-anchored markers, rather than
  HUD chrome floating over the live object.

### Guarded

`scripts/immersive-upgrade.test.mjs` §11 adds six source guards: the home
hero split-stage flight deck + in-flow compact terminal, the Product split
stage with no copy overlay, the quiet/collision-aware `ZoneInstruments` +
simplified `ZoneTag`, the calm circular hotspot markers + hidden hero duplicate
chrome, page-wide Home 01–05/sub-page declutter, and the sticky-lg / in-flow
motion-layout contract.

# Skill used for the adaptive-HUD / residual-clutter pass (2026-12-31)

User issue: round 2 of the "getting worse" clutter fix. Round 1 (spatial
harmony, §11) recomposed the stages; the chrome itself still sat at full
emphasis all the time, so the page read loud at rest. This pass made the live
object's HUD chrome **adaptive** (quiet at idle, fast to appear when the stage
is engaged, slow to fade back) and extended the collision-aware marker
occlusion so the floating zone instruments yield to the new data docks too.

## `hud-system` (fetched)

- Source: https://skills.sh/firzus/agent-skills/hud-system
- Repository: `firzus/agent-skills`
- Install command (recorded, not executed — fetched via skills.sh):
  `npx skills add https://github.com/firzus/agent-skills --skill hud-system`
- Fetched 2026-12-31 via skills.sh.
- Not added to `skills-lock.json`: this notes file is the record for a fetched
  skill that guided a single change, consistent with the earlier entries.

### What it prescribes

- **The HUD is a read-only, event-driven consumer.** It subscribes to shared
  state and renders what already happened; it never owns state of its own and
  never forces the rest of the app to re-render for the HUD's benefit.
- **Dynamic-minimalist HUDs** (the God of War / Horizon pattern): the default
  frame is nearly bare; instrument groups materialise around the moment of
  need and dissolve afterwards, so the world carries the resting frame.
- **Fade rules over show/hide toggles.** Appearance and dismissal are graded
  opacity/weight transitions keyed to engagement, not binary mount/unmount —
  and the transition *speeds* are asymmetric (in is fast, out is slow), which
  is what keeps the chrome from flickering at the edge of engagement.

## HUD design principles research (fetched)

- Source: https://gamedesign.gg/articles/hud-design-principles
- Fetched 2026-12-31.
- **The two failure states**: a HUD can be *too loud* (every element at full
  emphasis all the time — the page becomes cockpit) or *too quiet* (elements
  hidden entirely, so affordances are undiscoverable). Adaptive emphasis beats
  both: **appear fast, hold while engaged, fade slowly** — an asymmetry that
  is effectively hysteresis, so an element never oscillates at the edge of its
  trigger.
- **Tufte's data-ink**: non-ink is ink spent on nothing; chrome that carries no
  information should shed weight (padding, borders, alphas) before it sheds
  information.
- **Elements carry their own contrast** (local scrims): a floating control
  guarantees its own legibility (backdrop, border) instead of demanding a
  global darkening of the world behind it.
- **Keep the centre for play**: the middle of the stage stays clear; chrome
  docks at the edges where it cannot compete with the subject.
- **Onboarding decay**: hints start visible and recede as the interaction
  becomes familiar — persistent full-brightness hints read as noise.

### How it was applied here (the adaptive-HUD pass)

- **Idle/engage opacity hysteresis in pure CSS** (`src/app/globals.css`,
  live-object section): `.live-object__controls` idles at `opacity: 0.35` and
  `.live-object__status`/`.live-object__hint` at `0.4`, each with
  `transition: opacity 0.48s ease` — the slow fade-out. The engage rules
  (`.live-object__stage:hover`, `:focus-within`, and
  `.live-object[data-engaged="true"]`) raise all three to `opacity: 1` at
  `transition-duration: 0.15s` — the fast appear. Same element, two speeds,
  no timers.
- **The HUD stays a read-only consumer**: `data-engaged` is derived in
  `LiveObject.tsx` straight from the existing shared-store snapshot
  (`dragging || focused !== 0 || hovered !== 0`) and written as one attribute
  on the stage root — no new React state, no per-frame renders, no decay
  timers.
- **Data-ink shed from the chrome**: the stage buttons quieted to
  `padding: 0.3rem 0.55rem` with border alpha `0.3` (`0.35` in light mode);
  the hero's old `opacity: 0.72` controls override was removed so the hero
  docks share the same adaptive emphasis.
- **Protected docks** (`data-hud-protected="true"` on the `ForecastTerminal`
  root in `HomeContent.tsx`): a named hook rather than a class-name sniff, so
  collision-aware chrome can recognise a data dock without coupling to its
  styling.
- **Occlusion guard extended** (`ZoneInstruments.tsx`): `PROTECTED_SELECTOR`
  gains `[data-hud-protected]`, `header` (the fixed navbar),
  `.z-10\.border-y` (the flagship announcement band) and `.ticker` (the tech
  marquee) in front of the §11-pinned literal; plus a new `isProtectedPill`
  edge rule — the *expanded* label pill (the anchor stretched ~90px toward the
  screen centre, ±14px vertically) also yields to protected rects, so a pill
  that only grazes the forecast terminal still steps aside. The engaged
  (hover/focus) exception and the resize + every-8th-frame rect caching are
  unchanged, and the fixed ScrollRail is deliberately unprotected (no stable
  hook in its markup).
- **Motion safety unchanged**: the engage/idle states are opacity-only (the
  idle chrome keeps its pointer events), and the reduced-motion story is
  untouched — under reduce the cluster simply sits at its idle opacity, since
  the no-preference block now carries the status/hint/controls hysteresis
  while hotspots/markers keep their 0.18s transitions.

### Guarded

`scripts/immersive-upgrade.test.mjs` §12 adds five source guards: the
idle/engage opacity hysteresis + quiet buttons + removed hero override, the
`data-engaged` derivation from the store snapshot (no state/timers),
`data-hud-protected` + the extended two-literal `PROTECTED_SELECTOR`, the
`isProtectedPill` ~90px/±14px edge rule (no layout reads) combined into the
`occluded` check, and the opacity-only/no-pointer-events/no-new-reduce-block
motion-safety contract.

---

# Skill used for the direct 3D↔text bridge and alignment pass (2026-12-31)

This pass wired the DOM text boxes directly to the live 3D pieces (two-way
hover/focus/click) and aligned the reading surfaces (hanging-indent numbered
lists, equal-height grids, removed stagger). Three skills were fetched on
2026-12-31 (via GitHub raw / skills.sh); none was added to
`skills-lock.json` — consistent with the entries above, this notes file is the
record for fetched skills that guided a single change.

## `threejs-labels` (fetched)

- Source: https://raw.githubusercontent.com/cloudai-x/threejs-skills/main/skills/threejs-labels/SKILL.md
- Repository: `cloudai-x/threejs-skills`
- Fetched 2026-12-31; covers DOM labels over a WebGL canvas.

### What it prescribes

- **DOM labels over WebGL**: render labels as real HTML over the canvas instead
  of sprites/canvas text, so typography, accessibility and events stay native.
- **`pointerEvents: none` on display-only overlays**: inert overlay layers let
  pointer input pass through to the scene, with only real controls opting back
  in.
- **Labels glued to their object**: project the 3D anchor every frame and write
  the label transform directly (no React render per frame).
- **3D-transformed DOM**: CSS `perspective`/`preserve-3d` transforms can place
  DOM plates in the same space as the WebGL objects.

### How it was applied here

- The `LiveObject` hotspot callout layer renders DOM marker `<button>`s glued to
  the projected 3D nodes (`src/lib/live-anchors.ts` → per-frame rAF transforms)
  and each hotspot wrapper now carries `data-live-piece={hotspot.piece}` so the
  label layer and the 3D object share one identity.
- The hotspot/bridge layers stay over the canvas without swallowing clicks:
  non-interactive chrome remains `pointer-events: none`, while the marker
  buttons, the text-box chips/cards and the transparent-canvas interaction path
  opt back in — pointer hits reach the DOM control or the window-level
  raycast/drag rig, never a dead overlay.
- `FloatPanel` remains the 3D-transformed DOM plate (CSS-3D surfaces) and the
  new `[data-live-piece]` bridge mirrors the live state directly on the DOM
  text.

## `interactive-3d-object` (fetched)

- Source: https://raw.githubusercontent.com/nicksonthc/skills/dabc09a4f7d4e1ac49dd77dac84a99b7ed76ab4b/skills/3d/interactive-3d-object/SKILL.md
- Repository: `nicksonthc/skills` (commit `dabc09a4f7d4e1ac49dd77dac84a99b7ed76ab4b`)
- Fetched 2026-12-31.

### What it prescribes

- **Discrete state in React on edges only; continuous values stay in refs /
  mutable store** — pointer moves and per-frame maths never trigger React
  renders.
- **One shared hover slot keyed by piece id**, so separate UI surfaces agree on
  what is hovered/selected.
- **Stable pointer handlers** (memoised/callback-stable) and a **tooltip /
  callout tied to select (focus)**, not ad-hoc local state.
- **Cap live overlays**: a bounded number of live DOM overlays keeps the
  interface calm.

### How it was applied here

- **New `src/lib/use-live-object.ts`**: `useLiveObject()` mirrors the shared
  `liveObject` store (`getLiveSnapshot` + `subscribeLiveObject`) into React on
  discrete transitions only; continuous values (rotation, hover energy, pulse)
  stay in the store's mutable object and are never mirrored. `useLivePiece(piece)`
  returns `{ active, focused, hovered, handlers }` with `active = hovered ||
  focused`, mouse pointer enter/leave → `setHover`, focus/blur → `setHover`,
  click/Enter/Space → `focusLivePiece(piece)` / `clearFocus()` toggle, and
  unmount cleanup that clears only its own hover slot
  (`liveObject.hovered === piece && !liveObject.dragging`). SSR safe;
  piece map: 1 core, 2 Brent Oil, 3 Electricity, 4 Water, 5 AI Core.
- **Home text boxes bound to the same slot**: `TerminalNode` `<button>` chips in
  `ForecastTerminal` (pieces 2/3/4, `aria-pressed={focused}`),
  `LivePieceChip` buttons on the chapter 03 orbital map (pieces 2–5) and
  `LiveSignalCard` chapter 02 signal-deck cards (`FloatPanel` pointer/click
  handlers + a focusable index toggle with `stopPropagation`) — all carry
  `data-live-piece`, `data-live-active`, `data-live-focused`, so hovering or
  clicking a text box lights/locks the Signal Horizon node and opens its
  callout, and 3D hover/click highlights the matching text box.

## `threejs-game-ui-designer` (fetched)

- Source: https://skills.sh/majidmanzarpour/threejs-game-skills/threejs-game-ui-designer
- Repository: `majidmanzarpour/threejs-game-skills`
- Install: `npx skills add https://github.com/majidmanzarpour/threejs-game-skills --skill threejs-game-ui-designer`
- Fetched 2026-12-31 via skills.sh.

### What it prescribes

- **Intentional, readable, responsive UI** over 3D: clear hierarchy and text
  that reads at every viewport size.
- **State wiring**: UI reflects and controls the underlying state instead of
  being decorative chrome.
- **Hierarchy / HUD zones**: group chrome into deliberate zones rather than
  scattering competing overlays.

### How it was applied here

- **State wiring**: the aligned terminal rows, orbital-map chips and
  signal-deck cards are the real controls for the live pieces (hover, focus,
  click/keyboard toggle), not decorative labels.
- **Aligned text boxes / grids**: the compact `ForecastTerminal` rows use
  `items-stretch` / `justify-between` with a three-column chip grid;
  equal-height aligned card grids replace staggered card offsets; sibling card
  padding and gaps align.
- **Hanging-indent numbered lists**: numbered lists (`About` values etc.) use
  hanging indents so wrapped lines align under the text, not under the marker.

## Guarded

`scripts/immersive-upgrade.test.mjs` §13 adds four source guards: the
`use-live-object.ts` transition-only mirror + store import + `active = hovered
|| focused` + owned hover cleanup, the Home `TerminalNode` /
`LivePieceChip` / `LiveSignalCard` `useLivePiece` bindings and piece maps, the
`LiveObject` hotspot `data-live-piece={hotspot.piece}` wrapper alongside the
existing hotspot contract, and the static `space UI — live text bridge` CSS
section (`[data-live-piece]`, active/focused `--color-brand-400` mixes,
`:focus-visible`, no `animation:`/keyframes and no new reduce block).
