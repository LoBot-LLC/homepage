# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native startup building logistics and business solutions that help organizations of every size make future-ready strategic decisions.

<img width="2048" height="1152" alt="lobotintro" src="https://github.com/user-attachments/assets/562df521-125c-4a42-96c2-513a49e4c1be" />

## 🏢 About LoBot LLC

LoBot LLC is a fast-moving, AI-native company founded in October 2026. Our mission is simple:

- **Empower businesses** of every size with robust logistics and productivity solutions
- **Accelerate innovation** with AI built on open-source foundations
- **Keep open source at our core** — driving transparency, collaboration, and community-driven development
- **Design architectures that scale** from startups to large enterprises

Our flagship product is **LoBot TecnoIndicator** — an open-source web application that delivers real-time, AI-powered 10-year forecasts for global oil, electricity, and water prices with scenario analysis, dynamic factor insights, and actionable recommendations.

Visit our homepage **HERE**: https://lobotllc.vercel.app/

---

## ✨ The Immersive Experience

### The world

One fixed, full-viewport `<Canvas>` spans the entire site as a **transparent foreground universe** above the copy (`src/components/world/WorldCanvas.tsx`). It is **never remounted** between routes; sub-pages simply park the camera in the zone that matches their content, so navigation feels like moving through a place instead of loading a document. The universe is inert (`pointer-events: none`); input reaches the 3D scene through window/document-level raycast and drag rigs, while the base text boxes stay crisp, selectable and interactive DOM (see *The foreground universe + interactive 3D text boxes*).

| Chapter | Zone | What you see | File |
|---------|------|--------------|------|
| 00 · Origin | `z = 0` | A living, noise-displaced icosahedral core with fresnel rim, orbital rings, satellites and an additive glow — the LoBot data-heart | `src/components/world/zones/Origin.tsx` |
| 01 · Fracture | `z = -26` | 150 instanced shards drifting apart over a wireframe horizon, lit with ember light — volatility | `zones/Fracture.tsx` |
| 02 · Lattice | `z = -52` | The shards reassembled: a geodesic wireframe cage, pulsing surface nodes and calm teal rings — explainable order | `zones/Lattice.tsx` |
| 03 · Monolith | `z = -78` | A holographic forecast slab (grid + scenario curves + scanline shader), animated bar array and orbiting commodity orbs | `zones/Monolith.tsx` |
| 04 · Neural | `z = -104` | A reasoning graph of 90 nodes, ~150 edges and signal packets firing along the wires | `zones/Neural.tsx` |
| 05 · Portal | `z = -130` | A four-ring portal with an inward particle spiral and a bloom-lit event horizon | `zones/Portal.tsx` |

Global layers: 2,600-point depth dust (`Dust.tsx`), a lightweight additive `Starfield` (`Starfield.tsx` — one `THREE.Points` draw call, 840 points full / 300 lite, seeded positions and colours, no textures), theme-aware fog and lighting, ACES filmic tone mapping, and a restrained `Bloom` + `Vignette` post chain on high-tier devices (bloom threshold `0.9`, smoothing `0.25`, intensity `0.28` dark / `0.18` light, radius `0.55`).

### Three renderers, one design

The site has to survive a machine with **hardware acceleration switched off** and still be a 3D site. Chromium 137+ no longer falls back to SwiftShader on its own, so `canvas.getContext("webgl2")` just returns `null` — and `new THREE.WebGLRenderer()` then throws during React's commit phase, taking the page (and the preloader curtain) down with it. The homepage therefore probes the GPU *before* three.js is imported:

| Probe result | Mode | What renders | three.js |
|---|---|---|---|
| strict `webgl2` OK, hardware renderer | `webgl` | the full scene: `dpr` ≤ 1.75, bloom + vignette, shader pre-warm | ✅ full |
| strict refused, lenient `webgl2` OK (SwiftShader / llvmpipe / WARP) | `lite` | the same six zones at a fraction of the cost: `dpr` 0.6, `low-power`, no post chain, no pre-warm | ✅ light |
| no `webgl2` at all (acceleration off, blocklisted driver, WebGL1-only) | `dom` | `DomWorld`: a 3D scene built from CSS `perspective` + `preserve-3d` — sky, 3-depth CSS starfield, ringed planet + moon, meteor streaks, orbs, a rotating rig of rings/nodes/cage, a perspective grid and a scanline | — |

Order of operations in `src/lib/world-mode.ts`:

1. a throwaway canvas asks for `webgl2` with `failIfMajorPerformanceCaveat: true`;
2. if refused, a second throwaway asks leniently (the SwiftShader path);
3. otherwise a `webgl` (1) context is recorded as a diagnostic only — three r187 needs WebGL2;
4. the `WEBGL_debug_renderer_info` string is matched against `swiftshader|llvmpipe|lavapipe|softpipe|microsoft basic render|…`, because the caveat flag is a hint that not every browser honours;
5. every context is released with `WEBGL_lose_context`.

`DomWorld` is **server-rendered and always mounted**: it is the first paint *and* the fallback. Its space dressing — three CSS star layers (`stars-far`/`stars-mid`/`stars-near`) with GSAP scroll parallax, a ringed planet with a moon, and three occasional meteor streaks — is frozen to a static sky under `prefers-reduced-motion` (streaks hidden). The WebGL scene is loaded through `next/dynamic(..., { ssr: false })` inside `WorldErrorBoundary`, which drops back to `dom` if anything throws at all — including a `webglcontextlost` that never restores. The preloader curtain is skippable with any key or tap/click, completes in ~1.2 s (under 1.5 s), and additionally has a 2.2 s JS failsafe *and* a CSS animation that hides it after 2.4 s, so no failure can leave a locked overlay on screen.

Visitors can override the automatic choice from the footer (**Auto / Full / Static**, persisted in `localStorage["lobot-world"]`) or from the URL:

```bash
/?world=full     # force the WebGL scene even on a software rasteriser
/?world=static   # CSS-3D world only, no canvas at all
/?world=auto     # back to the probe
```

To reproduce the reported failure locally, launch Chrome under the same conditions: `--disable-gpu --disable-software-rasterizer` (total refusal → `dom`) or `--use-angle=swiftshader --enable-unsafe-swiftshader` (software raster → `lite`), then read `chrome://gpu` and the `[world] …` console line the site logs.

### The space theme is the interface

The 3D world is the journey; the UI layer was rewritten (2026-12-31 pass, then floated/tethered in the immersive 3D pass) to travel with it, and its copy boxes are now `FloatPanel` CSS-3D plates floating in the same foreground space as the universe. The home page is a **mission log**: the six chapters keep their ids, order and ScrollTrigger contract — 00 origin → 05 portal, `#contact` still chapter 05 only — but each is framed as one stage of the flight:

| Chapter | Frame | What the UI does |
|---------|-------|------------------|
| 00 · Origin | Launch window | Flight-deck split stage: the reading plate (`FloatPanel`, `lg:max-w-[36rem]`) holds the `00 / origin` status line, `hero-livecore` LIVE CORE telemetry strip, headline, copy and CTAs; the right observation deck holds the unboxed Signal Horizon in `.hero-horizon` (four 3D-anchored market hotspots) with the compact `ForecastTerminal` docked in-flow beneath it on `lg+` (never floating over the nodes). Below `lg` the wrapper is `relative flex min-h-screen` (sticky only at `lg+`) and stacks copy first, then a `h-[44vh] min-h-[260px]` horizon stage; the copy wrapper is `pointer-events-none` and the `FloatPanel` opts back in with `pointer-events-auto` |
| 01 · Fracture | Debris field | Sticky brief on the left with one quiet rose `ZoneTag`; on the right a **tether rail** and four problem cards on alternating `Parallax` depths, each one `FloatPanel` surface with a rose glyph tile, title, severity label and copy |
| 02 · Lattice | Constellation | `SectionHead` over four aligned `FloatPanel` cards on `Parallax`, then a quiet signal deck of three `FloatPanel` node cards with glyphs and sparklines — no central orbit node, decoy SVG wires or stacked chrome |
| 03 · Monolith | Flagship on its pad | One flagship `FloatPanel` with the orbital-cradled `TecnoLogo` (`.orbit-stage` + `.orbital-emblem`), `ForecastTerminal` on `Parallax`, and one quiet locator row (`03 / monolith`, one `ZoneTag`, four live node chips) |
| 04 · Neural | AI nebula | Four feature `FloatPanel` cards on `Parallax`, then one quiet dark flow panel with a single `hud-strip`, a `ZoneTag`, the four-step timeline and the powered-by chips |
| 05 · Portal | Arrival | `.portal-rings`, a quiet radial wash, the `05 / portal` locator and the contact CTA inside one `FloatPanel` |

Sub-pages wear the same vocabulary, and their copy boxes are `FloatPanel`
plates too (see *The foreground universe + interactive 3D text boxes*). The
space CSS lives in commented sections of `src/app/globals.css`
(`/* space UI — home rewrite */`, `/* space UI — sub-pages */`,
`/* space UI — live object */`, `/* space UI — live integration */`,
`/* space UI — live interaction coherence */`, `/* space UI — horizon stage */`,
`/* world — interactive foreground */`, `/* world — foreground universe */`
and `/* world — foreground coherence */`):

- `/about` — the **mission archive**: `.archive-lattice` star-chart texture, an **archive tether** rail threading `FloatPanel` + `Parallax` mission logs, and aligned `FloatPanel` cards for anthem, values, stack, milestones, community stats and culture (one locator per section; the `AudioPlayer` row sits inside the anthem panel)
- `/careers` — **crew recruitment**: `ZoneCallSign` per section, `FloatPanel` + `Parallax` belief/operate/role/hiring cards on aligned grids (no stacked `hud-frame`/`hud-strip`/`transmission` chrome), and `portal-rings` on the `FloatPanel` apply CTA
- `/policy` — **station protocols**: `ZoneCallSign` per section, quiet `FloatPanel` + `Parallax` rule cards (no `hud-frame`/`hud-strip`/`transmission`) and the untouched `ApplicantsExplorer`
- `/products/tecnoindicator` — split-stage Signal Horizon: a left reading `FloatPanel` (title/tagline/three chips + `hud-strip` + `04 / live core` call-sign) beside the unboxed `.horizon-stage` (70vh) with four hotspots, so copy never sits on the 3D nodes; around it the intact `CoreProblemMap` / `ScenarioChart` and the `FloatPanel` hero intro, sticky brief, feature/audience cards, comparison table and CTA
- `/blog` — the **transmission log**: a `FloatPanel` + `Parallax` featured card, an aligned `FloatPanel` grid of post cards, and the references `FloatPanel` (no stacked `hud-frame`/`hud-strip`/`transmission` chips; the long-form article body stays a `.reading-sheet`, not a tilting panel)
- `Footer` — floating "end of transmission" instrument, `hud-strip` rail, glow, `FloatPanel` link columns and the giant "LoBot" wordmark strip (`mt-16 overflow-hidden` + `Reveal`; the `hud-frame` bracket wrapper was removed so no stray teal quarter-circle floats above the wordmark); `not-found.tsx` — a **lost-signal floating composition** (mono instrument chips around the `Parallax` orbit-stage beacon, `hud-strip`, drifting satellite behind "Signal lost", all sitting in a `FloatPanel`)

Accessibility contract: every new decoration is `aria-hidden="true"`, every
word stays i18n dictionary copy (no new keys), text colour always comes from
the `--ink` token family — and motion is **opt-in**: the orbit spin, ring
rotation and lattice breathing are declared only inside
`@media (prefers-reduced-motion: no-preference)`, so a reduced-motion visitor
gets the static composition. The lone unconditional animation is the
aria-hidden `.hud-dot` status light, and it is opacity-only.

### The live 3D interaction

A new pass (2026-12-31) made both the reusable object and the main world
interactive. The shared contract is the same as everywhere else on the site:
pointer handlers write into a plain mutable store, render loops read it, and
React only hears about discrete state transitions (never frames).

**The reusable `LiveObject` module** (`src/components/live/` + `src/lib/live-object.ts` + `src/lib/live-anchors.ts`):

| File | What it does |
|---|---|
| `src/lib/live-object.ts` | Shared mutable interaction store (`liveObject`): drag rotation targets, inertia velocities, persistent keyboard spin/tilt, `hovered` piece id, `focused` piece id (two-way hotspot↔node lock), smoothed `hover` energy, GSAP-tweened `pulse`, `status`, and `subscribeLiveObject` for discrete transitions only. `stepLiveObject(delta, reduced)` advances inertia/damping allocation-free; `focusLivePiece` / `clearFocus` own the locked callout state; `triggerPulse` / `resetLiveObject` / `clearLiveObject` own the GSAP timelines. |
| `src/lib/live-anchors.ts` | Shared mutable projection store for the 3D-anchored floating hotspots (`liveAnchors`, `writeLiveAnchor`, `resetLiveAnchors`, `getLiveAnchor`) plus the CSS-rig projection math (`projectRigPoint`, `writeStageAnchorFromPixels`): per-frame normalized stage coordinates (0..1), depth scale, edge fade opacity and visibility for pieces 2–7, written allocation-free by the WebGL scene or the DOM fallback and read by the hotspot layer's rAF loop. |
| `src/components/live/LiveObjectScene.tsx` | R3F `<Canvas>`. `variant="horizon"` / `"nebula"` render the subject-derived **Signal Horizon**: layered 1–10 year forecast ribbons (scene −1 / base / +1 bands) across a signal horizon, four market-signal nodes on stems + tethers (piece 2 Brent Oil, 3 Electricity, 4 Water, 5 AI Core) each drifting on its own phase/speed with sharp event pulses and data packets flowing along the curves — independent micro-motion, no bulk idle spin; rotation comes from the user drag. `"core"`/`"portal"` keep the procedural icosahedron + rings + satellites + seeded additive `THREE.Points` burst. Raycast hover via R3F pointer events on meshes tagged `userData.interactive` (`pieceId`), click focus, drag rotation/inertia, click/tap GSAP pulse. Writes anchor positions every frame with `Vector3.project(camera)` (`projectAnchors` → `writeLiveAnchor`). Theme-aware (`MutationObserver` on `html.dark`): light mode renders darker wireframes + `NormalBlending` dust; palettes follow the CSS `--lo-*` tokens. `lite`/low quality drops DPR to 0.6, `low-power`, fewer segments/particles; geometries disposed on cleanup; reduced motion freezes the pose. |
| `src/components/live/LiveObjectDom.tsx` | CSS-3D fallback used when hardware acceleration is off, WebGL errors, or reduced motion is on. Renders the CSS/SVG **Signal Horizon fallback** for `horizon`/`nebula` (three scenario curve paths + four nodes on stems) or the legacy `perspective` + `preserve-3d` rig (deep-teal core faces, rings, satellites, CSS dust field); projects node positions with `projectRigPoint` + `writeStageAnchorFromPixels` so the floating hotspots track the fallback identically. Shares the same store: pointer hover (`data-live-piece`), drag, tap pulse, click focus, keyboard via the wrapper; stage-proportional pulse (×1–1.5 by stage height), `cursor: grab/grabbing`, rotation-arc parity with the WebGL scene. |
| `src/components/live/LiveObject.tsx` | Public wrapper (`variant: "core" \| "portal" \| "nebula" \| "horizon"`), optional `hotspots?: { id, piece, label, sub?, value? }[]`. Mounts the WebGL scene with `next/dynamic({ ssr: false })` only when the world is `webgl`/`lite`, not reduced-motion, not broken, and the stage is within 240 px of the viewport (`IntersectionObserver`); an error boundary falls back to the DOM object. With `hotspots`, renders a **3D-anchored floating hotspot layer**: calm 26 px circular marker `<button>`s (subtle halo ring pseudo on hover/focus/open, no bracketed corners) positioned per frame from the projected anchors (rAF transform writes, no React render), each with `aria-expanded`/`aria-controls` that clips open with GSAP into a label/sub/value callout (leader line, automatic side-flip, locked state); marker hover/focus/click and 3D node hover/click stay two-way synced through the shared store, Escape clears focus, and drag publishes `data-dragging` so chrome/hotspots step back. The stage is focusable (`role="application"`) with pointer drag (> 6 px) / tap pulse, keyboard arrows + Enter/Space, real Pulse/Reset buttons and an `aria-live` status readout; the canvas is `aria-hidden`, the native cursor is kept, copy/hints stay in the DOM, and reduced motion renders the static composition. |

**Signal Horizon — the subject-derived form.** Following `immersive-3d-web`'s
concept-to-form rule (the subject of LoBot TecnoIndicator is ten-year
commodity forecasts), the generic orbital icosahedron is no longer the primary
object: the Signal Horizon draws layered forecast ribbons across a horizon
with four market-signal nodes mapped to the shared pieces (2 Brent Oil,
3 Electricity, 4 Water, 5 AI Core). Each node drifts on its own phase/speed
with event pulses and flowing data packets — calm at rest, never frozen, and
no bulk rotation; the user's drag adds rotation/inertia. The DOM fallback
renders the same horizon as SVG curves + CSS nodes.

**Placements:** the home hero is a composed split-stage flight deck
(`lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)]`): the reading plate (`FloatPanel`,
`lg:max-w-[36rem]`) sits in the left lane, and the right observation deck
holds the Signal Horizon **unboxed** inside `.hero-horizon`
(`relative h-[44vh] min-h-[260px] w-full lg:h-auto lg:min-h-0 lg:flex-1`, no
longer an `absolute inset-0` full-bleed overlay) above the in-flow compact
terminal (`<ForecastTerminal compact />`, `hidden shrink-0 lg:block mt-3`).
Below `lg` the wrapper (`relative flex min-h-screen`, sticky only at `lg+`)
stacks copy first, then the horizon stage. The hero hides the stage's duplicate
`.live-object__status`/`.live-object__hint` and docks `.live-object__controls`
bottom-right; the canvas mask is centred at 50% 50%:

```tsx
<LiveObject
  variant="horizon"
  hotspots={[
    { id: "hero-oil", piece: 2, label: sc.nodeOil, sub: sc.nodeOilSub, value: "T+10Y" },
    { id: "hero-power", piece: 3, label: sc.nodePower, sub: sc.nodePowerSub, value: "kWh" },
    { id: "hero-water", piece: 4, label: sc.nodeWater, sub: sc.nodeWaterSub, value: "m³" },
    { id: "hero-ai", piece: 5, label: sc.nodeAi, sub: sc.nodeAiSub, value: "8×" },
  ]}
/>
```

The copy wrapper is `pointer-events-none` (the `FloatPanel` wrapper and CTA
row opt back in with `pointer-events-auto`), so drags and hotspot taps pass
through empty space to the live stage; the `hero-livecore` telemetry strip is
kept and the old `hero-reticle` markup was removed. The TecnoIndicator page is
now a split stage too
(`lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]`): a left reading `FloatPanel`
carries `p.features.title`, `p.tagline`, three feature chips and the relocated
`.hud-strip` + mono `04 / live core` call-sign, while the right column holds
the unboxed `.horizon-stage relative h-[70vh] min-h-[520px] w-full` with
`<LiveObject variant="horizon" hotspots={4} />` — the old `transmission`
overlay composed over the 3D nodes is gone. `CoreProblemMap`, `ScenarioChart`,
the launch video and every testid are untouched (`ProductContent.tsx`).

**Light mode and theme awareness were fixed at the root.** The DOM fallback's
pale `--lo-*` tints (which made the object nearly invisible in light mode) are
now deep teals; the rig is sized from the stage (`min(62%, 340px)`, nebula
`min(66%, 430px)`); the core uses real translucent teal faces; `.live-object`
carries its own 7% radial backdrop so it is self-sufficient on any surface;
the CSS fallback gained a CSS dust field, a stage-proportional pulse (×1–1.5
by stage height), `cursor: grab/grabbing` and the same rotation-arc parity as
WebGL. `LiveObjectScene` is theme-aware (a `MutationObserver` on `html.dark`):
light mode renders a darker wireframe with `NormalBlending` dust, and the
scene PALETTES are locked to the CSS `--lo-*` tokens (glow/accent had been
swapped).

**The main world is interactive too:**

- `src/lib/world.ts` gained `pulse`, `hover`, `interactTarget`, `dragSpinX`,
  `dragSpinY` and `interactPulse()`.
- `src/components/world/Scene.tsx` gained `InteractionRig`: one preallocated
  `THREE.Raycaster`, pointer raycast only against `userData.interactive`
  meshes in the active zone (every other frame on `lite`), damped `world.hover`,
  `world.interactTarget` ids, and document `pointerdown`/`pointerup` (ignores UI
  targets and drags > 6 px) firing a GSAP-tweened `world.pulse` decay. The
  zones tag interactive meshes (`origin-core`, satellites/rings,
  `lattice-cage`/`core`, `monolith-orb-*`, `neural-core`/`shell`,
  `portal-ring-*`) and visibly react: core amplitude, orb scale/emissive/jump,
  node brightening, signal acceleration, ring expansion. `CameraRig.tsx` adds a
  subtle pulse FOV/position kick.
- `src/components/world/DomWorld.tsx` gained the CSS-3D fallback interaction:
  pointer drag with velocity tracking and release inertia decaying through
  `Math.exp(-2.6 * dt)` on the GSAP ticker (the same curve as `stepLiveObject`,
  writing `dragSpinX/Y`), hover charge with the rig publishing
  `world.interactTarget = "dom-rig"`, a `cursor: grab/grabbing` affordance, and
  a tap pulse timeline — the no-acceleration world now mirrors the WebGL
  tier's full drag/hover/pulse store contract while preserving the existing
  ScrollTrigger/parallax/reduced-motion guards.
- **Footer regression**: `src/components/Footer.tsx` no longer carries
  `hud-frame` on the wordmark wrapper, removing the stray teal quarter-circle
  bracket above the giant "LoBot" wordmark.

Guarded by `scripts/immersive-upgrade.test.mjs` (see below).

### The world in front — the interactive-foreground pass

A further pass (2026-12-31) made the fixed world a **foreground instrument**
instead of wallpaper: both the live 3D layers and the base text boxes now
read as one explorable space. Guided by the `awwwards-web-design` skill's
`references/webgl-3d.md` (rule 14 crafted accessibility + the DOM-synced
surfaces pattern), it works like this:

- **Pointer contract (superseded the same day by the foreground-universe
  pass below).** In this first pass the WebGL stage layer
  (`.world-stage__webgl`) was the **one interactive surface** of the fixed
  world — `pointer-events: auto` — while `DomWorld` and the `ReadingLayer`
  scrims stayed `pointer-events: none`. The canvas is `touch-action: pan-y`,
  so a vertical scroll gesture always wins on touch; drag handlers
  `preventDefault()` mouse pointers only. Window-level listeners in the
  `InteractionRig` keep the world draggable/clickable even *under* `main`
  copy, and UI controls (`a, button, input, …, [data-no-world-drag]`) are
  excluded from every gesture. The follow-up pass moved the world *above*
  `main` and pinned the entire foreground subtree to `pointer-events: none`,
  so the window-level rigs are now the only pointer path (see next section).
- **Drag-orbit camera slot.** Dragging anywhere outside UI controls steers
  the camera: `world.orbitX/orbitY` (radians, yaw ±π, pitch clamped to
  ±`MAX_ORBIT_PITCH = 0.5`) written at `ORBIT_SENS = 0.0032` rad/px with a
  6 px click slop, `world.orbitHold` while held, and release inertia
  (`orbitVX/orbitVY`, smoothed 0.6/0.4, capped ±3 rad/s) decaying with the
  shared `exp(-2.6·dt)` curve. `CameraRig` composes the offset as a spherical
  rotation *around the spline look-at target* (yaw around world-up, phi
  clamped 0.3–π−0.3), drops pointer-parallax weight by up to 65 % while
  orbiting so the two never fight, and eases the view back at chapter
  boundaries (a new drag kills that tween). While a drag actually steers,
  `html.world-dragging` locks text selection; the class is added only after
  the slop and removed on pointerup/cancel. Reduced motion disables the orbit
  entirely — the composed spline pose is the only pose.
- **Zone anchor projection (WebGL + DOM-rect fallback).** New
  `src/lib/world-anchors.ts`: six allocation-free records
  `{ zone, x, y (normalized 0..1), scale, opacity, visible }`. The
  `ZoneAnchorRig` in `Scene.tsx` writes them every frame with
  `Vector3.project(camera)` (behind-camera detection via the camera-forward
  dot, edge clamp 0.04–0.96 / edge-fade opacity, depth scale from distance)
  and resets the store on unmount; `DomWorld` computes the same anchors from
  the real `.dom-node--0..5` `getBoundingClientRect()` rects (rAF loop; a
  300 ms interval under reduced motion, where the rig is static), so the
  no-acceleration world stays live while the scrub and the CSS spin move it.
- **Zone focus, both directions.** Clicking a zone mesh (raycast hit) — or
  its DOM twin — focuses it: the camera dollies up to 12 % of the distance
  toward that zone and leans its look-at (`damp`ed in and out; reduced
  motion snaps with λ = 1000), the interaction pulse fires, and the DomWorld
  fallback spotlights the focused node (GSAP scale 2.3, siblings dimmed to
  `brightness(0.45)`; instant snap under reduced motion). `Escape` or
  clicking empty space clears the focus; a reduced-motion click still
  resolves the zone with a one-off ray (no half-started drag state).
- **Pages tethered to the world.** `src/components/world/ZoneInstruments.tsx`
  ships two components. `ZoneInstruments` is a fixed, pointer-transparent
  layer (`z-30`) of floating zone instrument `<button>`s positioned per frame
  from the projected anchors (rAF transform writes through refs, zero React
  re-renders per frame), with `aria-pressed` toggling
  `focusWorldZone`/`clearWorldZoneFocus`, a hidden+inert state when the
  anchor is behind the camera, and an orbit-reset chip (label
  `t.product.problem.mapReset`) that appears only while
  `|orbitX| or |orbitY| > 0.02` — clicking it calls `resetOrbit()` and the
  rig eases home. Markers are **quiet and collision-aware** (see *Spatial
  harmony* below): a compact `min-h-[28px]` pill with a dot + `Z-0x` whose
  label expands only on hover/focus-visible/active/paired, and the rAF loop
  caches protected rects for `[data-fp-panel], .hero-horizon, .horizon-stage,
  .live-object__hotspots` (refreshed on resize + every 8th frame) to hide any
  marker projected over a reading surface or live stage (`data-visible="false"`,
  `data-occluded="true"`, `visibility:hidden`, `tabIndex=-1`,
  `pointer-events:none`) unless hovered/focused. The home page mounts it for
  **all six zones** (`hidden sm:block`), labelled from existing i18n keys
  (`t.common.live`, the problem/solution/ecosystem/AI eyebrows, `h.cta.contact`;
  hint `t.product.problem.mapHint`). `ZoneTag` is the in-flow sibling: a single
  quiet locator button (`Z-0x` + label, no decorative hairline/glow dot) that
  shares the same focus store — on the product problem column (`monolith`),
  home chapters 01/03/04 (`fracture` in rose, `monolith`, `neural`), and the
  About / Careers / Policy / Blog page heroes (`neural`, `neural`, `lattice`,
  `lattice`).
- **The scrim steps back, the world steps forward.** The reading scrims were
  lightened so the steerable world reads as depth in front of the page
  instead of behind it: `.reading-layer__base` mid-wash `0.18` (from 0.30+),
  `.reading-layer__column` `0.84 → 0.5 → 0.14` (from `0.84 → 0.68 → 0.24`),
  `.reading-layer__edge` `0.5` — the test-pinned gradient stops survive, and
  the `prefers-contrast: more` overrides are untouched. New
  `globals.css` section `/* world — interactive foreground */` carries the
  `pointer-events: auto` stage rule, the `world-dragging` selection lockout
  and the `.world-zone-instrument` chrome (including its own
  `touch-action: pan-y` and a `:focus-visible` ring).

Every piece above is inert or snapped under `prefers-reduced-motion`: no
orbit, camera focus snaps instead of damping, anchors refresh on a slow
interval, instruments scale 1 and position snap — the composition stays, the
movement goes. Guarded by `scripts/immersive-upgrade.test.mjs` (§8).

### The foreground universe + interactive 3D text boxes

The next pass (2026-12-31) fixed the remaining "background plate" feel: the
universe stopped being *behind* the page and both the live 3D world and the
base text boxes now sit in the **foreground** and are both interactive, like
exploring the universe. The research applied is IGC's *HTML and WebGL
Integration* (recorded in `.github/skills/SKILL.md`): HTML first, a
transparent canvas above the text, window-level input with UI-target
exclusion, and CSS3DRenderer-style panels in 3D space.

**Stacking & pointer-events contract** (`src/components/world/WorldCanvas.tsx`,
`src/app/globals.css`):

| z | Layer | Pointer events | Job |
|---|-------|----------------|-----|
| 0 | `.reading-layer` underlay (`base`, `column`, `edge`) | none | ambient page wash behind the copy; `ReadingLayer` is now its own sibling under the foreground layer |
| 2 | `.vignette` / `.grain` | none | cinematic grade, still below content |
| 10 | `main` + `.glass` / `.reading-sheet` / `.reading-text` / `FloatPanel`s | auto | the crisp, selectable, interactive DOM |
| 20 | `.world-foreground` — `DomWorld` (always) + WebGL `Scene` wrapper (`mode !== "dom"`) | **none** (whole subtree `none !important`) | the transparent foreground universe |
| 30 | `ZoneInstruments` floating zone buttons + `ZoneTag`s | buttons auto, layer none | tethered DOM controls |
| 40 | `Navbar` | auto | chrome |
| 70 | `Cursor` layer | none | decorative accompaniment (native cursor kept) |

- **Transparent foreground canvas.** `Scene.tsx` sets `gl alpha: true`, drops
  `<color attach="background">`, calls `gl.setClearColor(0x000000, 0)`,
  softens fog to lite 26–96 / full 20–118 so only the far journey fades, and
  sets the canvas `pointerEvents: "none"` + `touchAction: "pan-y"`. The old
  desktop right-shift (11 % WebGL / 16 % DomWorld) and left `mask-image` are
  **cancelled** in the final `/* world — foreground universe */` CSS section,
  so the world spans the same viewport as the page. Opacity is capped at
  `0.9` dark / `0.82` light on both tiers; inactive `DomWorld` sits at `0.42`.
- **Inert foreground, live interaction.** The final `/* world — foreground
  coherence */` section pins `.world-foreground` and every `.dom-world` /
  `.world-stage__webgl` descendant to `pointer-events: none !important` (the
  legacy inline `pointerEvents: "auto"` on the stage wrapper is overridden),
  so the universe can never block copy. All world input is window/document
  level: `InteractionRig` raycasts the Raycaster against `userData.interactive`
  meshes, drives drag-orbit (`world.orbitX/orbitY`, inertia
  `exp(-2.6·dt)`), click pulse and zone focus; `DomWorld` routes the same
  store through its CSS rig. `UI_SELECTOR` / `uiSelector` exclude
  `a, button, input, select, textarea, [role='button']` **and**
  `[data-no-world-drag]` (the `FloatPanel` root), so panels keep native text
  selection and clicks. `WorldCanvas` writes `world.px/py` on a passive
  window `pointermove`.
- **Hover affordance.** Raycast hover (WebGL) and rig hover (DomWorld) set
  `html[data-world-hover="1"]` on transitions only → CSS native
  `cursor: crosshair` hint, cleared on leave/reset/unmount.
- **DomWorld foreground parity.** `DomWorld.css` rules now make `.dom-world`
  and `.dom-world__sky` transparent (low-alpha radial gradients), the scene
  centred with no desktop offset, and stars/orbs/grid/scan/planet tuned for
  foreground opacity; it mirrors the WebGL hover flag and keeps the same zone
  anchors/instruments/focus contract.

**`FloatPanel` — interactive 3D text boxes** (`src/components/fx/FloatPanel.tsx`):

- **API.** `<FloatPanel className wrapperClassName max lift as tether tone
  style surfaceStyle {...rest}>` renders a wrapper `data-fp-panel` +
  `data-no-world-drag` with `perspective: 1400px` and
  `transform-style: preserve-3d`, and an inner `data-fp-surface` with inline
  `transform: translate3d(0, 0, var(--fp-z, 0px)) rotateX(var(--fp-rx, 0deg))
  rotateY(var(--fp-ry, 0deg))` (`transform-style: preserve-3d`). Root is
  `group`; optional `tether` adds an `aria-hidden` light streak + dot
  (`tone: "teal" | "rose"`), and a pointer-following radial sheen span is
  driven by `--fp-mx/--fp-my`.
- **Tilt mechanics.** `pointermove` writes `--fp-rx/--fp-ry/--fp-z` via GSAP
  `quickTo` on a local `{ rx, ry, z }` state (no React state per move):
  normalized cursor position maps to `(0.5 - py) * max * 2` /
  `(px - 0.5) * max * 2`; `pointerenter`/`focusin` lift `z` by `lift` px;
  leave/focusout ease back to 0. Tilt is gated to
  `(hover: hover) and (pointer: fine)` non-touch pointers and disabled when
  `prefers-reduced-motion` or `world.reduced`; touch/reduced visitors keep a
  CSS hover/focus-within lift (`group-hover:-translate-y-0.5`,
  `group-focus-within:…`) plus the edge highlight.
- **Where applied.** Home hero copy, `ForecastTerminal`s, chapters 01–05
  (problem cards, constellation/signal cards, flagship ecosystem panel,
  feature cards, telemetry panel, portal CTA); Product hero intro,
  `ScenarioChart`, sticky brief, feature cards, comparison table, audience
  cards and launch CTA; About anthem/values/stack/milestones/community/culture;
  Careers role/belief/operate/hiring cards + apply CTA; Policy rule cards;
  Blog empty state, featured card, post grid and references panel; Footer link
  columns; 404 copy panel.
- **Left un-wrapped on purpose.** The flagship tech marquee strip, Product's
  70vh `LiveObject` Signal Horizon stage (its reading plate beside it is a
  `FloatPanel`),
  `CoreProblemMap` / `CoreProblemScene` and `ApplicantsExplorer` /
  `RoleMindMap` internals, the long-form blog article body sheet, the footer
  wordmark, 404 decorative instruments and small control rows.
- **Foreground coherence CSS.** `[data-fp-surface]` gets
  `backdrop-filter: blur(14px) saturate(135%)` (with `-webkit-` prefix and
  `backface-visibility: hidden`) and hover/focus-within edge highlight, with an
  `@supports not (backdrop-filter…)` near-solid page-colour fallback. No new
  animation or `prefers-reduced-motion: reduce` block was added; motion stays
  in JS/GSAP and the existing DomWorld reduce block.

**How exploring works now:**

- **Drag-orbit on empty space** — gaps, the hero stage, headings outside
  panels: a window-level pointer drag (> 6 px slop, mouse/touch) steers the
  camera (`world.orbitX/orbitY`, release inertia `exp(-2.6·dt)`, reset chip
  in `ZoneInstruments`), while `html.world-dragging` locks selection only
  during an actual drag; reduced motion disables orbit.
- **Select and click text inside panels** — `FloatPanel` roots carry
  `data-no-world-drag`, so drags select text and buttons/links work natively;
  panels tilt/lift with the pointer and show a teal edge on hover/focus.
- **Raycast hover + click + zone focus** — hovering a zone mesh shows the
  crosshair hint; clicking it dollies the camera and spotlights the zone in
  `DomWorld`; `Escape` or empty-space click clears focus.
- **Zone instrument markers** — the fixed `z-30` `ZoneInstruments` buttons
  are pinned per frame to projected zone anchors, toggle focus, and expose
  the orbit-reset chip; `ZoneTag` tethers on pages share the same store.
- **LiveObject stages** — the hero and Product Signal Horizon stages keep
  their own drag/inertia, hover, pulse and 3D-anchored hotspot markers
  (click-open callouts) on top of all this.
- **Reduced motion** — static composition: no orbit, no tilt (CSS lift only),
  camera focus snaps, instruments snap, DomWorld sky frozen.

Guarded by `scripts/immersive-upgrade.test.mjs` (§9).

### Zone ↔ section pairing — the world explains the copy, the copy names the world

A 2026-12-31 pass (guided by the fetched
`scrollytelling-and-parallax-data-visualization` skill — scrolling as part
of the explanation, not navigation; recorded in
[`.github/skills/SKILL.md`](.github/skills/SKILL.md)) made the six 3D zones
and the page content a **bidirectional pair**: interacting with a zone
travels the page to the section it explains, and reading a section softly
lights the zone that explains it.

**The engine** (`src/lib/zone-pairing.ts`):

| Export | What it does |
|---|---|
| `setZoneSectionPairings(pairs)` | Per-page registration of `{ zone, sectionId }[]` (replaces any previous set). With **no** registration, zone `i` falls back to the section carrying `data-chapter={i}` — the home journey pairs itself with zero setup. |
| `navigateToZoneSection(zone, { focus })` | Forward direction: resolves the paired section id and smooth-scrolls via the shared Lenis handle (`scrollToId` waits out the preloader scroll lock and late-mounted sections); `focus !== false` also dollies the camera (`focusWorldZone`). Reduced motion skips the tween and jumps natively (`scrollIntoView`). Called from explicit user actions only. |
| `activateZoneForSection(idOrEl)` | Reverse direction: soft-highlights the zone paired with a section that became current — writes `world.zoneHighlight` and notifies subscribers on transitions only. It never touches `world.zoneFocus`, so the camera never dollies from a scroll the user owns. |
| `subscribeZonePairing(listener)` | Transition-only subscription (the live-object store pattern). Subscribing starts the engine's section observation, so any mounted consumer is enough — home pairs with zero page registration. |
| `resolveZoneSection` / `refreshZonePairings` / `getActivePairedZone` / `getZonePairingSnapshot` / `clearZonePairings` | Paired-id resolution (explicit pairing, else the `data-chapter` fallback), DOM rescan after late registrations, the active zone (-1 when none), a read-only snapshot, and route cleanup (drops the pairs, stops the observers, clears the highlight). |

The engine owns an `IntersectionObserver` over the pairable sections
(`[data-chapter], [data-zone]` — the same `-45% 0px -45% 0px` visibility
band ScrollRail uses, so a section is current while it crosses the middle
10% of the viewport), kept fresh by a `MutationObserver` with one coalesced
rescan per frame. Instrument markers themselves are excluded from
observation (they carry `data-zone`, but they are fixed chrome, not
content).

**The interaction contract** — all three click paths navigate *and* focus:

| Path | Behaviour |
|---|---|
| `ZoneInstruments` marker click | Keeps the existing focus-toggle semantics (second click releases) and always travels via `navigateToZoneSection(zone, { focus: false })` so the toggle isn't undone. Enter/Space are native button clicks. |
| WebGL zone-mesh click (`Scene.tsx` InteractionRig, < 6 px non-drag) | `focusWorldZone` + interaction pulse + `navigateToZoneSection`. The reduced-motion path resolves the zone with a one-off raycast at the click point (the hover raycaster is off) — the same contract, no motion. |
| DOM-tier `.dom-node` tap (`DomWorld.tsx`) | `focusWorldZone` + `navigateToZoneSection` + pulse — the no-GPU tier gets the identical contract. |
| `Escape` / empty-space click | Clear the camera focus **only** — never scroll. |

**The reverse direction is cosmetic only.** When a paired section becomes
current: the instrument marker renders `data-paired-active="true"` with a
quieter bright border/text highlight (no glow shadow); every zone mesh
(`Origin/Fracture/Lattice/Monolith/Neural/Portal.tsx`) blends a damped
+15–30% "paired-active" boost (emissive/opacity/scale per zone) from
`world.zoneHighlight` (λ = 6, instant snap under reduced motion); and
`ScrollRail` renders a small teal tether dot on the rail item whose
chapter index equals the engine's active zone. ScrollRail also re-subscribes
per route (`[pathname]` dep), which re-arms the engine's observers after a
page's `clearZonePairings` teardown — the zero-registration home fallback
survives navigation.

**Per-page pairings** (zone index → section id). Sub-page `Chapter`
indices were renumbered so **chapter index == zone index**, which also
fixed a latent ScrollRail key collision (About's `community` and `culture`
both carried `data-chapter=5`):

| Page | 0 · Origin | 1 · Fracture | 2 · Lattice | 3 · Monolith | 4 · Neural | 5 · Portal |
|---|---|---|---|---|---|---|
| `/` (no registration — fallback) | `origin` | `problem` | `solution` | `ecosystem` | `ai-core` | `contact` |
| `/policy` | `policy-hero` | `employees` | `applicants` | — | — | — |
| `/products/tecnoindicator` | `product-hero` | `audience` | `features` | `problem` | `why` | `cta` |
| `/about` | `anthem` | `milestones` | `deliver` | `community` | `mission` | `culture` |
| `/careers` | `believe` | `operate` | `roles` | `hiring` | `careers-hero` | `apply` |
| `/blog` (list view) | `blog-hero` | — | `posts` | — | — | — |
| `/blog/[slug]` (article view) | `blog-article` | — | — | — | `references` | — |

Every paired section head carries a mono `Z-0x · zonename` call-sign (or
an existing `ZoneTag`); every existing anchor (`#apply`, `#problem`,
`#contact`), testid and core component (`CoreProblemMap`,
`ApplicantsExplorer`, `ScenarioChart`) is untouched.

**Reduced motion:** navigation is an instant native `scrollIntoView` (no
Lenis tween), the paired boost snaps instead of damping, and nothing about
the pairing dollies the camera. Guarded by
`scripts/immersive-upgrade.test.mjs` (§10).

### Spatial harmony — composed stage, quiet instruments (2026-12-31)

The next pass (2026-12-31) answered the issue that the interface between the
live 3D components and the text boxes was too cluttered: rearrange them so
they read cohesively together, with live objects and text boxes in harmony.
Guided by three fetched skills recorded in
[`.github/skills/SKILL.md`](.github/skills/SKILL.md) — `prism`
(`goodman-pro/prism`: Design 40 + Usability 30 = 70 %, spectacle as a
multiplier on a sound interface, DENSITY baseline 4 not cockpit, one dominant
focal element), `hierarchy` (`aladicf/better-web-ui`: grayscale test and
~2-second primary/secondary/tertiary scan) and `user-interface`
(`drawcall-ai/game-skills`: spatial vs screen-space UI placement) — plus
spatial-UI anchoring notes (world-locked default for primary content, minimal
HUD). The research law: **one dominant reading plate + one dominant live 3D
object per section, in reserved lanes, with chrome stepped back.**

- **Home hero flight deck.** Chapter 00 is now a composed split-stage grid
  (`lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)]`): the left lane is the one
  reading `FloatPanel` (`lg:max-w-[36rem]`, copy wrapper `pointer-events-none`
  with the panel opting back in), and the right observation deck
  (`flex flex-col lg:h-[min(72dvh,42rem)] lg:max-h-[calc(100dvh-11rem)]`)
  holds the unboxed `.hero-horizon` stage (`flex-1 min-h-0`) above the
  **compact in-flow terminal** (`<ForecastTerminal compact />`,
  `hidden shrink-0 lg:block mt-3`). The old full-bleed absolute stage and the
  absolute bottom-right `ForecastTerminal` overlay in its orbital cradle are
  gone.
- **Mobile stack.** Below `lg` the hero wrapper is `relative flex min-h-screen`
  (sticky only at `lg+`); the grid stacks copy first and then the horizon at
  `h-[44vh] min-h-[260px]`, so the headline is never covered by the 3D object.
  The canvas mask is centred at 50% 50%; the hero hides the duplicate
  `.live-object__status`/`.live-object__hint` and docks `.live-object__controls`
  bottom-right.
- **Quiet hotspot markers.** `.live-hotspot__marker` changed from the 30 px
  bracketed square to a calm 26 px circle (`border-radius: 999px`) with a
  subtle halo-ring `::before` on hover/focus/open and `::after { content: none }`.
  No new animation or reduced-motion block was added.
- **Collision-aware quiet zone markers.** `ZoneInstruments` markers are now a
  compact `min-h-[28px]` pill with a dot + `Z-0x`; the label span
  (`max-w-0 overflow-hidden opacity-0`) expands only on
  `group-hover`/`group-focus-visible` or `active || pairedActive`, with no glow
  shadows or tether hairline. The rAF tick caches protected rects for
  `[data-fp-panel], .hero-horizon, .horizon-stage, .live-object__hotspots`
  (refresh on resize + every 8th frame) and hides any projected marker whose
  point lies over them (`data-visible="false"`, `data-occluded="true"`,
  `visibility:hidden`, `tabIndex=-1`, `pointer-events:none`) unless
  hovered/focused. `ZoneTag` is simplified to a single quiet locator button
  (decorative hairline and glow dot removed). Focus toggle + navigate pairing
  semantics are preserved.
- **Quiet-marker interaction contract.** Default = compact `Z-0x` pill only
  (label hidden, `tabIndex` driven by visibility, pointer events only while
  visible); hover, keyboard focus-visible, active focus or the paired-active
  state expands the label; any marker projected over a reading panel, hero
  stage, horizon stage or hotspot layer steps back (invisible, not tabbable,
  non-interactive) unless the marker itself is hovered/focused.
- **Product split stage.** Signal Horizon is now
  `lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]`: the left reading plate
  `FloatPanel` carries title, tagline, three feature chips and the required
  `hud-strip` + `04 / live core` literals; the right column holds the unboxed
  `.horizon-stage` with `<LiveObject variant="horizon">` and its four hotspots.
  The old `transmission` copy overlay over the 3D nodes is gone.
- **Page-wide declutter.** Home chapters 01–05 lost the stacked
  `hud-frame`/`hud-strip`/`transmission` chrome, per-card hairlines/dots,
  decoy SVG wires, central orbit rings, drifting chips and duplicate counters;
  each section keeps one `ZoneTag` (fracture/monolith/neural), the tether rail,
  `Parallax` layers (≥5) and one quiet surface on aligned grids. Sub-pages keep
  one locator per section (`ZoneCallSign` or hero `ZoneTag`), calm single
  surfaces (per-card `hud-frame`/`hud-strip`/`transmission` chrome removed;
  only the Product forecast/video card shells remain), aligned grids and fewer
  floating offsets.
- **What stayed pinned.** All zone ↔ section pairings and registrations,
  data-testids, chapter contracts (`#contact` only on chapter 05),
  `FloatPanel` usages, unwrapped core components (`CoreProblemMap`,
  `ApplicantsExplorer`, `ScenarioChart`), required strings
  (`archive-lattice`, `archive tether`, `portal-rings`, `signal 404 · lost`,
  `end of transmission`), reduced-motion behavior (no new reduce blocks; the
  last reduce block remains the DomWorld one) and all hotspot/pairing APIs.

#### Round 2 — adaptive chrome and protected docks (2026-12-31)

A second pass on the same issue: the stages were recomposed, but the live
object's own HUD chrome still sat at full emphasis all the time. Guided by the
`hud-system` skill (HUD as a read-only event-driven consumer; the
dynamic-minimalist God of War / Horizon pattern) and HUD design-principles
research (adaptive beats minimal — appear fast, hold, fade slowly; Tufte
data-ink; elements carry their own contrast), the chrome became adaptive:

- **Adaptive fade rules with hysteresis** (`globals.css` live-object section):
  `.live-object__controls` idles at `opacity: 0.35`, `.live-object__status` /
  `.live-object__hint` at `0.4`, each with a slow `transition: opacity 0.48s
  ease` (fade-out). `.live-object__stage:hover` / `:focus-within` and
  `.live-object[data-engaged="true"]` raise all three to `opacity: 1` at
  `transition-duration: 0.15s` (fast appear). Same element, two speeds, pure
  CSS — no timers, no flicker at the edge of engagement.
- **`data-engaged` from the store snapshot** (`LiveObject.tsx`): the root
  attribute is derived from the existing shared-store snapshot
  (`dragging || focused !== 0 || hovered !== 0`) — no new React state, no
  timers; the HUD stays a read-only consumer.
- **Quiet buttons**: `.live-object__btn` padding reduced to `0.3rem 0.55rem`,
  border alpha `0.3` (`0.35` light mode); the hero's old `opacity: 0.72`
  controls override was removed (the `.hero-horizon` controls keep their
  `bottom: 0.35rem` docked position and share the adaptive idle/engage
  emphasis).
- **Protected docks**: the `ForecastTerminal` root in `HomeContent.tsx`
  carries `data-hud-protected="true"` — a named hook so collision-aware chrome
  recognises the data dock without sniffing class names.
- **Extended marker occlusion** (`ZoneInstruments.tsx`): `PROTECTED_SELECTOR`
  is now a two-literal concatenation — `[data-hud-protected], header, .z-10\.border-y,
  .ticker,` (forecast terminal dock, fixed navbar, flagship announcement band,
  tech marquee) prepended in front of the §11-pinned
  `[data-fp-panel], .hero-horizon, .horizon-stage, .live-object__hotspots`.
  A new `isProtectedPill(px, py)` edge rule also makes the **expanded label
  pill** yield: the anchor is estimated as stretched ~90px toward the screen
  centre (where the label reads) and ±14px vertically, in pure arithmetic on
  the cached rects (no layout reads), so a pill that merely grazes a protected
  dock still hides its marker. The engaged (hover/focus) exception and the
  resize + every-8th-frame rect caching are unchanged; the fixed ScrollRail is
  deliberately unprotected (no stable hook in its markup — noted in the code
  comment).
- **Reduced motion unchanged**: the engage/idle states are opacity-only (the
  idle chrome keeps its pointer events); the no-preference block was split so
  status/hint/controls carry the 0.48s fade while hotspots/markers keep 0.18s,
  and under reduce the cluster simply sits at its idle opacity.

Guarded by `scripts/immersive-upgrade.test.mjs` (§11): home hero split-stage
grid + in-flow compact terminal, Product split stage with no copy overlay,
quiet/collision-aware `ZoneInstruments` + simplified `ZoneTag`, calm circular
hotspot markers + hidden hero duplicate chrome, page-wide Home 01–05/sub-page
declutter, and the sticky-lg / in-flow motion-layout contract — plus (§12)
the adaptive hysteresis + quiet buttons, the `data-engaged` derivation, the
protection hook + extended selector, the pill-overlap edge rule and the
opacity-only motion-safety contract.

#### Round 3 — direct 3D↔text bridge and alignment (2026-12-31)

A third pass made the text boxes and the live 3D pieces **directly interactive
with each other** (not just through floating markers) and aligned the reading
surfaces. Guided by three fetched skills recorded in
[`.github/skills/SKILL.md`](.github/skills/SKILL.md): `threejs-labels`
(`cloudai-x/threejs-skills`: DOM labels over WebGL, `pointerEvents: none` on
display-only overlays, labels glued to the object via per-frame projection,
3D-transformed DOM), `interactive-3d-object` (`nicksonthc/skills`: discrete
state in React on edges only, continuous values in refs/store, one shared hover
slot keyed by piece id, stable pointer handlers, callout tied to select, capped
live overlays) and `threejs-game-ui-designer`
(`majidmanzarpour/threejs-game-skills`: intentional readable responsive UI,
state wiring, hierarchy/HUD zones).

- **New `src/lib/use-live-object.ts` — the DOM↔3D bridge.** `useLiveObject()`
  returns a transition-only mirror of `src/lib/live-object.ts`
  (`getLiveSnapshot` + `subscribeLiveObject`); continuous values (rotation,
  hover energy, pulse) stay in the store's mutable object and are never mirrored
  into React. `useLivePiece(piece)` returns `{ active, focused, hovered,
  handlers }` with `active = hovered || focused`. Handlers: mouse pointer
  enter → `setHover(piece)` (unless dragging), leave → `setHover(0)` only when
  it owns the hovered slot, focus/blur mirror the same hover preview, click →
  `focusLivePiece(piece)` / `clearFocus()` toggle, Enter/Space toggles for
  non-native controls (native buttons/links keep their own activation). Unmount
  cleanup clears only its own hover (`liveObject.hovered === piece`). SSR safe.
  Piece map: `1` core, `2` Brent Oil, `3` Electricity, `4` Water, `5` AI Core.
- **Two-way text ↔ 3D contract.** Every bound text box writes
  `data-live-piece`, `data-live-active` and `data-live-focused` from the shared
  store, so hovering/focusing/clicking the text lights or locks the matching
  Signal Horizon node and opens its hotspot callout, and 3D hover/click
  highlights the matching text box:
  - **`ForecastTerminal` → `TerminalNode`** (`HomeContent.tsx`): real
    `<button>` chips for pieces 2/3/4 with `aria-pressed={focused}`,
    `aria-label`, the hook handlers and the three data attributes. The compact
    terminal body/rows align with `items-stretch` / `justify-between` and a
    three-column chip grid.
  - **Chapter 03 orbital-map → `LivePieceChip`** (`HomeContent.tsx`): buttons
    for pieces 2–5 (`Brent Oil` / `Electricity` / `Water` / `AI Core`) bound
    with `useLivePiece`.
  - **Chapter 02 signal deck → `LiveSignalCard`** (`HomeContent.tsx`): the
    `FloatPanel` card itself takes the pointer handlers/click toggle, plus a
    focusable index `<button>` that locks/unlocks the piece from keyboard or
    click (`stopPropagation`).
  - **`LiveObject.tsx` hotspot wrapper**: each floating hotspot now carries
    `data-live-piece={hotspot.piece}` alongside its existing `data-piece`, so
    the label/callout layer and the text boxes share one identity.
- **CSS bridge** (`src/app/globals.css`, final section
  `/* space UI — live text bridge */`): static transitions for
  border/color/background on `[data-live-piece]`, active/focused state mixes
  using `--color-brand-400` (`55%` active border, `75%` focused border + `10%`
  background), and a `:focus-visible` outline. No animations/keyframes and no
  new reduced-motion block (motion story unchanged).
- **Alignment pass.** Numbered lists use hanging indents so wrapped lines align
  under the text rather than under the marker; staggered card offsets were
  removed in favour of equal-height aligned grids (`lg:items-start` /
  `items-stretch`, `h-full` panels); sibling card padding and vertical rhythm
  align with consistent gaps. Page layout specifics are intentionally not
  pinned by new guards.
- **Guarded by `scripts/immersive-upgrade.test.mjs` (§13, four tests):**
  `use-live-object.ts` exists with `useLiveObject`/`useLivePiece`, the
  `@/lib/live-object` import list, `active = hovered || focused` and the owned
  hover cleanup; `HomeContent` imports `useLivePiece`, `TerminalNode` /
  `LivePieceChip` / `LiveSignalCard` carry the bindings and the piece 2–5 node
  maps; `LiveObject.tsx` hotspot wrapper carries `data-live-piece={hotspot.piece}`
  next to the existing hotspot contract; and the CSS bridge section has
  `[data-live-piece]`, `--color-brand-400` active/focused selectors,
  `:focus-visible`, and no `animation:`/`@keyframes`/new reduce block.

### The scroll contract

```
DOM scroll  ──►  Lenis (smooth)  ──►  ScrollTrigger (chapter progress)
                                              │
                                              ▼
                                     src/lib/world.ts   (plain mutable object)
                                              │
                                              ▼
                         CameraRig.useFrame() ──► camera spline, zones, uniforms
```

- **Scroll is input, never a render trigger.** Scroll events write numbers into `world`; the render loop reads them once per frame. One draw per frame, no React re-renders during scroll.
- **State is a pure function of progress.** Camera position, rotation and FOV are recomputed from `world.ts` each frame, so a scrollbar jump, a reload mid-page or a reduced-motion visitor all resolve to the identical frame.
- **Chapters are DOM sections.** `<Chapter index={n}>` creates one ScrollTrigger (`src/components/fx/motion.tsx`) and adds its progress to `world.chapterProgress`; the sum is the journey position `t` (0 → 5).
- **Sub-pages** set a fixed `routeZone` (`/products/tecnoindicator` → 3, `/about` → 4, `/careers` → 4.6 …) plus a small scroll drift.
- **Lenis owns scroll position, including fragments.** `SmoothScroll` resolves `window.location.hash` on every route change (`scrollToId` → `src/lib/scroll.ts`) instead of blindly scrolling to the top, and every in-page anchor is routed through `scrollToTarget`, so a native smooth scroll can never fight the tween.

#### Cross-route anchors — the "Contact us" contract

Chapter 05 (`#contact` → "05 / portal" → *Ready to make future-ready decisions?*) exists **only** on the home page, while `<Navbar>` renders on every route. The CTA therefore carries a route-aware `href` (`src/lib/navigation.ts`):

| Route | CTA `href` | Click behaviour |
|-------|-----------|-----------------|
| `/` | `#contact` | `preventDefault()` → Lenis scroll to chapter 05, `offset: -20` |
| `/about`, `/policy`, `/products`, `/products/tecnoindicator`, `/blog`, `/blog/[slug]`, `/careers` | `/#contact` | real navigation (prefetched `<Link>`), then hash resolution once the home route mounts |

Because the control is a real `<a>` it also survives middle-click, "open in new tab" and JS-less navigation, and the mobile overlay carries the same link (`data-testid="nav-contact-mobile"`) — the desktop CTA is `hidden sm:inline-flex`, so phones previously had no path to the portal at all.

`scrollToId(id, { offset, maxFrames, settle, settleDelay })` is the piece that makes a deep link land: it polls (rAF, bounded) until the destination section exists **and** the `.no-scroll` lock is released — the preloader holds that lock on a cold load, and the destination chapter mounts a frame or two after the route commits — then scrolls, with one corrective pass after Lenis settles because `ScrollTrigger.refresh()` and late media can shift the section mid-tween. That pass detaches itself on the first `wheel`, `touchstart` or `keydown`, so a visitor who takes over is never yanked back. The same mechanism fixes the blog's `/careers#apply` CTAs, which had the identical failure mode.

### The 2.5D craft layer

| Effect | Where | Notes |
|--------|-------|-------|
| Curtain preloader with % counter | `fx/Preloader.tsx` | Hides the first shader compile, runs once per session, respects reduced motion, skips itself in `dom` mode, completes in ~1.2 s (≤1.5 s), is skippable on any key or tap/click, and is force-hidden by a 2.2 s JS timeout + 2.4 s CSS failsafe |
| Masked line/word reveals | `fx/motion.tsx` → `MaskedLine`, `SplitText` | Initial state is set in JS, so no-JS and reduced-motion visitors see plain readable text |
| Scroll-scrubbed hero dive | `fx/motion.tsx` → `ScrubFade` | Copy fades and lifts while the camera flies into the core |
| Magnetic buttons | `Magnetic` | Cursor-proportional displacement with an elastic release |
| CSS-3D tilt cards with cursor sheen | `TiltCard` | `--rx/--ry/--mx/--my` custom properties, GPU-only transforms |
| Depth parallax | `Parallax` | Different drift speeds per instrument panel |
| Custom cursor | `fx/Cursor.tsx` | Decorative lagging ring + dot (`mix-blend-mode: difference`); the **native cursor is always kept** (no `cursor: none`) |
| Chapter rail + scroll progress | `fx/ScrollRail.tsx`, `Navbar` | IntersectionObserver-driven active state |
| Count-up statistics | `Counter` | GitHub community numbers animate on first view |
| Marquee technology strip | `ui.tsx` → `Marquee` | CSS-driven, pauses on hover |

### Readability over the world

The world is the design; the words are the product. For a while those two were fighting: the fixed
`WorldCanvas` sat behind `main` at `z-0`, so whichever ring, core or lattice was on screen sat directly
behind the headline, the paragraph and the micro-labels — and `.glass` at 0.62 alpha let the shader glow
straight through the cards. The film grain did not help either: it was `z-index: 60`, i.e. a noise field
painted across every piece of text on the site. After the interactive-foreground and foreground-universe
passes the world is instead a *transparent foreground layer* (`z-20`, `pointer-events: none`) above the
copy, while the `ReadingLayer` scrims moved down to their own inert `z-0` underlay — so the copy sits on
a known page-coloured surface and the universe reads as emissive depth in front of it without ever
dimming or blocking the words.

The fix is architectural, not cosmetic. A shader's luminance changes every frame, so a contrast ratio
measured on one screenshot says nothing about the next one; the only stable answer is a *known surface*
between the world and the words ([21st.dev on shader backgrounds](https://21st.dev/blog/react-shader-background-components),
[W3C WCAG 2.2 SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html),
[Bytog on text over gradients](https://bytog.framer.website/blog/readable-text-over-gradient-background)).
Every rule below is enforced by `scripts/readability.test.mjs`, and the repeatable procedure for this kind of
verification lives in [`.github/skills/SKILL.md`](.github/skills/SKILL.md) (the `next-dev-loop` agent skill), with
the "Contact us" case study in [`.github/skills/PLAN-contact-nav.md`](.github/skills/PLAN-contact-nav.md).

#### The layer stack

| # | Layer | z | Job |
|---|-------|---|-----|
| 0 | `.atmosphere`, `ReadingLayer` scrims (`__base`, `__column`, `__edge`) | 0 | page-coloured ambient surface behind the copy (its own inert underlay) |
| 1 | `.vignette`, `.grain` | 1, 2 | cinematic grade — **below** the content, never over the type |
| 2 | `main`, `.glass`, `.reading-sheet`, `.reading-text`, `FloatPanel`s | 10 | the reading surface itself — crisp, selectable, interactive DOM |
| 3 | `.world-foreground` (`DomWorld` + transparent WebGL `Scene`) | 20 | the foreground universe; `pointer-events: none` subtree, transparent canvas |
| 4 | `ZoneInstruments` (buttons) / `ZoneTag`s | 30 | tethered world controls |
| 5 | `Navbar` | 40 | chrome |

`ReadingLayer.tsx` is server-rendered in `WorldCanvas` (as its own `z-0` underlay sibling of the
foreground layer), so the first paint — before any WebGL, before hydration — is already readable. It is
`aria-hidden` and `pointer-events: none`: it is a colour, not a control.

#### The composition — both are displayed

The scrims alone would flatten the world into a gradient, so the layout moves too:

- **`lg+`** — the early passes translated the WebGL stage `11%` right (`16%` for the CSS-3D fallback)
  with a left `mask-image` feather; the final `/* world — foreground universe */` CSS cancels both
  (`transform: none`, `mask-image: none`) so the foreground universe spans the full viewport over the
  page. The reading column scrims live in the `z-0` underlay and were lightened
  (`0.5` → `0.14` mid gradient, base mid `0.18`, edge `0.5` — test-pinned stops retained) so the
  steerable world reads as depth while the copy stays on a known page-coloured surface. Nothing is
  scaled, so the canvas keeps its native resolution.
- **below `lg`** — content is full width; the world stays centred, the scrim flips to a vertical band,
  and the universe is read over and in the gaps between sections.
- **reduced motion** — the scrims stay; only motion is removed. A visitor who asked for less movement
  still gets the same composition.
- **`prefers-contrast: more`** — the one place where the world is *supposed* to nearly disappear: the
  base wash goes to `0.94` and the column to `0.96` page alpha, the halo and the panel blurs switch
  off, and the DOM is untouched.

The world is never hidden to make text readable: no `display: none`, no zero-opacity layer, and
`scripts/readability.test.mjs` fails if a scrim is ever shipped that way.

#### The surfaces

| Surface | What it is | Where |
|---------|-----------|-------|
| `.reading-text` | A page-coloured text halo (`--page` at 92 % / 72 %), inherited by the words | page heroes, section heads, the home hero (badge, headline, subtitle, stats, scroll hint), the core-map caption, rail labels |
| `.reading-sheet` | A feathered page-colour backdrop with a 16 px backdrop blur, masked with a radial gradient | the blog article body — a 700-word column centred over a shader needs a sheet, not a halo |
| `.glass` | Raised to `0.80` alpha dark / `0.86` light (was `0.62` / `0.72`) | every card, panel and chip |
| `.text-gradient` | Re-stopped for the light theme; **longhands only**, clip re-declared in the override, no `filter`, solid-colour baseline inside `@supports` | the hero accent line |

Gradient type has its own contract, because two ordinary-looking declarations can silently destroy it:

- `background-clip: text` paints with a transparent fill, so an inherited `text-shadow` renders as a
  blurred blob instead of a halo — `.reading-text` cancels the shadow on gradient type instead.
- **Never** use the `background` shorthand on the element. It resets every background longhand it does
  not list, `background-clip` included, back to `border-box`; a *separate* rule (a theme override, say)
  outranks the base rule's clip, the gradient then paints its whole box, and `color: transparent` hides
  the glyphs — the headline becomes a blurred rectangle. Longhands (`background-image`) only, and the
  clip is re-declared in every override.
- **Never** put a `filter` on it either: Chromium rasterises a filtered element into its own layer and
  clips the glyphs at that layer's edge. The previous pass's `drop-shadow` was removed for that reason;
  separation comes from the reading column behind the hero.
- The fill only goes `transparent` inside `@supports (background-clip: text)`, so an engine that refuses
  the clip shows readable solid text rather than a gradient block ([MDN's advice](https://developer.mozilla.org/en-US/docs/Web/CSS/background-clip)).

Because the failure needed *two* rules to combine, the guard is a miniature cascade rather than a grep:
`scopedCascade()` in the test file applies every rule that can match `.text-gradient` in specificity
then source order — **modelling the shorthand reset** — and asserts the winning `background-clip` is
`text` in both themes.

#### Contrast, measured

Ratios are computed with the WCAG 2.2 relative-luminance formula in `scripts/readability.test.mjs`,
against both page surfaces (`--page` and `--page-2`), in both themes:

| Token | Before | After | Requirement |
|-------|--------|-------|-------------|
| `--ink-mute` (light) | 3.67:1 ❌ | **4.80:1** / 4.50:1 | 4.5:1 — micro-labels |
| `--ink-mute` (dark) | 5.49:1 | **6.76:1** / 6.50:1 | 4.5:1, with headroom for the veil |
| `--ink-soft` (light / dark) | 6.93:1 / 11.11:1 | unchanged | 4.5:1 — body copy |
| `--ink` (light / dark) | 17.73:1 / 18.46:1 | unchanged | 7:1 |
| `.text-gradient` stops (light) | 1.40:1 – 1.82:1 ❌ | **5.07:1 – 7.18:1** | 3:1 large text |

The scrims are built from `--page-rgb` (`rgb(var(--page-rgb) / 0.84)`) rather than `color-mix()`:
Lightning CSS transpiles `color-mix()` to a legacy `var(--page) 100%` declaration, which for a scrim
means *an opaque sheet over the entire world* — the exact bug this pass exists to prevent. A test
asserts the channels stay in sync with `--page` and that no scrim reintroduces `color-mix()`.

#### The guards

`scripts/readability.test.mjs` (24 tests) checks the WCAG maths on the real tokens, that the reading
layer exists and is inert and below `main`, that grain sits below the content, that the reading column
is page-solid on the copy side and clear on the stage side, that the desktop shift is desktop-only and
masked with a matching CSS-3D offset, that reduced motion keeps the scrims, that the halo never reaches
gradient type, that the halo is actually applied to the copy that sits on the world, and that the
gradient headline survives the cascade — computed `background-clip: text` in light *and* dark, no
shorthand, no filter, and a solid baseline outside `@supports`.

### The type system

The whole type system is self-hosted through **Fontsource** and imported in
one place, `src/app/fonts.css`: four families, all split by `unicode-range`
so an English visitor downloads only the Latin subset while `vi` readers get
the Vietnamese one, all open-licence (OFL), no third-party font CDN and no
request to a blocking origin. There is **no `public/fonts/` folder and no
preload** — Fontsource emits hashed filenames, so there is no stable URL to
preload in `layout.tsx`; every face loads lazily with its own `font-display`
rules.

| Role | Family | Axes / weights | Where it is used |
|---|---|---|---|
| Display | **Bricolage Grotesque Variable** (Fontsource) | wght 200–800 + optical size | `.display-xl`, `.display-lg`, `.display-md`, `.font-display` |
| Text / UI | **Geist Variable** (Fontsource) | 100–900 | body copy, nav, cards |
| Labels + figures | **Geist Mono Variable** (Fontsource) | 100–900 | eyebrows, HUD numerals, chart axes, chips |
| Accent | **Instrument Serif** (Fontsource) | 400 roman + italic | one italic word in page headlines |

Why these: Bricolage is the display grotesque the 2026 pairing surveys reach
for when a brief says "not another Inter site", and the variable opsz axis
lets the display voice tighten as it grows; Geist is the free neighbour of
ABC Diatype (the studio grotesque in most Awwwards type honours); Instrument
Serif is the most-paired display serif of the year and gives the single
italic accent word real contrast. Geist and Geist Mono stay in the body and
data roles so the interface remains calmer than the display voice. All four
families are OFL, so nothing here needs a per-view licence.

The details that do the work:

- **Per-size tracking**: with `font-optical-sizing: auto`, tracking tightens from `-0.04em` at
  `display-xl` down to `-0.025em` at `display-md` (the bigger the type, the tighter the tracking).
- **Optical alignment, not a fake indent**: display classes use `hanging-punctuation: first last` and an
  explicit `padding-inline-start: 0`, so quote marks and asterisks may hang into the margin while the
  first glyph stays flush with the column. `text-indent` is gone from the codebase — it only ever moved
  the *first* line, which made headings such as *"LoBot's open‑source community"* look mis-set.
- **One serif accent word**: `SplitText` / `MaskedLine` take `accentLast`, which sets the final word in
  Instrument Serif italic (`PageHero` uses it everywhere, so "A clear policy for every employee at
  *LoBot*" ends on the serif; the home hero accents *leaders*). The mask around the accent is padded so
  the italic overhang is never clipped by the reveal.
- **Numerals**: `font-variant-numeric: tabular-nums lining-nums` on `body`, so prices, dates and stats
  line up in columns.
- **Wrapping**: `text-wrap: balance` on display type, `text-wrap: pretty` on paragraphs, `hyphens: none`
  and `overflow-wrap: break-word` so a long word never breaks mid-syllable.

### TecnoIndicator launch video

`src/components/pages/ProductContent.tsx` puts the official launch video — `/video/blog/official tecnoindicator launch.mp4` — in its own section (`SectionHead index="00"`) between the illustrative dashboard (`ScenarioChart` in `PageHero`) and the "Core problem" chapter. Title, description and `aria-label` live in `product.launchVideo` in all three locales. The `<video>` uses `controls`, `playsInline`, `preload="metadata"`, `loading="lazy"`, explicit `width={1280}` / `height={720}`, a rounded `aspect-video` frame, and a `<source type="video/mp4">` fallback; `scripts/ui-regressions.test.mjs` asserts its position and copy.

### TecnoIndicator forecast chart

`src/lib/forecast.ts` owns the scenario numbers (min / avg / max over a ten-year horizon) and derives
the SVG from them. This replaced hand-written path strings that had the min and max geometry the wrong
way round: SVG `y` grows downwards, so the "max" line was drawn under the "min" line and the Min / Max
buttons looked swapped. A higher forecast is now always a higher line, the markers follow whichever
scenario is selected, and `scripts/forecast.test.mjs` fails if the geometry is ever inverted again.

The second half of that bug was semantic, not geometric, and is what made it come back:

- **Buttons are keyed by slug**, never by the position of an item in an array, and they are stacked in
  the same order as the lines (`Max`, `Avg`, `Min` — `SCENARIO_ORDER`). The top button therefore always
  highlights the top line, so "Min" can no longer read as "Max".
- **Every line is named at its right end together with its ten-year value** (`Max 86.1`, `Avg 75.9`,
  `Min 68.6`), and the legend under the buttons repeats the reading rule (higher line = higher
  forecast), translated through `product.chart` in all three locales.
- Inactive lines drop to 18 % opacity, so the selected series is unmistakable at a glance.

`scripts/ui-regressions.test.mjs` asserts the button order, the slug keys and the value tags.

### The core-problem mind map

The "Core problem" chapter of `/products/tecnoindicator` is a **constellation you can steer**: a glowing
core in the middle, four branches reaching into the corners, and four cards that light up their branch
when you touch them. Two depth layers build it, so a machine with no WebGL loses the depth but never the
map.

**Layer 1 — three.js (`src/components/product/CoreProblemScene.tsx`).** A wireframe icosahedron with an
inner sphere, an additive halo sprite and two counter-turning torus rings sits at the hub. Each of the
four branches is a `QuadraticBezierCurve3` from the hub to a satellite on the tilted ring
(`ringPoint(index, 4, 1.9)` in `src/lib/coremap.ts`), drawn with drei `<Line>` in additive blending,
carrying two travelling beads; a faint tail runs on outward until it slides under its own card, so the
branch visibly *becomes* the card. Behind it: two seeded starfield layers (340 / 120 points) and two
nebula sprites. There is **no post-processing pass** — the glow is additive sprites at 1× resolution,
which is ~90 % of a bloom pass's look for a fraction of the fill cost, and `NoToneMapping` keeps the
additive colour from being desaturated by ACES.

The canvas is `ssr: false` + `dynamic()`, mounts only when the GPU probe reports `webgl` or `lite`, and
only once the section is within 240 px of the viewport; it parks its loop (`frameloop="never"`) as soon
as it leaves. The `lite` tier gets `dpr 0.7`, `low-power` and a third of the stars — same picture, a
third of the work. An error boundary sits around it: if the context dies after the probe said yes, the
canvas unmounts and the CSS map below simply is the map.

**Interaction, all of it real.**

| Gesture | What happens |
|---|---|
| Drag the stage | The constellation orbits. Horizontal drag spins the rig, vertical drag tilts it, clamped to ±`ORBIT_LIMITS.pitch`. The pointer writes into a ref the scene reads, so a drag never re-renders React. |
| Hover a card | Its branch brightens, its node scales ~30 %, its beads speed up, the other three recede to 45 %. |
| Click / `Enter` on a card | *Focus*: the rig turns along the shortest path until that branch is **edge-on to the side its own card sits on** — beside the hub, never underneath the badge — the camera dollies 7.2 → 6.4, the hub badge switches to that problem's tag and number, and `aria-pressed` carries the state. |
| `Escape` / reset control | Back to the whole map: focus cleared, orbit offset and pitch returned to zero. |
| Nothing at all | Slow auto-spin, breathing hub, drifting beads — then everything idles when the section scrolls away. |

Reduced motion removes the spin, the beads, the breathing and the hub's orbit ring; the map still
responds, it just stops moving on its own.

**Layer 2 — CSS 3D (`src/components/product/CoreProblemMap.tsx` + `.coremap*` in `globals.css`).**
`perspective: 1400px` with a `preserve-3d` rig, the four cards at two different `translateZ` depths
(`--depth`: 34 px for the leading pair, 10 px for the trailing pair), an SVG tether layer stretched over
the stage, and a hub badge that reads out the focused problem inside a dashed orbit ring. Without WebGL
this layer is the *entire* map: hardware acceleration being off changes the depth, not the reading.

**The control bar.** Everything you can *do* to the map lives in one in-flow row directly under the
stage — the "Drag to orbit" hint on the left, the "Reset view" chip on the right — and the caption
sentence sits below that bar, never beside it. That is a fix, not a flourish: the first version
absolutely positioned both chips inside the stage (`bottom: -2.6rem`, `bottom: -2.4rem`), which takes
them out of the flow, so "Reset view" printed itself straight across the caption
([thoughtbot on absolute positioning vs. grid stacks](https://thoughtbot.com/blog/absolute-positioning-with-css-grid)).
Both chips now keep their box when hidden (`visibility: hidden`, not `display: none` or bare
`opacity: 0`), so the reset chip can appear the moment there is something to reset without moving a
single pixel of the row — and while hidden it is out of the tab order and out of the accessibility tree
([Sablonnière on grid stacks and reserved space](https://www.hsablonniere.com/prevent-layout-shifts-with-css-grid-stacks--qcj5jo/)). The bar also has a reserved `min-height`, the caption is capped
at `32rem` with `text-wrap: balance`, and on touch the drag chip drops out while the reset chip stays
(tapping a card still focuses it).

**Why the text stays in the DOM.** The four faults are real `<span>`s inside real `<button>`s inside a
real `<ol>`: they stay selectable, searchable, translatable, tab-reachable and readable by a screen
reader, and the wording still lives in `product.problem.items` with a one-word `tags[]` parallel array
(the node label) plus `mapLabel` / `mapHint` / `mapReset` / `mapDrag` for the chrome. A canvas could not
carry them without losing all of that.

**The geometry is a pure module**, so `scripts/coremap.test.mjs` asserts the parts a screenshot would
show but never name: the four satellites share one tilted ring, they are evenly spaced, every card gets
exactly one wire, every wire lands on the hub, the tether box keeps wires out of each other's cards,
`rotateY` preserves length and inverts itself, and — the one that matters most — after rotating to
`focusYaw(i, side)` the satellite lands edge-on at its card's side, at ring radius: far enough from the
hub badge to stay visible, and never foreshortened out of its own branch.

### The applicants explorer

The policy page used to answer "what do I need to apply?" with two cards of prose — one of them a
900-character paragraph hiding five separate requirements. It is now an explorer
(`src/components/policy/ApplicantsExplorer.tsx`):

1. **Seven role cards** — every role LoBot hires for, grouped by department, real `<button>`s with
   `aria-pressed`. The first role is selected on load, so the panel is never empty.
2. **A requirements mind map** (`RoleMindMap.tsx`) — the role sits in the centre; four branches carry
   *CV essentials*, *every applicant*, *this role* and *what happens next*. Each requirement is its own
   leaf, so nothing hides inside a sentence. The wires are an SVG layer drawn with `strokeDasharray`
   over a CSS grid of real HTML nodes: the labels stay selectable, translatable and readable by
   assistive tech, which a canvas would have cost.
3. **A timeline** of the four stages (send CV → first round → Executive Board → final answer), plus a
   ready-made `mailto:` for the selected role.

The data lives in `policy.applicants` in all three locale files as structured arrays
(`cv[]`, `core[]`, `steps[]`, `roles[]` — each role carries `dept`, `title`, `icon` and `items[]`), and `scripts/i18n-policy.test.mjs` fails the build if a
locale loses a branch or lets a requirement grow back into a paragraph.

Layout: radial on `lg+` with bezier wires, a stacked rail below that breakpoint (wires hidden).
Motion: GSAP draws the wires and staggers the branches on every selection, and is skipped entirely
under `prefers-reduced-motion`.

#### Role emblems — the icon inside "You are applying for …"

The centre node opens with an emblem tile so the card reads as *this* role and not as a generic
placeholder. Every open role names its own glyph in the locale files (`roles[].icon`), and the same
emblem appears on that role's button in the picker, so button and card always agree:

| Role | Emblem | Why |
|---|---|---|
| Software Engineer | `code` | angle brackets either side of a slash |
| DevOps Engineer | `pipeline` | two nodes joined by a deploy arrow |
| HR Specialist | `users` | two overlapping heads and shoulders |
| External Relations Coordinator | `link` | a two-part chain — the partnership itself |
| Market Research Analyst | `search` | the magnifier is what research looks like |
| Content Manager | `pen` | a pencil, nib down |
| Graphic Designer | `layers` | stacked artboards |

The glyph names live in `DEPT_GLYPH` / `roleGlyph()` (`RoleMindMap.tsx`) as a fallback, so a missing
`icon` in a translation still resolves — first by department, then to `users`. The emblems follow the
icon rules the rest of the site uses: **24 px grid with a 20 px live area, one 1.6 px stroke,
`currentColor`, round caps and joins**, drawn at the size they ship at, and each sits in a
**40 px rounded tile** rather than on the text baseline — a same-size container is what makes a row of
asymmetric glyphs line up.

Alignment is optical, not arithmetic: the tile is `place-items: center` with **1 px of bottom padding**,
because a glyph inside a square reads low even when the numbers say it is centred; and the two monospace
lines above and below the role name carry `margin-inline-end: -0.2em / -0.16em` to cancel their trailing
letter-spacing, which otherwise drags centred text half a letter-space to the left. Emblem, label, role
and department therefore share one optical axis, and `scripts/ui-regressions.test.mjs` asserts both
corrections.

### The anthem player

The About page opens on LoBot's anthem. The player is a single long bar that spans the card instead of
a boxed-in strip: the component itself carries no width cap, `AboutContent` gives it its own full-width
row under the chapter head (it used to sit in the narrow column of a `0.9fr / 1.1fr` grid, which is why
the seek track looked stubby), and the range input uses the shared `.seek` class — an 8 px track with an
18 px teal thumb, a grab cursor and a focus ring — instead of the default 6 px browser slider. Time
elapsed, remaining time and the track title sit on the bar, and playback errors fall back to a
translated alert.

### Community stat logos

The **"LoBot's open‑source community"** chapter (About, `06`) shows six live GitHub stats. Each card
now leads with its own respective logo — the same teal emblem tile the Mission and Culture cards use
(`h-11 w-11`, `border-teal-400/25 bg-teal-400/10`) — so the six stats are tellable apart at a glance
instead of by reading every label:

| Stat (slug key) | Logo | Meaning |
|-----------------|------|---------|
| `developers` | `code` — `</>` brackets | developers (est.), humans + agents combined |
| `humans` | `users` — two people | human contributors |
| `agents` | `bot` — robot head | AI Agents & Bots (`Bot`-type / `[bot]` accounts) |
| `contributions` | `gitCommit` — ring on a horizontal line | commits across repos |
| `pulls` | `gitPullRequest` — two ring nodes joined by a branch curve | pull requests |
| `forks` | `gitFork` — two top nodes joining into one bottom node | forks |

The marks live in `src/components/Glyphs.tsx` alongside the other 43 glyphs: one shared 24px grid,
single-path `currentColor` strokes with round caps/joins, drawn with the same arc idiom as the existing
`target`/`globe` glyphs. `code`, `users` and `bot` already existed and were reused; `gitCommit`,
`gitPullRequest` and `gitFork` are new, following the canonical geometry fetched from GitHub's Primer
Octicons and Lucide's `git-commit-horizontal` / `git-pull-request` / `git-fork` (no new npm dependency:
no Octicons/Lucide package was added). The two highlight cards keep their existing logos — the GitHub
mark for Most Active Developer, `/images/badge/lobotmostactiveproject.png` for Most Active Project.

Per the fetched **`icon-design`** skill (skills.sh `arnavpuri/designskills`, recorded in
`.github/skills/SKILL.md`): one style per set, icons matched to the library that already exists, and
**decorative next to a visible label** — each tile is `aria-hidden="true"` (the `Glyph` component hides
itself too) because the translated label under the number already names the stat in en/es/vi, so no
locale copy changed and screen readers hear the label, never a duplicated logo name. Cards are keyed
by a stable slug (`data-testid="community-stat-icon-<slug>"`, `data-glyph="<icon>"`), never by the
translated label. Live counting in `src/lib/github.ts` is untouched. Plan:
`docs/plans/2026-12-28-community-stat-logos.md`; guards: §7 of `scripts/ui-regressions.test.mjs`
(exact key→icon mapping, six distinct icons, every glyph present in `Glyphs.tsx`, tile above the
counter).

### Performance & accessibility budget

- **Quality tiers**: the probe picks the renderer (see *Three renderers, one design*), then `detectQuality()` downgrades `webgl` further on a coarse pointer, a viewport under 900 px or ≤ 4 cores. `lite` and `dom` already run the reduced particle counts (420 dust points instead of 2,600, 36 neural nodes instead of 90, and so on).
- **`dpr`** is capped at 1.75 on high tier; `antialias` is off because bloom + high-density geometry carry the edges.
- **Shader warm-up** via drei `<Preload all />` so the first reveal of a zone doesn't stall.
- **Only `transform`, `opacity` and shader uniforms animate.** No layout-affecting properties are tweened.
- **Reduced motion** (`prefers-reduced-motion: reduce`) disables Lenis smoothing, GSAP reveals, parallax, tilt, the preloader and post-processing, freezes the camera drift and the `Starfield` drift, turns the CSS-3D sky into a static starfield/planet (no meteors), and leaves a static, fully readable composition.
- **No WebGL?** The `dom` tier is a full CSS-3D world (not a gradient placeholder), with its own 3-depth CSS starfield, ringed planet and meteor streaks; `webglcontextlost` downgrades to it live, and all content is server-rendered HTML either way. The three.js chunk is never even fetched in `dom` mode.
- **Restrained post-processing**: Bloom only passes hotspots above luminance `0.9` at strength `0.28` dark / `0.18` light and radius `0.55`; the `Vignette` is kept, and the whole post chain is skipped in `lite` and reduced motion. The WebGL `Starfield` is one additive `THREE.Points` draw call — 840 points full, 300 lite — with seeded geometry and no textures.
- **Keyboard + cursor accessibility**: the first focusable element is a `.skip-link` to `#main` (`<main id="main" tabIndex={-1}>`), focus styles are visible via `:focus-visible`, and the custom cursor is only a decorative accompaniment — the native cursor is always kept (no `cursor: none`). The preloader completes in ~1.2 s (≤1.5 s) and can be skipped with any key or tap/click.
- The canvas stays `aria-hidden` and every interaction target is real DOM. Since the foreground-universe
  pass the entire foreground layer (`.world-foreground`, z-20) — `DomWorld` and the transparent WebGL
  canvas — is a `pointer-events: none !important` subtree, so copy, `FloatPanel`s, hotspots and controls
  in `main` (z-10) always receive the pointer; the world is driven by window/document-level raycast and
  drag-orbit rigs with `UI_SELECTOR` / `[data-no-world-drag]` exclusion and the canvas keeps
  `touch-action: pan-y` so scroll is never hijacked. Reduced motion disables the FloatPanel tilt too
  (CSS-only lift fallback remains).
- **Backgrounds stay quiet.** The hero orb was cut back hard in this pass: the additive glow disc is
  gone from the WebGL chapter and the CSS rig lost its halo and outer ring, so no large opaque shape
  sits under the headline. The rest of the world is now held back by the reading layer, which also
  moves the desktop stage off the copy column (see *Readability over the world*).
- **Contrast is enforced, not hoped for.** `--ink`, `--ink-soft`, `--ink-mute` and the light-theme
  gradient stops are measured against both page surfaces in both themes by
  `scripts/readability.test.mjs`; the grade layers sit below the content, so no noise field crosses a
  glyph.
- **Split headings keep their spaces.** `SplitText` renders plain `[data-word]` inline-block spans
  separated by real space text nodes and animates only `transform` / `opacity`. The earlier per-word
  `overflow: hidden` masks were removed: they distorted line rhythm, forced hyphenated compounds to
  break, and required padding hacks. `scripts/ui-regressions.test.mjs` now fails if the masks, the
  `text-indent` or a glued-together word list ever come back.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** latest LTS (v22+ recommended)
- **Next.js** latest (currently v16.4.5)
- **PostgreSQL** database (local or managed like Neon, Supabase, etc.)

### Installation

```bash
# Clone the repository
git clone https://github.com/LoBot-LLC/homepage.git
cd homepage

# Install locked dependencies (reproducible builds)
npm ci
```

### Environment Variables

Create a `.env.local` file in the project root with the following variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | For persistence/health | PostgreSQL connection string (e.g., `postgresql://postgres:postgres@localhost:5432/app_db`); blog routes can use seed posts without a reachable database |

> **Note**: The database is required at runtime for persisted blog posts and the health endpoint. If unreachable, the blog gracefully falls back to seed posts and only the health endpoint returns 500. During CI/build, a placeholder URL is used because Next.js imports the database module during compilation but does not connect to it (all DB routes are `dynamic = "force-dynamic"`).

### Database Setup

The app uses Drizzle ORM with PostgreSQL. The database schema is managed via Drizzle Kit (`drizzle.config.json`). The blog tables (e.g., `blog_posts`) are created automatically on first use via the idempotent `ensureReady()` logic in `src/lib/blog.ts` — no manual migration step is required for basic local setup.

A local PostgreSQL instance is recommended for development; alternatively, use any managed PostgreSQL provider (Neon, Supabase, AWS RDS, etc.).

### Development

```bash
# Start development server with Turbopack
npm run dev
```

Visit `http://localhost:3000` to see the site. The WebGL world is loaded with `next/dynamic({ ssr: false })`, so it hydrates right after the first paint — no Three.js code in the server bundle.

### Production Build

```bash
# Type-check, lint, and build for production
npm run typecheck
npm run lint
npm run build

# Start production server
npm run start
```

---

## 🛠 Tech Stack

### Homepage

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router, Turbopack, Route Handlers, typed routes) | 16.4.5 |
| UI | React / React DOM | 19.2.6 |
| Language | TypeScript | ^5.9.3 |
| Styling | Tailwind CSS 4 + `@tailwindcss/postcss` + PostCSS, custom `@theme` tokens and hand-written CSS layers | 4.1.17 / 8.5.8 |
| Typography | **Bricolage Grotesque Variable** (display, wght 200–800 + optical size), **Geist Variable** (text/UI), **Geist Mono Variable** (labels/figures) and **Instrument Serif** (accent, 400 roman + italic) — all self-hosted through Fontsource in `src/app/fonts.css`, `unicode-range` subsets, no `public/fonts/` folder | 5.x |
| 3D renderer | `three` | ^0.187.0 |
| 3D bindings | `@react-three/fiber` | ^9.8.2 |
| 3D helpers | `@react-three/drei` (`Preload`) | ^10.7.9 |
| Post-processing | `@react-three/postprocessing` + `postprocessing` (`Bloom` threshold 0.9, intensity 0.28/0.18, `Vignette`) | ^3.2.2 / ^6.39.6 |
| Space backdrop | `src/components/world/Starfield.tsx` (single additive `THREE.Points` draw call, 300 lite / 840 full, seeded, frozen under reduced motion) + CSS starfield/planet/meteors in `DomWorld.tsx` | three 0.187 |
| Renderer capability | `src/lib/world-mode.ts` — strict/lenient WebGL2 probe, renderer-string classification, `webgl` / `lite` / `dom` resolver, `useSyncExternalStore` state | — |
| Readability | `.reading-layer` scrims (`src/components/world/ReadingLayer.tsx`), `.reading-text` halo, `.reading-sheet` feathered column, `--page-rgb` scrim channels, WCAG token guards | — |
| Section-level 3D | `CoreProblemScene.tsx` — a second, lazy `<Canvas>` (react-three-fiber + drei `Line`, additive sprites instead of a bloom pass) that reuses the same tier decision as the world, orbits on drag and eases to a focused node; the CSS-3D stage stands alone without WebGL | three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7 |
| Tests | Node's built-in test runner (`node --test`) with native TypeScript type stripping | Node 22 |
| Motion | `gsap` (ScrollTrigger) + `@gsap/react` (`useGSAP`, `matchMedia`, `gsap.context` cleanup) — the GSAP ScrollTrigger-driven chapter journey: each DOM chapter is one ScrollTrigger whose progress sums into the camera spline, and all reveals/parallax/tilt run through GSAP; pulse timelines (live object, world, DomWorld) use GSAP, hotspot callout clip-open/entrance timelines use GSAP (`clipPath` inset + `power3.out`), DomWorld drag inertia uses `gsap.quickTo`; every new space-UI animation is declared only inside `prefers-reduced-motion: no-preference` | ^3.15.1 / ^2.1.2 |
| Interactive 3D panels | `src/components/fx/FloatPanel.tsx` — CSS perspective/preserve-3d plates above the page: GSAP `quickTo` writes `--fp-rx/--fp-ry/--fp-z` on fine-pointer pointermove, hover/focus-within lift, optional tether streak (`tone`), `data-no-world-drag` so text selection stays native, reduced-motion/touch CSS lift fallback, `[data-fp-surface]` backdrop-filter + edge highlight with `@supports` fallback | gsap 3.15 / CSS 3D |
| Foreground universe | `WorldCanvas.tsx` z-20 `.world-foreground` inert layer (`DomWorld` + transparent WebGL `Scene`) over `main` z-10, separate z-0 `ReadingLayer` underlay; `Scene.tsx` `alpha: true`, `setClearColor(0x000000, 0)`, no scene background, calmed fog (26–96 lite / 20–118 full), canvas `pointerEvents: none` + `touchAction: pan-y`, desktop shift/mask cancelled in CSS, opacity caps 0.9/0.82 (inactive DomWorld 0.42), `html[data-world-hover="1"]` crosshair hint; window-level `world.px/py`, raycast/drag/click/zone-focus with `[data-no-world-drag]` exclusion | three 0.187 / R3F 9.8 |
| Live interaction | Reusable `LiveObject` (`core`/`portal`/`nebula`/`horizon`; subject-derived Signal Horizon with four market-signal nodes/forecast ribbons; R3F pointer-event raycast hover + click focus on `userData.interactive` meshes, drag-inertia, GSAP click/tap pulse, keyboard arrows + Enter/Space/Escape; theme-aware scene palettes locked to the CSS `--lo-*` tokens; CSS-3D/SVG DOM fallback with stage-proportional pulse and `cursor: grab`; reduced-motion static pose) + **3D-anchored floating hotspots** (`src/lib/live-anchors.ts` shared anchor store; WebGL per-frame `Vector3.project(camera)` vs CSS-rig `projectRigPoint` fallback projection; calm 26px circular marker buttons with a hover/focus halo ring clip open into callouts via GSAP, two-way 3D↔DOM hover/focus/click sync, drag chrome step-back via `data-dragging`) + main-world `InteractionRig` (`THREE.Raycaster` over active-zone interactive meshes, damped `world.hover`, GSAP `world.pulse` decay, camera pulse kick) + `DomWorld` drag/hover/tap fallback with velocity-tracked release inertia (`Math.exp` decay) and `world.interactTarget = "dom-rig"` parity; stores in `src/lib/live-object.ts`, `src/lib/live-anchors.ts` and `src/lib/world.ts`; hero mounts a composed split-stage flight deck with an unboxed Signal Horizon in `.hero-horizon` (four hotspots) and the compact `ForecastTerminal` in-flow beneath it, product uses a split stage with a reading plate beside its 70vh horizon stage with hotspots; **interactive-foreground pass** — the fixed world is a foreground instrument: `.world-stage__webgl` stage layer takes pointer events (`touch-action: pan-y`, no scroll hijack; superseded to pointer-transparent in the foreground-universe pass below), window-level drag-orbit writes `world.orbitX/orbitY` consumed by `CameraRig` as a spherical offset around the spline look-at (inertia `exp(-2.6·dt)`, `MAX_ORBIT_PITCH`, `resetOrbit()` chip), zone anchors projected per frame into `src/lib/world-anchors.ts` (`ZoneAnchorRig` `Vector3.project` / DomWorld `.dom-node` rects) drive `ZoneInstruments` floating `<button>`s + `ZoneTag` tethered tags, clicking a zone focuses it (camera dolly + look-at lean, DomWorld spotlight), reading scrims lightened (base mid 0.18, column 0.5/0.14); **foreground-universe pass** — the world moves to an inert z-20 foreground layer over `main` (ReadingLayer drops to a z-0 underlay), the canvas turns transparent (`alpha`, clear 0) with no shift/mask, FloatPanels make the text boxes interactive CSS-3D plates, and DomWorld gains `data-world-hover` parity | three 0.187 / @react-three/fiber 9.8 / gsap 3.15 |
| Zone ↔ section pairing | `src/lib/zone-pairing.ts` — bidirectional 3D-zone ↔ content-section engine: `setZoneSectionPairings` per-page registration (zero-registration fallback: zone `i` ↔ `[data-chapter={i}]`, home pairs itself), `navigateToZoneSection` (Lenis smooth scroll that waits out the preloader lock + optional `focusWorldZone` dolly; reduced motion = instant native `scrollIntoView`), an engine-owned IntersectionObserver over `[data-chapter], [data-zone]` (ScrollRail's `-45%/-45%` band, MutationObserver rescan) writing the cosmetic `world.zoneHighlight` — marker `data-paired-active` chip + damped +15–30% zone-mesh boosts + a ScrollRail tether dot; it never writes `zoneFocus`, so scrolling never fights the camera; marker/mesh/DOM-tap clicks all navigate + focus, Escape/empty-click clear focus only | — |
| Spatial harmony | Composed split stages (`lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)]` home hero flight deck, `lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]` Product stage), compact in-flow `ForecastTerminal` (`compact` prop), calm 26px circular hotspot markers (halo pseudo, no brackets), quiet/collision-aware `ZoneInstruments` markers (compact `min-h-[28px]` pill, label expands on hover/focus/active/paired, protected-rect hide via `data-occluded`, `tabIndex`/pointer-events off while occluded), simplified `ZoneTag` locator, decluttered Home 01–05 + sub-pages (one locator, one quiet surface, aligned grids); **round 2 — adaptive chrome + protected docks**: live-object HUD idles quiet (`opacity` 0.35 controls / 0.4 status+hint) and engages fast on hover/focus/`data-engaged` (0.15s in / 0.48s out CSS hysteresis derived from the store snapshot, no timers), quieted `0.3rem 0.55rem` buttons, `data-hud-protected` dock hook on the `ForecastTerminal`, the extended two-literal protected selector (`[data-hud-protected], header, .z-10\.border-y, .ticker` + the pinned `data-fp-panel`/hero/hotspot literals) and the `isProtectedPill` ~90px/±14px expanded-pill edge rule; **round 3 — alignment**: hanging-indent numbered lists, equal-height aligned card grids with the vertical stagger removed, aligned terminal rows/chip grid | — |
| Direct 3D↔text bridge | `src/lib/use-live-object.ts`: `useLiveObject()` transition-only mirror of the shared `liveObject` store (`getLiveSnapshot` + `subscribeLiveObject`; continuous values stay in store refs, SSR safe) and `useLivePiece(piece)` → `{ active, focused, hovered, handlers }` with `active = hovered || focused`, shared hover slot keyed by piece id (1 core, 2 Brent Oil, 3 Electricity, 4 Water, 5 AI Core), click/Enter/Space focus toggle, owned-hover unmount cleanup; two-way bindings in `HomeContent.tsx` (`TerminalNode` chips for pieces 2–4 in `ForecastTerminal`, `LivePieceChip` on the chapter 03 orbital map for pieces 2–5, `LiveSignalCard` on the chapter 02 signal deck) and `data-live-piece={hotspot.piece}` on the `LiveObject.tsx` hotspot wrapper; discrete state published as `data-live-piece` / `data-live-active` / `data-live-focused`; static `space UI — live text bridge` CSS section (`--color-brand-400` active/focused mix borders, `:focus-visible` outline, no animations/new reduce block) | — |
| Smooth scroll | `lenis` (wired into the GSAP ticker) | ^1.3.32 |
| Cross-route navigation | `src/lib/navigation.ts` — route-aware `href`s (`contactHref`/`contactAction`) and `hashId` fragment validation; `src/lib/scroll.ts` → `scrollToId` waits for the destination section *and* for the scroll lock before handing the tween to Lenis | — |
| Agent skills | `skills` CLI ([skills.sh](https://www.skills.sh/)) + **next-dev-loop** from `vercel/next.js` (`/_next/mcp` runtime verification), **frontend-design** from `anthropics/skills` (distinctive production-grade UI, typography, quality floor), **icon-design** from `arnavpuri/designskills` (one 24px stroke style per set, decorative-icon accessibility) for the community stat logos, **awwwards-web-design** from `owenisas/awwwards-web-design` (one owned idea, distinctive self-hosted display type, subject-led 3D with DOM-owned words, restrained bloom, accessibility/motion polish; its 51-teardown casebook's "the world is the hero" law drove the unboxed hero/product live-3D composition and its Vast/Haven-1 teardown drove the 3D-anchored hotspot layer), **design-taste-frontend** from `leonxlnx/taste-skill` (infer the aesthetic direction from the brief; design-variance/motion-intensity/visual-density dials; anti-templated-AI-aesthetic rules; 50+ pre-flight production gates) for the space-UI rewrite, **web-3d** from `kiln-skills/kiln` (3D as progressive enhancement on a working page; tool-selection table; GLB/texture asset budget; R3F raycast hover + one combined shared interaction value + eased damping) for the live-object pass, and **immersive-3d-web** from `flaeren/immersive-3d-web` (concept-to-form subject-derived hero form/motion — no generic faceted polyhedron, "calm at rest is not frozen"; hero-dressing stacking/pointer contract, gradient masks, ease-out-expo staggered entrances, reduced-motion gating, fluid `clamp()` type; GSAP ScrollTrigger progress applied in `useFrame`/`onUpdate`, `matchMedia`, precomputed buffers) for the Signal Horizon + floating hotspot pass — and the same `awwwards-web-design` skill's `references/webgl-3d.md` 3D/WebGL law (rule 14 crafted accessibility: every raycast target gets a DOM `<button>` from its projected anchor; DOM-synced surfaces; one canvas; `touch-action: pan-y`; no idle auto-rotate under copy; DOM copy paints first) for the interactive-foreground pass, **prism** from `goodman-pro/prism` (Design 40 + Usability 30, DENSITY baseline 4, one dominant focal element), **hierarchy** from `aladicf/better-web-ui` (grayscale test, 2-second hierarchy) and **user-interface** from `drawcall-ai/game-skills` (spatial vs screen-space panel placement) for the spatial harmony/declutter pass, **hud-system** from `firzus/agent-skills` (HUD as a read-only event-driven consumer, dynamic-minimalist HUD, fade rules over toggles) for the adaptive-HUD pass, and **threejs-labels** from `cloudai-x/threejs-skills` (DOM labels over WebGL, `pointerEvents: none` on display-only overlays, labels glued to the object, 3D-transformed DOM), **interactive-3d-object** from `nicksonthc/skills` (discrete state in React on edges only, continuous in refs, one shared hover slot keyed by piece id, stable pointer handlers, callout tied to select, cap live overlays) and **threejs-game-ui-designer** from `majidmanzarpour/threejs-game-skills` (readable responsive UI, state wiring, hierarchy/HUD zones) for the direct 3D↔text bridge and alignment pass; notes in `.github/skills/SKILL.md` | — |
| Icon system | `src/components/Glyphs.tsx` — 46 hand-drawn single-path stroke glyphs on a shared 24px grid (`currentColor`, round caps/joins, `aria-hidden` decorative contract), incl. the `gitCommit` / `gitPullRequest` / `gitFork` community-stat logos (Octicon/Lucide geometry, no icon dependency); brand marks stay in `src/components/Icons.tsx` | — |
| Embedded media | Native `<video controls playsInline preload="metadata" loading="lazy">` with explicit `width`/`height` — TecnoIndicator launch video section and the blog `__VIDEO__:` marker (Modern Web Guidance `lazy-load-video-and-audio` pattern with progressive-enhancement fallback) | HTML5 |
| Type declarations | `@types/three` ^0.187.0, `@types/node` ^22.19.15, `@types/pg` 8.18.0, `@types/react` 19.2.14, `@types/react-dom` 19.2.3 | — |
| Database | PostgreSQL (`pg`) + Drizzle ORM | 8.20.0 / 0.45.2 |
| DB tooling | Drizzle Kit (`drizzle.config.json`) | 0.31.10 |
| Env | dotenv | 17.3.1 |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` | ^2.0.1 / ^2.1.0 |
| Lint | ESLint + `eslint-config-next` (flat config) | ^9.39.5 / 16.2.6 |
| Runtime | Node.js 22+ | — |
| Package manager | npm (`package-lock.json`) | — |

> **Version note:** `three` is pinned to `0.187.x` because `postprocessing@6.39.x` declares `three >= 0.168 < 0.188`; `@react-three/fiber@9` declares peer `react >= 19 < 19.4`, which matches React 19.2.6.

### Cross-repository stack (shown on the About page)

The About page lists the wider LoBot ecosystem: Supabase, `@supabase/ssr`, `@supabase/supabase-js`, Upstash Redis, Chart.js, Kilo Gateway, TinyFish, GDELT, Google News RSS, ExchangeRate-API, Frankfurter, OpenNext Cloudflare, Cloudflare Workers, Wrangler, GitHub Actions, GitHub API, Playwright, tsx, pnpm and more. The chips are generated from the `STACK` array in `src/components/pages/AboutContent.tsx` and now include the new 3D/motion layer (Three.js, React Three Fiber, drei, GSAP + ScrollTrigger, Lenis).

---

## 📁 Project Structure

144 files, excluding `.git/`, `node_modules/`, `.next/` and generated files (`next-env.d.ts`, `*.tsbuildinfo`) — `AGENTS.md` is counted: it is generated and re-added by `next dev`; the only new file since the previous 143-file count is `src/lib/use-live-object.ts`.

```
.agents/                           # (not present in this checkout; next-dev-loop is pinned in skills-lock.json)

.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md
│   └── feature_request.md
├── skills/
│   └── SKILL.md                   # skills used here: frontend-design, icon-design, awwwards-web-design (skills.sh + webgl-3d.md/casebook law), design-taste-frontend (skills.sh), web-3d (skills.sh), immersive-3d-web (skills.sh), scrollytelling-and-parallax-data-visualization (skills.sh), prism / hierarchy / user-interface (skills.sh, spatial harmony), hud-system (skills.sh, adaptive HUD chrome), threejs-labels (GitHub raw, cloudai-x/threejs-skills) / interactive-3d-object (GitHub raw, nicksonthc/skills) / threejs-game-ui-designer (skills.sh, majidmanzarpour/threejs-game-skills) for the direct 3D↔text bridge + alignment pass + gamedesign.gg HUD-principles research, modern-web-guidance, writing-plans + IGC "HTML and WebGL Integration" + spatial-UI notes research records (2026-12-31)
└── workflows/
    ├── nextjs.yml                 # typecheck → lint → build (placeholder DATABASE_URL)
    └── nodejs.yml                 # production build

docs/
└── plans/
    ├── 2026-12-26-tecnoindicator-video-and-lobot-2026-recap.md   # implementation plan for the launch video + recap post
    └── 2026-12-28-community-stat-logos.md                       # plan: logos for every "open-source community" stat

audio/                             # source copy of the company anthem
images/
├── lobotfullbanner.png
├── loboticon.png
├── lobotlogoonly.svg              # imported by the footer via next/image
└── lobotmainbanner.png

public/
├── audio/official company anthem.mp3
├── images/badge/lobotmostactiveproject.png
├── images/blog/*.png|jpg          # 22 seeded article covers (incl. "lobot 2026 recap.png")
├── video/blog/
│   ├── official tecnoindicator launch.mp4   # TecnoIndicator launch video (Products → TecnoIndicator)
│   └── lobot 2026 recap.mp4                 # LoBot 2026 Recap article video
├── llms.txt                       # LLM crawler manifest
├── robots.txt
└── sitemap.xml

scripts/                           # node:test suites (no test framework, no browser)
├── world-mode.test.mjs            # pure resolver/probe unit tests
├── world-boot.test.mjs            # boot path against a fake browser (GPU off / software / hardware)
├── i18n-policy.test.mjs           # locale guards: applicants explorer + core-problem map copy
├── forecast.test.mjs              # min/avg/max chart geometry (higher forecast = higher line)
├── coremap.test.mjs               # ring + tether geometry, focus yaw, rotation invariants
├── ui-regressions.test.mjs        # heading split, player width, scenario buttons, mind-map, video + recap post + community stat logo guards
├── readability.test.mjs           # WCAG token maths, layer order, scrim/composition guards
├── contact-nav.test.mjs           # "Contact us" route→href contract, deep-link scroller, fragment targets
└── immersive-upgrade.test.mjs     # mandated Fontsource type system (Bricolage/Geist/Geist Mono/Instrument Serif), DomWorld space fallback, Starfield, bloom tune, skip link/native cursor/preloader guards, space-UI rewrite guards, live-object interaction guards (footer, module, world raycast, placements, CSS opt-in), Signal Horizon/hotspot anchor + floating/tethered rewrite + horizon-stage CSS guards, interactive-foreground guards (pointer contract, drag-orbit store, zone anchors, ZoneInstruments, lightened scrims), foreground-universe + FloatPanel guards (z-20 inert layer, transparent canvas, panel API/gating/placements, unwrapped invariants, CSS coherence/motion audit, DomWorld hover parity, window pointer store), zone↔section pairing guards (engine API + fallback, three navigation paths + Escape-never-scrolls, cosmetic zoneHighlight boosts, per-page registrations, unregistered home + ScrollRail tether dot), spatial harmony guards (§11: split-stage hero + compact terminal, Product split stage, quiet/collision-aware ZoneInstruments, calm hotspot markers, page declutter, sticky-lg/motion contract), adaptive chrome + protected docks guards (§12: idle/engage opacity hysteresis + quiet buttons, data-engaged store snapshot, data-hud-protected + extended protected selector, isProtectedPill edge rule, opacity-only motion safety), direct 3D↔text bridge guards (§13: use-live-object transition-only mirror + owned hover cleanup, Home TerminalNode/LivePieceChip/LiveSignalCard useLivePiece bindings + piece maps, LiveObject hotspot data-live-piece, static CSS bridge section with no animation/new reduce block)

src/
├── app/
│   ├── layout.tsx                 # world stage + chrome + providers + theme pre-paint script
│   ├── fonts.css                  # self-hosted type system (Fontsource Bricolage Grotesque + Geist + Geist Mono + Instrument Serif)
│   ├── globals.css                # design tokens, atmosphere, reading layer, glass, buttons, cursor, reveals, space-UI chrome (home + sub-pages + live object/hotspots + live integration + live interaction coherence + horizon stage: 26px circular hotspot marker with halo pseudo, hidden hero status/hint, docked controls, centred canvas mask, adaptive HUD chrome — idle 0.35/0.4 → engaged 1.0 opacity hysteresis 0.15s in / 0.48s out, quiet buttons) + the `world — interactive foreground` section (drag-orbit selection lockout, world-zone-instrument chrome) + `world — foreground universe` (z-20 inert layer, transparent canvas/shift/mask cancel, opacity caps, DomWorld transparent sky, hover crosshair hint) + `world — foreground coherence` (subtree `pointer-events: none !important`, FloatPanel backdrop-filter/edge highlight + `@supports` fallback) + `space UI — live text bridge` (static `[data-live-piece]` transitions, active/focused `--color-brand-400` mixes, `:focus-visible` outline, no animations/new reduce block)
│   ├── page.tsx                   # → HomeContent
│   ├── not-found.tsx              # lost-signal 404 floating composition (Parallax orbit-stage beacon + drifting mono instruments + hud-strip)
│   ├── about/page.tsx
│   ├── blog/page.tsx
│   ├── blog/[slug]/page.tsx
│   ├── careers/page.tsx
│   ├── policy/page.tsx
│   ├── products/page.tsx          # redirects → /products/tecnoindicator
│   ├── products/tecnoindicator/page.tsx
│   └── api/
│       ├── blog/route.ts
│       ├── blog/[slug]/route.ts
│       └── health/route.ts
│
├── components/
│   ├── world/                     # THE WORLD LAYER (WebGL + CSS-3D fallback)
│   │   ├── WorldCanvas.tsx        # fixed foreground universe: boot probe, mode switch, window pointer/scroll input (`world.px/py`), `z-20` inert `.world-foreground` layer (DomWorld + WebGL Scene) over `main`, separate `z-0` ReadingLayer underlay
│   │   ├── ReadingLayer.tsx       # low-page ambient wash (base, reading column, seam frame) in the `z-0` underlay behind `main`, never over the foreground emissives
│   │   ├── DomWorld.tsx           # CSS-3D world — first paint and permanent WebGL fallback (CSS starfield, planet, meteors) + pointer drag/hover/tap routed through the shared `world.orbitX/orbitY` store, `data-world-hover` parity, per-frame zone anchors from the real `.dom-node--0..5` rects, tap zone focus + spotlight (a tap travels to the paired section via `navigateToZoneSection`); `[data-no-world-drag]` excluded
│   │   ├── WorldErrorBoundary.tsx # last resort: any throw in the canvas drops to the CSS world
│   │   ├── Scene.tsx              # transparent Canvas (`alpha: true`, clear alpha 0, no scene background, calmed fog), lights, Starfield, zones, InteractionRig (raycast hover → `data-world-hover`, GSAP pulse, window-level drag-orbit/zone-focus, `UI_SELECTOR` incl. `[data-no-world-drag]`, zone-mesh click → focus + pulse + `navigateToZoneSection` with a reduced-motion one-off raycast), ZoneAnchorRig (`Vector3.project`), restrained Bloom + Vignette (`mode: webgl | lite`)
│   │   ├── Starfield.tsx          # one additive THREE.Points star cloud (300 lite / 840 full), seeded, no textures
│   │   ├── CameraRig.tsx          # Catmull-Rom camera spline, parallax, FOV speed-kick + interaction pulse kick + drag-orbit composition around the look-at target (spherical offset, inertia decay, MAX_ORBIT_PITCH) + zone-focus dolly/lean
│   │   ├── ZoneInstruments.tsx    # DOM instruments tethered to the world: quiet compact `Z-0x` pill `<button>`s (label expands on hover/focus/active/paired) positioned per frame from the projected anchors (rAF, ref writes), collision-aware protected-rect hiding (`data-occluded` over `[data-hud-protected], header, .z-10\.border-y, .ticker` + the pinned `[data-fp-panel], .hero-horizon, .horizon-stage, .live-object__hotspots`; the expanded label pill yields too via the `isProtectedPill` ~90px/±14px edge rule, engaged hover/focus exception; `tabIndex`/pointer-events off while hidden) + the single quiet `ZoneTag` locator button; marker click keeps its focus toggle and travels via `navigateToZoneSection`, `subscribeZonePairing` lights the current section's marker (`data-paired-active`)
│   │   ├── Dust.tsx               # 2,600-point shader dust field
│   │   ├── layout.ts              # zone anchors, camera/target paths, per-theme palettes
│   │   ├── shaders.ts             # GLSL: noise, core, slab, glow, dust
│   │   ├── theme.ts               # ThemeName
│   │   └── zones/                 # one file per chapter (see the table above); every zone blends a damped paired-active boost (+15–30% emissive/opacity/scale) from `world.zoneHighlight`
│   │       ├── Origin.tsx
│   │       ├── Fracture.tsx
│   │       ├── Lattice.tsx
│   │       ├── Monolith.tsx
│   │       ├── Neural.tsx
│   │       └── Portal.tsx
│   │
│   ├── fx/                        # THE MOTION LAYER
│   │   ├── FloatPanel.tsx         # interactive CSS-3D text box: perspective/preserve-3d wrapper (`data-fp-panel`, `data-no-world-drag`) + surface transformed by GSAP `quickTo` writing `--fp-rx/--fp-ry/--fp-z`; hover/focus lift, tether/tone, fine-pointer + reduced-motion gating
│   │   ├── motion.tsx             # Reveal, SplitText, MaskedLine, Chapter, Parallax,
│   │   │                          # Magnetic, TiltCard, Counter, ScrubFade
│   │   ├── SmoothScroll.tsx       # Lenis ↔ GSAP ticker ↔ ScrollTrigger, deep links (hash), anchors
│   │   ├── Cursor.tsx             # custom cursor
│   │   ├── Preloader.tsx          # curtain + percentage counter (JS timeout + CSS failsafe)
│   │   ├── ScrollRail.tsx         # fixed chapter index + page progress line; subscribes to `subscribeZonePairing` (re-arming the engine's observers per route) and marks the active paired chapter with a teal tether dot
│   │   └── WorldToggle.tsx        # footer Auto / Full / Static renderer switch + live mode badge
│   │
│   ├── live/                      # REUSABLE LIVE OBJECT FEATURE
│   │   ├── LiveObject.tsx         # wrapper: variants core/portal/nebula/horizon, hotspots prop + floating marker/callout layer (GSAP clip-open, two-way sync; each marker wrapper carries `data-piece` + `data-live-piece={hotspot.piece}`), viewport mount, error boundary, focusable stage, adaptive HUD (`data-engaged` derived from the store snapshot: dragging || focused/hovered ≠ 0), buttons
│   │   ├── LiveObjectScene.tsx    # R3F: SignalHorizon subject form (forecast ribbons + 4 market nodes), legacy orbital core, raycast hover/click focus, drag/inertia, GSAP pulse, per-frame Vector3.project anchors, lite/reduced-motion handling, disposal
│   │   └── LiveObjectDom.tsx      # CSS-3D/SVG fallback: Signal Horizon curves + nodes or orbital rig, projectRigPoint anchors, pointer hover/drag, tap pulse, click focus, shared store
│   │
│   ├── policy/                    # POLICY PAGE FEATURE
│   │   ├── ApplicantsExplorer.tsx  # role cards → mind map + timeline + mailto CTA
│   │   └── RoleMindMap.tsx         # radial map: HTML nodes, SVG wires, GSAP draw-in, emblem tile
│   │
│   ├── product/                   # TECNOINDICATOR FEATURE
│   │   ├── CoreProblemMap.tsx     # mind map: orbit drag, hover/focus, in-flow control bar, lazy scene
│   │   └── CoreProblemScene.tsx   # three.js half: core, filaments, satellites, beads, starfields
│   │
│   ├── pages/                     # one client view per route
│   │   ├── HomeContent.tsx        # mission-log journey: split-stage flight-deck hero (left FloatPanel reading plate `lg:max-w-[36rem]`; right observation deck with unboxed Signal Horizon in .hero-horizon, 4 hotspots, hero-livecore telemetry, compact in-flow `data-hud-protected` ForecastTerminal `hidden shrink-0 lg:block`; mobile stacks copy-first then h-[44vh] horizon), quiet FloatPanel + Parallax chapters 01–05 (tether rail, signal deck, flagship + locator row, single quiet AI-flow hud-strip, portal CTA; tech marquee strip left un-wrapped) + the full-page `<ZoneInstruments>` floating zone-button layer (all six zones, `hidden sm:block`) and one `ZoneTag` locator per section (fracture/monolith/neural) — 6 chapters (#contact = 05); direct 3D↔text bridge: `TerminalNode` `<button>` chips (pieces 2–4) in `ForecastTerminal`, `LivePieceChip` orbital-map buttons (pieces 2–5) in chapter 03 and `LiveSignalCard` signal-deck cards (`FloatPanel` pointer/click + focusable index toggle) in chapter 02 all bound via `useLivePiece` and carrying `data-live-piece` / `data-live-active` / `data-live-focused`
│   │   ├── ProductContent.tsx     # TecnoIndicator: FloatPanel ScenarioChart/intro/brief/features/comparison/audience/CTA, launch video, split-stage Signal Horizon (`lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]`: left FloatPanel reading plate with title/tagline/3 chips + hud-strip + "04 / live core"; right unboxed 70vh .horizon-stage with 4 hotspots, deliberately not in FloatPanel), `ZoneTag` tether to the monolith zone on the core-problem column, aligned card grids, registers zone pairings (product-hero/audience/features/problem/why/cta)
│   │   ├── AboutContent.tsx       # mission archive: archive-lattice, archive tether rail, single quiet FloatPanel + Parallax anthem (AudioPlayer row inside)/mission/values/stack/milestones/community/culture panels with hanging-indent numbered lists, one ZoneCallSign per section, GitHub stats with per-stat logos, registers zone pairings (anthem/milestones/deliver/community/mission/culture)
│   │   ├── CareersContent.tsx     # crew recruitment: ZoneCallSign per section + quiet FloatPanel/Parallax belief/operate/role/hiring cards on aligned grids (no stacked hud-frame/hud-strip/transmission), role picker (mailto), FloatPanel portal-ring apply CTA (#apply), registers zone pairings (believe/operate/roles/hiring/careers-hero/apply)
│   │   ├── PolicyContent.tsx      # station protocols: ZoneCallSign per section + quiet FloatPanel + Parallax rule cards (no hud-frame/hud-strip/transmission) + untouched applicant explorer + two application rounds, registers zone pairings (policy-hero/employees/applicants)
│   │   └── BlogContent.tsx        # transmission log: FloatPanel + Parallax featured card + aligned FloatPanel article grid + references FloatPanel + article renderer (reading-sheet body, citations, #apply CTAs); ZoneTag/ZoneCallSign locators; registers zone pairings (list: blog-hero/posts; article: blog-article/references)
│   │
│   ├── Navbar.tsx                 # fixed HUD nav, scroll progress, dropdowns, mobile overlay, contact CTA
│   ├── Footer.tsx                 # editorial footer, floating "end of transmission" instrument + hud-strip rail, giant wordmark strip (no hud-frame bracket), live date
│   ├── Providers.tsx              # language + theme context (localStorage, system pref)
│   ├── ui.tsx                     # Shell, Section, SectionHead, Panel, Chip, Stat, Marquee,
│   │                              # PageHero, NumberBadge, MagneticButton
│   ├── Glyphs.tsx                 # 46 hand-drawn stroke icons on a 24px grid, incl. role emblems + gitCommit/gitPullRequest/gitFork community logos
│   ├── Icons.tsx                  # brand marks + platform icons + small line icons
│   ├── CopyEmail.tsx              # clipboard chip / copy button with tooltips
│   └── ui/AudioPlayer.tsx         # full-width anthem player (.seek track, time, remaining, errors)
│
├── db/
│   ├── index.ts                   # lazy pg pool + drizzle client
│   └── schema.ts                  # blogPosts table + translation/reference types
│
├── i18n/
│   ├── en.ts                      # source of truth for the Dict type
│   ├── es.ts
│   └── vi.ts
│
└── lib/
    ├── world.ts                   # shared mutable scroll/pointer/route state + interaction pulse/hover/target + drag-orbit slot (orbitX/Y/VX/VY/hold, MAX_ORBIT_PITCH, resetOrbit) + zoneFocus + zoneHighlight (cosmetic pairing highlight) + math helpers
    ├── world-anchors.ts           # shared projected zone-anchor store (6 × {zone, x, y, scale, opacity, visible}) + focusWorldZone/clearWorldZoneFocus — written per frame by the WebGL scene or the DomWorld rect fallback, read by the zone instruments
    ├── zone-pairing.ts            # zone ↔ section pairing engine: per-page `setZoneSectionPairings` (zero-registration `data-chapter` fallback), `navigateToZoneSection` (Lenis + optional camera dolly, instant under reduced motion), IntersectionObserver writing the cosmetic `world.zoneHighlight`, `subscribeZonePairing`/`clearZonePairings`
    ├── live-object.ts             # shared mutable live-object interaction store (drag/inertia/hover/focus/pulse/keyboard + subscribe)
    ├── live-anchors.ts            # shared projected-anchor store for 3D-anchored hotspots + CSS-rig projection math (projectRigPoint, writeStageAnchorFromPixels)
    ├── use-live-object.ts         # DOM↔3D bridge hooks: `useLiveObject()` transition-only mirror of the shared `liveObject` store (getLiveSnapshot + subscribeLiveObject, continuous values stay in store refs, SSR safe) and `useLivePiece(piece)` → { active = hovered || focused, focused, hovered, handlers } with shared hover slot keyed by piece id (1 core, 2 Brent Oil, 3 Electricity, 4 Water, 5 AI Core), click/Enter/Space focus toggle and owned-hover unmount cleanup
    ├── world-mode.ts              # GPU probe, mode resolver, live world snapshot (pure + testable)
    ├── forecast.ts                # TecnoIndicator scenario data → SVG geometry (pure + testable)
    ├── coremap.ts                 # mind-map geometry: ring points, rotateY, focusYaw, tether paths (pure)
    ├── navigation.ts              # route-aware hrefs (contactHref/contactAction) + hashId validation (pure)
    ├── use-world.ts               # useSyncExternalStore hook over the world snapshot
    ├── gsap.ts                    # single plugin registration point
    ├── scroll.ts                  # Lenis handle + scrollToTarget/scrollToTop/scrollToId (waits for the target)
    ├── blog.ts                    # seed posts, DB sync, graceful fallback
    ├── github.ts                  # live community stats + fallback snapshot
    └── site.ts                    # company email, social + product URLs

.gitignore                         # deps, build output, generated Next/TS files, local env
AGENT_PROMPT.md                    # agent task brief
AGENTS.md                          # generated Next.js agent rules (written and re-added by `next dev`)
LICENSE                            # BSD 3-Clause
README.md
next.config.ts                     # image remotePatterns (GitHub avatars) + allowed dev origins
eslint.config.mjs                  # flat config + react-three-fiber immutability override
tsconfig.json                      # strict, @/* path alias
postcss.config.mjs                 # @tailwindcss/postcss
drizzle.config.json                # Drizzle Kit config
package.json / package-lock.json   # scripts (dev, build, test, typecheck, lint) + pinned deps
skills-lock.json                   # skills CLI lockfile (source repo + commit + hash)
```

### How the pieces fit

1. `src/app/layout.tsx` mounts, in order: the `.skip-link` to `#main`, `SmoothScroll` (input), `.atmosphere` + `WorldCanvas` (`DomWorld` + transparent WebGL `Scene` inside the inert `z-20` `.world-foreground` layer above content, and the `ReadingLayer` scrims in their own `z-0` underlay behind content), `.vignette` + `.grain` (grade, *below* the content), `Cursor`, `Preloader`, `Navbar`, `ScrollRail`, `<main id="main" tabIndex={-1}>` (content), `Footer`.
2. Each page view is a client component that composes `<Chapter>` sections. Chapters feed `world.chapterProgress`; the `CameraRig` converts the sum into a camera pose.
3. `ScrollRail` and `Navbar` read `data-chapter` / `data-chapter-label` attributes, so any new `<Chapter label="…">` automatically appears in the rail.
4. Nothing in the 3D layer imports page content: text always lives in i18n + DOM, geometry never encodes copy. That keeps the scene reusable across routes and languages.
5. The world and the copy share both a *surface* (`ReadingLayer` scrims in the `z-0` underlay and the `.reading-*` utilities in `globals.css`) and a *foreground space* (the transparent `z-20` universe plus `FloatPanel` plates in `main`). Text never moves for the 3D and the 3D is never hidden for the text.
6. Route changes are owned by `SmoothScroll`: a `window.location.hash` is resolved (`scrollToId` waits for the destination section *and* for the preloader's scroll lock), otherwise the new page starts at the top. The chrome is route-aware through `src/lib/navigation.ts`, which is what keeps chapter 05 (`#contact`) reachable from every page instead of only from `/`.

---

## 📡 API Endpoints

All API routes are server-rendered (`force-dynamic`). Blog routes fall back to `SEED_POSTS` when PostgreSQL is unavailable; only `/api/health` returns 500 for an unreachable database. Unknown article slugs return 404.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | `GET` | Health check — returns `{ ok: true }` if DB is reachable, `{ ok: false }` with 500 otherwise |
| `/api/blog` | `GET` | List all blog posts (newest first) |
| `/api/blog/[slug]` | `GET` | Get a single blog post by slug |

### Example Response

**GET /api/blog**
```json
{
  "posts": [
    {
      "slug": "lobot-tecnoindicator-fully-restored",
      "author": "LoBot LLC Team",
      "coverEmoji": "✅",
      "coverImage": "/images/blog/lobot tecnoindicator restored.png",
      "publishedAt": "2026-12-22",
      "translations": {
        "en": { "title": "...", "excerpt": "...", "body": ["..."] },
        "es": { "...": "..." },
        "vi": { "...": "..." }
      }
    }
  ]
}
```

**GET /api/health**
```json
{ "ok": true }
```

---

## 📝 Blog

The blog is powered by a seeded editorial data pipeline (`src/lib/blog.ts`). Posts live in PostgreSQL (table `blog_posts`, auto-created on first use) and are kept in sync from the `SEED_POSTS` array — no manual migrations for editorial changes.

**Seeded articles** (newest first):

| Published | Slug | Topic |
|-----------|-----------------------|-------|
| 2026-12-26 | `lobot-2026-recap` | LoBot 2026 Recap — year-in-review with embedded recap video, timeline, community numbers, strong final CTA and Careers / Apply now! buttons |
| 2026-12-22 | `lobot-tecnoindicator-fully-restored` | TecnoIndicator fully restored after a Vercel infrastructure accident — trilingual announcement with launch CTAs |
| 2026-12-04 | `lobot-tecnoindicator-v1-0-official-launch` | Official v1.0 launch with inline forecast imagery per locale |
| 2026-11-30 | `lobot-first-milestone` | First milestone — every repository past 500 commits and 100 pull requests |
| 2026-11-18 | `lobots-stance-on-user-privacy-and-security` | Privacy, vendor lock-in and censorship-by-protection, with 16 IEEE-style references |
| 2026-11-13 | `how-cathay-cargo-terminal-powers-hkia-daily-logistics` | How Cathay Cargo Terminal powers HKIA logistics |
| 2026-11-07 | `how-operation-epic-fury-inspired-lobot-tecnoindicator` | How the 2026 Middle East conflict inspired TecnoIndicator |
| 2026-10-28 | `introducing-lobot-llc` | Company introduction |

**Article features** (all rendered by `src/components/pages/BlogContent.tsx`):

- **Cover image** — high-resolution header image with a `coverEmoji` fallback.
- **Inline images** — `__IMAGE__:/images/blog/<name>|<alt>|<caption>` body markers.
- **Inline videos** — `__VIDEO__:/video/blog/<name>|<label>|<caption>` body markers render a `<video controls playsInline preload="metadata" loading="lazy" width="1280" height="720">` inside a rounded `aspect-video` figure with an optional caption (malformed/empty sources render nothing).
- **Section subtitles** — `__SUBTITLE__:text` body markers become editorial `<h2>` subheadings with an accent rule.
- **Launch call-to-action** — `__LAUNCH_CTA__` renders same-tab “Try TecnoIndicator” / “Apply now!” buttons instead of the generic CTA block.
- **Careers call-to-action** — `__CAREERS_CTA__` renders Careers + Apply now! instead.
- **IEEE-style references** — `[n]` citations jump to the matching entry in the References panel, localized per language.
- **Metadata** — author, publication date and an automatic reading-time estimate in every locale (marker blocks such as `__VIDEO__:`, `__IMAGE__:`, `__SUBTITLE__:` and CTA tokens are excluded from the word count).
- **Featured layout** — the newest post is promoted to a full-width split card; the rest flow into a cover grid.

Every seeded post is fully translated into **3 languages** (`en`, `es`, `vi`).

---

## 🔍 SEO & Header Meta

- **Root layout** — `src/app/layout.tsx` exports `metadata` (title template `%s | LoBot LLC`, default description) plus a pre-paint script that applies the saved/system theme and `document.documentElement.lang` from `lobot-lang` before first paint (no theme flash).
- **Per-page metadata** — every page exports `metadata` (or `generateMetadata` for `/blog/[slug]`, using the post's English title and excerpt).
- **Crawlers** — `public/robots.txt` allows all search engines and AI crawlers (GPTBot, ClaudeBot, etc.).
- **Sitemap** — `public/sitemap.xml` with per-URL `lastmod`, `changefreq` and `priority`.
- **llms.txt** — `public/llms.txt` exposes site sections, the latest release and latest update to LLM crawlers.

---

## 🧪 Quality Checks

```bash
# Run every check (same order as CI)
npm test            # renderer probe, boot path, locale shape, chart + mind-map geometry, UI regressions,
                    # readability, cross-route navigation, videos + recap post + community stat logos,
                    # immersive upgrade guards for the mandated Fontsource type system / Starfield / bloom /
                    # accessibility / space-UI rewrite / live-object interaction / Signal Horizon + hotspots /
                    # interactive foreground + foreground universe / FloatPanel / zone↔section pairing / spatial harmony /
                    # adaptive chrome + protected docks / direct 3D↔text bridge (166)
npm run typecheck   # next typegen + tsc --noEmit
npm run lint        # ESLint (flat config, react-compiler rules included)
npm run build       # production build (Turbopack)

# Build without a live database (same placeholder CI uses)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

Verified for this redesign:

- `npm test` — 166/166 passing: hardware → `webgl`, SwiftShader/llvmpipe → `lite`, every context refused → `dom`, WebGL1-only → `dom`, preference/URL overrides, context-loss downgrade, server-side boot, the applicants locale-shape guard, the forecast-chart orientation guard, and twenty-seven source-level UI regression guards (no `text-indent`, no per-word masks, real spaces between split words, non-breaking hyphen in the community heading, full-width anthem bar with `.seek`, scenario buttons keyed by slug and stacked like the chart, translated `product.chart` legend, the centre-card emblem tile, the department fallback chain, the optical-centring rules, the role glyphs, the mind map rendering a hub / four tethers / four DOM nodes, the orbit + hover + focus + reset interaction contract, the lazy client-only scene with its off-screen pause and error boundary, the glow-without-bloom rule, the CSS-3D stage standing alone without WebGL, the control bar under the stage that can never overlap the caption, the reduced-motion/mobile fallbacks, the blog `__VIDEO__:` renderer and reading-time marker filtering, the TecnoIndicator launch video sitting between the dashboard hero and the Core problem chapter with `product.launchVideo` copy in all three locales, and the `lobot-2026-recap` seed post: cover image, embedded video, `__CAREERS_CTA__` last, no `references`, three locales with ≥25 body blocks and ≥1300 words each, and the two community-stat-logo guards: each of the six "open‑source community" stats keyed by a stable slug with its own distinct glyph (`code`/`users`/`bot`/`gitCommit`/`gitPullRequest`/`gitFork`) that exists in `Glyphs.tsx`, rendered as a decorative tile above the counter), plus the role-emblem contract in the locale files (seven roles, seven distinct glyphs that all exist in the icon set), the core-problem map copy contract (one tag per problem and a control label per locale) and eight mind-map geometry checks (one tilted ring, even spacing, deterministic points, one wire per card, every wire landing on the hub, one cubic curve per tether, `focusYaw` swinging every satellite edge-on to its card's side, and `rotateY` preserving length and inverting itself), and the twenty-four readability guards: WCAG 2.2 relative-luminance maths on the real tokens (`--ink`, `--ink-soft`, `--ink-mute` on both page surfaces in both themes), `--page-rgb` staying in sync with `--page`, glass alpha floors, the reading layer existing / inert / below `main`, grain below the content, the reading column being page-solid on the copy side and clear on the stage side, the desktop-only world shift with its mask and matching CSS-3D offset, the world never being hidden, reduced motion keeping the scrims, the halo never reaching gradient type, the light-theme gradient stops clearing 4.5:1, plus the gradient-clip contract: a computed `background-clip: text` in both themes via a shorthand-aware cascade model, no `background` shorthand and no `filter` on clipped type, and a solid colour baseline outside `@supports`; plus fifty-nine `scripts/immersive-upgrade.test.mjs` guards for the mandated Fontsource type system (Bricolage Grotesque Variable / Geist Variable / Geist Mono Variable / Instrument Serif imports in `fonts.css`, `--font-display`/`--font-serif` tokens, no Pally/Sentient/`/fonts/` references, no preload), the `DomWorld` CSS starfield/planet/meteors and reduced-motion freeze, the additive `THREE.Points` `Starfield` with no textures, the restrained Bloom threshold/intensity, the skip link + `#main` landmark, the kept native cursor, and the skippable ≤1.5 s preloader with its failsafes — plus five interactive-foreground guards (the one-surface pointer contract with `touch-action: pan-y` and the `world-dragging` selection lockout, the shared drag-orbit store composed by both rigs, the WebGL/DOM zone-anchor writers, the `ZoneInstruments` rAF/aria contract with the orbit-reset chip, and the lightened-scrim CSS section), plus five foreground-universe + FloatPanel guards (foreground z-20 inert layer + ReadingLayer underlay + transparent canvas; FloatPanel API/gating/placements + un-wrapped invariants; foreground CSS sections + motion audit; DomWorld hover parity; window pointer store + `UI_SELECTOR` exclusion), plus six spatial harmony guards (home hero split-stage flight deck + in-flow compact terminal; Product split stage with no copy overlay; quiet/collision-aware `ZoneInstruments` + simplified `ZoneTag`; calm 26px circular hotspot markers + hidden hero duplicate chrome; Home 01–05/sub-page declutter; sticky-lg/in-flow motion-layout contract), plus four direct 3D↔text bridge guards (§13: `use-live-object.ts` transition-only mirror + store import list + `active = hovered || focused` + owned hover cleanup; Home `TerminalNode`/`LivePieceChip`/`LiveSignalCard` `useLivePiece` bindings and piece 2–5 maps; `LiveObject` hotspot wrapper `data-live-piece={hotspot.piece}` next to the existing hotspot contract; static `space UI — live text bridge` CSS section with `--color-brand-400` active/focused mixes, `:focus-visible`, no `animation:`/keyframes and no new reduce block).
- `scripts/immersive-upgrade.test.mjs` — 59 guards (added with the immersive upgrade, extended with the
  space-UI rewrite, the live-object pass, the live-3D-first hero/product rewrite, the Signal Horizon
  + floating/tethered pass, the interactive-foreground pass, the foreground-universe + FloatPanel
  pass, the zone↔section pairing pass, the spatial harmony/declutter pass, the adaptive
  chrome/protected-docks pass and the direct 3D↔text bridge pass): the mandated four-family Fontsource type system in `fonts.css` (Bricolage Grotesque
  Variable display with optical size, Geist Variable, Geist Mono Variable, Instrument Serif roman +
  italic), the `--font-display` / `--font-serif` tokens pointing at Bricolage / Instrument Serif, no
  Pally/Sentient or `/fonts/` preload references left in `src/`, the DomWorld space fallback (3-depth
  CSS starfield, ringed planet, meteors, reduced-motion freeze), the one-draw-call additive `THREE.Points`
  Starfield with no textures, the Bloom bounds (threshold ≥ 0.9, intensity ≤ 0.3, off in lite and
  reduced motion), the skip link + focusable `#main`, the kept native cursor, the skippable failsafe'd
  preloader — plus the space-UI guards: `HomeContent` keeps the 00–05 chapter contract with
  `id="contact"` only on chapter 05, the last `prefers-reduced-motion: reduce` block in `globals.css` is
  still the DomWorld one (the appended space-UI sections add none), and every space-UI animation outside
  a `no-preference` block is the opacity-only `hud-dot` status blink — plus the live-object guards:
  footer carries no `hud-frame` (stray quarter-circle regression), the four live-object module files
  exist, the wrapper gates WebGL on `mode`/reduced-motion with an IntersectionObserver and error boundary
  to the DOM fallback, the scene uses R3F pointer handlers + GSAP and disposes geometry, the DOM fallback
  shares the store and keeps the native cursor, the world store/`Scene.tsx`/`DomWorld.tsx`/zones expose
  raycast hover + pulse + drag, the hero is unboxed — `HomeContent` mounts `<LiveObject variant="horizon">`
  with four hotspots (pieces 2–5) inside `.hero-horizon`, keeps `hero-livecore` and the
  `ForecastTerminal`, carries no `hero-reticle`, and is not wrapped in a `hud-frame` card —
  `ProductContent` keeps the horizon `LiveObject` (with hotspots) alongside
  `CoreProblemMap`/`ScenarioChart` on a full-bleed `h-[70vh]` stage that is not wrapped in a
  `hud-frame` card (floating `hud-strip` chrome + the "04 / live core" call-sign instead), `DomWorld`
  publishes `world.interactTarget = "dom-rig"` and decays drag inertia with the store's
  `Math.exp(-2.6 * dt)` curve, the live CSS ships deep-teal light-mode `--lo-*` overrides and the
  self-sufficient `.live-object` radial backdrop with no `.live-object--hero` return, and the appended
  live CSS sections stay motion-opt-in — plus the Signal Horizon/hotspot guards: `LiveObject.tsx` exports
  `LiveHotspot`/accepts `hotspots`, renders `live-hotspot__marker` buttons with
  `aria-expanded`/`aria-controls` + `focusLivePiece`, publishes `data-dragging`, clip-opens callouts via
  GSAP and stays static under reduced motion; `src/lib/live-anchors.ts` exists with `liveAnchors`,
  `writeLiveAnchor`, `projectRigPoint` and `writeStageAnchorFromPixels`; the scene has
  `SignalHorizon`/`projectAnchors` + `Vector3.project(camera)` and the DOM fallback has
  `DOM_SIGNAL_NODES`/`projectRigPoint`; chapters 01–05 and the sub-pages carry the floating/tethered
  rewrite markers (tether rail, `Parallax`, `hud-strip`, `archive-lattice`/archive tether, `portal-rings`,
  404 `Parallax` + floating instruments, Footer "end of transmission"); and `globals.css` appends the
  `space UI — horizon stage` section (hero pointer contract, radial mask, mobile density, no animations)
  with the `live interaction coherence` section, hotspot chrome, drag step-back and
  `live-hotspot-ping` keyframes present — plus the interactive-foreground guards (§8): the
  `.world-stage__webgl` stage layer is the world's one pointer-interactive surface
  (`pointer-events: auto`) while the stage root, `ReadingLayer` and scrims stay inert, the canvas
  ships `touch-action: pan-y`, and `html.world-dragging` locks selection after the 6 px slop (the next
  pass superseded the `auto` surface by pinning the entire z-20 foreground subtree to `none`); the
  drag-orbit lives in the shared store (`orbitX/orbitY/orbitVX/orbitVY/orbitHold`,
  `MAX_ORBIT_PITCH = 0.5`, exported `resetOrbit`) and is composed by `CameraRig` as a spherical
  offset around the spline look-at with the `exp(-2.6·dt)` inertia decay, while `DomWorld` routes
  its drag through the same store with a single `gsap.ticker` `orbitSync` applier; `world-anchors.ts`
  exposes the zone-anchor store + focus API, `Scene.tsx` has the `ZoneAnchorRig` writing anchors via
  `Vector3.project(camera)` and resetting on unmount, and `DomWorld` writes them from the real
  `.dom-node--0..5` rects (300 ms interval under reduced motion) with tap zone focus;
  `ZoneInstruments.tsx` renders real `aria-pressed` buttons from a `z-30` pointer-transparent layer
  with rAF ref writes (the tick loop must not setState per frame), an orbit-reset chip labelled
  `t.product.problem.mapReset` past 0.02 rad, and home mounting the six-zone layer; and the
  `world — interactive foreground` CSS section exists (`.world-zone-instrument` chrome with its own
  `touch-action: pan-y` + focus-visible ring) with the lightened scrim alphas (base mid `0.18`,
  column `0.5`/`0.14`, edge `0.5`) and no new reduce block — plus the foreground-universe + FloatPanel
  guards (§9, five tests): `WorldCanvas` renders the `z-20` inert `.world-foreground` layer
  (`DomWorld` + `Scene`) over `main` with `ReadingLayer` as a separate `z-0` underlay, and `Scene` has
  `alpha: true`, `setClearColor(0x000000, 0)`, no `<color attach="background">`, canvas
  `pointerEvents: "none"` + `touchAction: "pan-y"`; `FloatPanel.tsx` exists with
  `data-no-world-drag`, `data-fp-panel`/`data-fp-surface`, `gsap.quickTo`, `--fp-rx/--fp-ry/--fp-z`
  (+ `--fp-mx/--fp-my`), the fine-pointer media query and reduced-motion/`world.reduced` gating, is
  imported/rendered by Home/Product/About/Careers/Policy/Blog/Footer/not-found, the home hero panel
  wrapper opts back in with `pointer-events-auto`, and the un-wrapped invariants hold (Product's 70vh
  `LiveObject` stage has no FloatPanel; `CoreProblemMap`/`CoreProblemScene`/`ApplicantsExplorer`/
  `RoleMindMap` stay FloatPanel-free; flagship `Marquee` left un-wrapped); `globals.css` carries the
  `world — foreground universe` + `world — foreground coherence` sections (z-20, `pointer-events: none
  !important` subtree, shift/mask cancellation, opacity caps 0.9/0.82/0.42, `html[data-world-hover="1"]`
  crosshair hint, `[data-fp-surface]` backdrop-filter + `@supports` fallback, no new reduce block or
  top-level animations); `DomWorld` sets/clears the `worldHover` dataset flag and excludes
  `[data-no-world-drag]`; and `WorldCanvas`'s window `pointermove` writes `world.px/py` while
  `Scene`'s `UI_SELECTOR` includes `[data-no-world-drag]` — plus the zone↔section
  pairing guards (§10, five tests): `zone-pairing.ts` exists with the full API
  (`setZoneSectionPairings`/`navigateToZoneSection`/`activateZoneForSection`/
  `clearZonePairings`/`subscribeZonePairing`/`resolveZoneSection`/`refreshZonePairings`/
  `getActivePairedZone`) and the zero-registration `[data-chapter={i}]` fallback branch plus
  the `-45%/-45%` observation band; all three click paths navigate
  (`ZoneInstruments` `navigateToZoneSection(index, { focus: false })` + `data-paired-active`,
  `Scene` mesh click and its reduced-motion one-off-raycast twin, `DomWorld` tap) while
  `Escape`/empty-click handlers only ever `clearWorldZoneFocus` (never scroll); every one of
  the six zone meshes reads `world.zoneHighlight` into a damped (reduced-motion-snapping)
  paired boost, the test-pinned `interactive` tags survive, `world.ts` declares
  `zoneHighlight` and the engine never assigns `world.zoneFocus` (`focusWorldZone` appears
  exactly once, inside the explicit `navigateToZoneSection`); each sub-page registers its
  exact pair table with a `clearZonePairings` cleanup and every registered `sectionId`
  is defined in the same file (Policy `policy-hero`/`employees`/`applicants`, Product
  `product-hero`/`audience`/`features`/`problem`/`why`/`cta`, About
  `anthem`/`milestones`/`deliver`/`community`/`mission`/`culture`, Careers
  `believe`/`operate`/`roles`/`hiring`/`careers-hero`/`apply`, Blog list
  `blog-hero`/`posts` + article `blog-article`/`references`); and home stays
  unregistered (`HomeContent` never calls `setZoneSectionPairings`) while `ScrollRail`
  carries the tether dot on the active paired chapter — plus the spatial harmony
  guards (§11, six tests): the home hero split-stage grid + in-flow compact
  terminal and retired bottom-right overlay, the Product split stage with no
  `transmission` copy overlay over the nodes, the `ZoneInstruments` protected
  selector / `data-occluded` / `tabIndex` toggle / compact-expand pill and the
  simplified `ZoneTag` (no hairline), the 26px circular hotspot marker CSS +
  centered mask + hidden hero duplicate status/hint, the Home 01–05 / sub-page
  declutter (no `hud-frame`, one `hud-strip`, no `transmission` class, pinned
  strings), and the sticky-only-lg / in-flow-terminal / no-new-reduce-block
  contract — plus the adaptive chrome + protected docks guards (§12, five
  tests): the live-object HUD idling quiet (controls `opacity: 0.35`,
  status/hint `0.4`, all with the slow `opacity 0.48s` fade-out) and engaging
  fast on `:hover`/`:focus-within`/`[data-engaged="true"]` at
  `transition-duration: 0.15s`, the quieted `0.3rem 0.55rem` buttons with
  `0.3`/`0.35` border alphas and the removed hero `opacity` override,
  `LiveObject` deriving `data-engaged` straight from the store snapshot
  (`dragging || focused !== 0 || hovered !== 0`, no new state/timers), the
  `ForecastTerminal` root carrying `data-hud-protected="true"` and
  `ZoneInstruments` extending `PROTECTED_SELECTOR` with
  `[data-hud-protected], header, .z-10\.border-y, .ticker,` in front of the
  pinned second literal, the `isProtectedPill` ~90px/±14px expanded-pill edge
  rule (pure arithmetic, no layout reads) combined into the `occluded` check
  as `isProtectedPoint(px, py) || isProtectedPill(px, py)`, and the
  motion-safety contract (idle/engage chrome is opacity-only with no
  `pointer-events`/`display` changes, the no-preference block keeps hotspot
  transitions at 0.18s while status/hint/controls fade over 0.48s, and no new
  reduce block after the DomWorld one).
- `scripts/contact-nav.test.mjs` — 20 guards for the cross-route "Contact us" defect (added with the fix): the
  route → `href` contract on all seven sub-routes plus the home route, `hashId` only ever yielding a plain DOM id,
  and an executable end-to-end scenario — *from `/about` the CTA lands on chapter 05 / portal* — driven through a
  fake DOM with deterministic frames (the section mounts late, the preloader holds `.no-scroll`, the scroll is
  handed to Lenis exactly once with `offset: -20`), the single corrective pass that absorbs a late layout shift
  and its back-off the moment the visitor scrolls or presses a key, plus source guards that the CTA is a real `<Link>` driven by
  `contactAction(pathname)`, that phones get their own CTA in the mobile overlay, that `#contact` is defined by
  chapter 05 **only**, and that every `href="/path#id"` in `src/` points at an anchor its destination page defines
  (this is what caught the blog's `/careers#apply` CTAs, which had the same failure mode).
- `npm run typecheck` — clean (route types regenerated).
- `npm run lint` — clean.
- `npm run build` — clean: 8 routes prerendered, 3 dynamic API routes.
- Route smoke test on the dev server (`/_next/mcp`) — `get_routes` lists all 11 entry points and
  `get_compilation_issues` returns `{"issues":[]}`; the server HTML of `/about`, `/policy`,
  `/products/tecnoindicator`, `/blog` and `/careers` all ship
  `<a data-testid="nav-contact" href="/#contact">`, while `/` ships `href="#contact"` and defines `id="contact"`
  exactly once (chapter 05).
- Production server smoke test — `/`, `/about`, `/careers`, `/policy`, `/blog`, `/products/tecnoindicator` return `200` **and ship all three reading-layer scrims in the server HTML** (the first paint is readable before WebGL or hydration); `/products` redirects `307`; unknown routes return the immersive `404`; `/api/blog` returns the seeded payload; `/api/health` returns `500` only because no PostgreSQL instance is attached in the test sandbox.

- `/policy` smoke assertions — seven `data-testid="policy-role"` buttons, four mind-map branches, sixteen
  requirement leaves, one `mailto:` CTA, and `</span> <span` between split words in the hero markup.
- `/products/tecnoindicator` launch video assertions (verified against the production server) — the SSR HTML ships the `<video controls playsinline preload="metadata" loading="lazy" width="1280" height="720">` source `/video/blog/official tecnoindicator launch.mp4` after the scenario chart dashboard and before the "Core problem" heading, with the "Official TecnoIndicator launch" title and description.
- `/blog/lobot-2026-recap` smoke assertions (verified against the production server) — SSR HTML ships the cover `/images/blog/lobot 2026 recap.png`, the embedded `/video/blog/lobot 2026 recap.mp4`, the author "LoBot LLC Team", the date "December 26, 2026", a reading-time estimate, no References panel, and the `/careers` "Careers" + `/careers#apply` "Apply now!" buttons; `/api/blog` returns `lobot-2026-recap` first (2026-12-26) among the 8 seeded posts.
- `/products/tecnoindicator` smoke assertions — the SSR HTML ships one `data-coremap` stage
  (`data-coremap-live="false"`) with four `data-coremap-card` nodes wrapping four real buttons, four
  `data-coremap-wire` tether paths, one `data-coremap-hub` reading `04` / `Core problem`, one
  `data-coremap-reset` control and the orbit hint, and **no** `data-coremap-scene`: the three.js layer is
  client-only by design, so the first paint is the CSS-3D map and the canvas upgrades it in place.
- Typography — the whole type system is self-hosted through Fontsource in `src/app/fonts.css`:
  Bricolage Grotesque Variable (display, wght 200–800 + opsz), Geist Variable (text/UI), Geist Mono
  Variable (labels/figures) and Instrument Serif (accent, 400 + italic) — no `public/fonts/` folder, no
  preload (Fontsource files are hashed), and page headlines render their last word inside
  `.serif-accent`.

**Runtime notes**

- The 3D scene needs a WebGL2 browser; without one the site renders the CSS-3D world (`dom` mode) and all content remains readable. Both paths are covered by `npm test`; the WebGL path additionally logs the detected renderer to the console.
- Scroll-driven effects are verified through the scroll-state contract (`world.ts`) rather than pixel snapshots — the camera pose is a pure function of scroll progress, so it can be reasoned about and replayed deterministically.
- If you change zone spacing or camera keys, re-check the framing with a quick geometry pass (each zone should land near the centre of the frustum at its anchor).
- Cross-route fragments are verified in two halves: the SSR HTML proves the `href` and the anchor id, and the
  fake-DOM test proves the wait-then-scroll behaviour. The browser half of the `next-dev-loop` skill
  (`agent-browser`) needs a Chrome binary that this sandbox cannot download — see `.github/skills/SKILL.md`.

---

## 🌍 Internationalization

The site supports **3 languages** out of the box:

- **English** (`en`) — default
- **Spanish** (`es`)
- **Vietnamese** (`vi`)

The server renders English; the selected language is restored from `localStorage` (`lobot-lang`) after hydration and persisted when changed in the navbar. All UI strings live in `src/i18n/*.ts` — `en.ts` defines the `Dict` type, so a missing translation fails typecheck. The redesign reuses the existing dictionary verbatim; no new keys were required.

---

## 🎨 Design System

- **Palette** — the original teal/emerald hue family is kept (`brand-300 #5eead4`, `brand-400 #2dd4bf`, `brand-500 #14b8a6`, `brand-700 #0f766e`), now layered on a deep-space surface (`--page #04060b`) with an ember accent (`#fb7185`) for the volatility chapter. Light theme is a mist variant (`--page #f4faf9`) of the same hues, and the WebGL palette follows the theme live.
- **Type** — Bricolage Grotesque Variable display (self-hosted Fontsource, wght 200–800 + optical size) with per-size negative tracking (`display-xl/lg/md`), Geist for text, Geist Mono micro-labels for HUD copy, and one Instrument Serif italic accent word per headline; `hanging-punctuation` instead of `text-indent`. The space-UI chrome adds the orbital/HUD decoration classes (`.orbit-stage`, `.orbit-arm`, `.hud-frame`, `.hud-dot`, `.transmission`, `.archive-lattice`, `.portal-rings`, `.hero-horizon`, `.horizon-stage`, `.live-hotspot`), all `aria-hidden` decoration and opt-in motion.
- **Surfaces** — `.glass` (blur + hairline + inset highlight, now 0.80/0.86 alpha so the world cannot glow through a card), `.edge-glow`, `.tilt` + `.sheen` for real 3D card behaviour, `.reading-layer` (base wash + reading column + seam frame), `.reading-text` halo, `.reading-sheet` for long-form columns, `.mask` for line reveals, `.split-word` for display-word reveals and `.seek` for the anthem track.
- **Chrome** — fixed HUD navbar with a scroll progress hairline, a right-side chapter rail, a cursor that scales on interactive targets, film grain and vignette over the world (both below the content, so neither ever crosses a glyph).
- **Iconography** — all emoji from the previous UI were replaced by `src/components/Glyphs.tsx`, a coherent 46-glyph stroke set drawn on a 24px grid with a 20px live area, one 1.6px stroke, round caps and `currentColor`; standalone emblems sit in a 40px tile (see *Role emblems*).

---

## 🤝 Contributing

We welcome contributions from everyone, including AI-generated and AI-assisted code.

### Our Standards

- Be respectful and inclusive.
- Provide constructive feedback.
- Focus on improving the project.

### Contribution Guidelines

- All contributions are welcome (features, bug fixes, documentation, design improvements, etc.).
- AI-generated / AI-assisted contributions are explicitly allowed, but you must rigorously test the codebase before pushing.
- Always run the site in multiple browsers and test responsiveness, the 3D scene on a low-end device, keyboard navigation and reduced-motion mode.
- Open a Pull Request with a clear description of changes.
- You are required to justify why your UI looks better and more consistent compared to the original one if your Pull Request changes the UI.
- Ensure your code passes `npm run typecheck`, `npm run lint` and `npm run build` before submitting.
- Reference any related issues.

Violations of this Code of Conduct may result in temporary or permanent bans from the project.

---

## 📄 License

**BSD 3-Clause License** — see [LICENSE](LICENSE) for details.

```
Copyright (c) 2026, LoBot LLC
```

---

## 🙏 Credits

**Author & Maintainer**
🤖 [LoBot LLC](https://github.com/LoBot-LLC)
