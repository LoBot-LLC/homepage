# LoBot Homepage

The official landing website for **LoBot LLC** — an AI-native startup building logistics and business solutions that help organizations of every size make future-ready strategic decisions.

<img width="2048" height="1152" alt="lobotintro" src="https://github.com/user-attachments/assets/562df521-125c-4a42-96c2-513a49e4c1be" />

> **2026 redesign — "Signal Horizon".** The site is no longer a flat card grid. It is a single, persistent 3D world that the visitor travels through as they scroll: a camera flies a Catmull-Rom spline across six chapters (Origin → Fracture → Lattice → Monolith → Neural → Portal), with GSAP ScrollTrigger choreographing masked typography, pinned-stage fades, parallax instruments, magnetic buttons and tilt cards on top. The world is rendered three ways — full WebGL, a light WebGL tier for software rasterisers, and a CSS-3D tier for machines with no WebGL at all — so the experience survives hardware acceleration being switched off ([details](#three-renderers-one-design)). And the copy is no longer a passenger on that world: a fixed reading layer of page-coloured scrims, a re-stopped light theme and a measured 4.5:1 contrast floor keep every sentence legible while the 3D keeps its own half of the screen ([details](#readability-over-the-world)).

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

One fixed, full-viewport `<Canvas>` lives behind the entire site (`src/components/world/WorldCanvas.tsx`). It is **never remounted** between routes; sub-pages simply park the camera in the zone that matches their content, so navigation feels like moving through a place instead of loading a document.

| Chapter | Zone | What you see | File |
|---------|------|--------------|------|
| 00 · Origin | `z = 0` | A living, noise-displaced icosahedral core with fresnel rim, orbital rings, satellites and an additive glow — the LoBot data-heart | `src/components/world/zones/Origin.tsx` |
| 01 · Fracture | `z = -26` | 150 instanced shards drifting apart over a wireframe horizon, lit with ember light — volatility | `zones/Fracture.tsx` |
| 02 · Lattice | `z = -52` | The shards reassembled: a geodesic wireframe cage, pulsing surface nodes and calm teal rings — explainable order | `zones/Lattice.tsx` |
| 03 · Monolith | `z = -78` | A holographic forecast slab (grid + scenario curves + scanline shader), animated bar array and orbiting commodity orbs | `zones/Monolith.tsx` |
| 04 · Neural | `z = -104` | A reasoning graph of 90 nodes, ~150 edges and signal packets firing along the wires | `zones/Neural.tsx` |
| 05 · Portal | `z = -130` | A four-ring portal with an inward particle spiral and a bloom-lit event horizon | `zones/Portal.tsx` |

Global layers: 2,600-point depth dust (`Dust.tsx`), theme-aware fog and lighting, ACES filmic tone mapping, and a `Bloom` + `Vignette` post chain on high-tier devices.

### Three renderers, one design

The site has to survive a machine with **hardware acceleration switched off** and still be a 3D site. Chromium 137+ no longer falls back to SwiftShader on its own, so `canvas.getContext("webgl2")` just returns `null` — and `new THREE.WebGLRenderer()` then throws during React's commit phase, taking the page (and the preloader curtain) down with it. The homepage therefore probes the GPU *before* three.js is imported:

| Probe result | Mode | What renders | three.js |
|---|---|---|---|
| strict `webgl2` OK, hardware renderer | `webgl` | the full scene: `dpr` ≤ 1.75, bloom + vignette, shader pre-warm | ✅ full |
| strict refused, lenient `webgl2` OK (SwiftShader / llvmpipe / WARP) | `lite` | the same six zones at a fraction of the cost: `dpr` 0.6, `low-power`, no post chain, no pre-warm | ✅ light |
| no `webgl2` at all (acceleration off, blocklisted driver, WebGL1-only) | `dom` | `DomWorld`: a 3D scene built from CSS `perspective` + `preserve-3d` — sky, orbs, a rotating rig of rings/nodes/cage, a perspective grid and a scanline | — |

Order of operations in `src/lib/world-mode.ts`:

1. a throwaway canvas asks for `webgl2` with `failIfMajorPerformanceCaveat: true`;
2. if refused, a second throwaway asks leniently (the SwiftShader path);
3. otherwise a `webgl` (1) context is recorded as a diagnostic only — three r187 needs WebGL2;
4. the `WEBGL_debug_renderer_info` string is matched against `swiftshader|llvmpipe|lavapipe|softpipe|microsoft basic render|…`, because the caveat flag is a hint that not every browser honours;
5. every context is released with `WEBGL_lose_context`.

`DomWorld` is **server-rendered and always mounted**: it is the first paint *and* the fallback. The WebGL scene is loaded through `next/dynamic(..., { ssr: false })` inside `WorldErrorBoundary`, which drops back to `dom` if anything throws at all — including a `webglcontextlost` that never restores. The preloader curtain additionally has a 3 s JS timeout *and* a CSS animation that hides it after 3.2 s, so no failure can leave a locked overlay on screen.

Visitors can override the automatic choice from the footer (**Auto / Full / Static**, persisted in `localStorage["lobot-world"]`) or from the URL:

```bash
/?world=full     # force the WebGL scene even on a software rasteriser
/?world=static   # CSS-3D world only, no canvas at all
/?world=auto     # back to the probe
```

To reproduce the reported failure locally, launch Chrome under the same conditions: `--disable-gpu --disable-software-rasterizer` (total refusal → `dom`) or `--use-angle=swiftshader --enable-unsafe-swiftshader` (software raster → `lite`), then read `chrome://gpu` and the `[world] …` console line the site logs.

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
| Curtain preloader with % counter | `fx/Preloader.tsx` | Hides the first shader compile, runs once per session, respects reduced motion, skips itself in `dom` mode, and is force-hidden by a 3 s timeout + CSS failsafe |
| Masked line/word reveals | `fx/motion.tsx` → `MaskedLine`, `SplitText` | Initial state is set in JS, so no-JS and reduced-motion visitors see plain readable text |
| Scroll-scrubbed hero dive | `fx/motion.tsx` → `ScrubFade` | Copy fades and lifts while the camera flies into the core |
| Magnetic buttons | `Magnetic` | Cursor-proportional displacement with an elastic release |
| CSS-3D tilt cards with cursor sheen | `TiltCard` | `--rx/--ry/--mx/--my` custom properties, GPU-only transforms |
| Depth parallax | `Parallax` | Different drift speeds per instrument panel |
| Custom cursor | `fx/Cursor.tsx` | Lagging ring + precision dot, `mix-blend-mode: difference` |
| Chapter rail + scroll progress | `fx/ScrollRail.tsx`, `Navbar` | IntersectionObserver-driven active state |
| Count-up statistics | `Counter` | GitHub community numbers animate on first view |
| Marquee technology strip | `ui.tsx` → `Marquee` | CSS-driven, pauses on hover |

### Readability over the world

The world is the design; the words are the product. For a while those two were fighting: the fixed
`WorldCanvas` sits at `z-0`, `main` is transparent, so whichever ring, core or lattice was on screen sat
directly behind the headline, the paragraph and the micro-labels — and `.glass` at 0.62 alpha let the
shader glow straight through the cards. The film grain did not help either: it was `z-index: 60`, i.e. a
noise field painted across every piece of text on the site.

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
| 0 | `.atmosphere`, `WorldCanvas` (`DomWorld` + WebGL `Scene`) | 0 | the 3D stage, untouched |
| 1 | `.reading-layer` — `__base`, `__column`, `__edge` | 2 (inside the stage) | knock the world back, hold the reading column, hide the canvas seam |
| 2 | `.vignette`, `.grain` | 1, 2 | cinematic grade — **below** the content, never over the type |
| 3 | `main`, `.glass`, `.reading-sheet`, `.reading-text` | 10 | the reading surface itself |

`ReadingLayer.tsx` is server-rendered inside the fixed stage, so the first paint — before any WebGL,
before hydration — is already readable. It is `aria-hidden` and `pointer-events: none`: it is a colour,
not a control.

#### The composition — both are displayed

The scrims alone would flatten the world into a gradient, so the layout moves too:

- **`lg+`** — the WebGL stage is translated `11%` right and its left edge is feathered with a
  `mask-image`, and the CSS-3D fallback rig takes the same `16%` offset so the two renderers compose
  identically. The reading column is then nearly page-solid on the copy side (`0.84` → `0.68` → `0.24`
  alpha across the first 58 % of the width) and fully clear from 78 % onward: the world keeps its own
  half of the screen instead of sitting under the words. Nothing is scaled, so the canvas keeps its
  native resolution.
- **below `lg`** — content is full width, so there is no "other half" to move into. The world stays
  centred, the scrim flips to a vertical band, and the world is read in the gaps between sections.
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

The site used to set everything in the operating system's Helvetica, which is exactly why page after
page read as untouched template. All four families are now self-hosted through Fontsource
(`src/app/fonts.css`), split by `unicode-range` so an English visitor downloads the Latin subset and a
Vietnamese visitor the Vietnamese one — no third-party font CDN, no request to a blocking origin.

| Role | Family | Axis / weights | Where it is used |
|---|---|---|---|
| Display | **Bricolage Grotesque Variable** | weight 200–800 + optical size | `.display-xl`, `.display-lg`, `.display-md`, `.font-display` |
| Text / UI | **Geist Variable** | 100–900 | body copy, nav, cards |
| Labels + figures | **Geist Mono Variable** | 100–900 | eyebrows, HUD numerals, chart axes, chips |
| Accent | **Instrument Serif** | 400 roman + italic | one italic word in page headlines |

Why these: the 2026 pairing surveys of 2,190 award-gallery sites put Inter everywhere and name
Bricolage Grotesque the display grotesque to reach for instead; ABC Diatype is the studio grotesque in
most Awwwards typography honours and Geist is its open neighbour; Instrument Serif is the most-paired
display serif of the year (35 % of pairs are serif-over-sans). All four are OFL, so the licence cost of
the typography is zero.

The details that do the work:

- **Optical sizing + per-size tracking**: `font-optical-sizing: auto`, with `-0.045em` at `display-xl`
  down to `-0.026em` at `display-md` (the bigger the type, the tighter the tracking).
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

### Performance & accessibility budget

- **Quality tiers**: the probe picks the renderer (see *Three renderers, one design*), then `detectQuality()` downgrades `webgl` further on a coarse pointer, a viewport under 900 px or ≤ 4 cores. `lite` and `dom` already run the reduced particle counts (420 dust points instead of 2,600, 36 neural nodes instead of 90, and so on).
- **`dpr`** is capped at 1.75 on high tier; `antialias` is off because bloom + high-density geometry carry the edges.
- **Shader warm-up** via drei `<Preload all />` so the first reveal of a zone doesn't stall.
- **Only `transform`, `opacity` and shader uniforms animate.** No layout-affecting properties are tweened.
- **Reduced motion** (`prefers-reduced-motion: reduce`) disables Lenis smoothing, GSAP reveals, parallax, tilt, the preloader and post-processing, freezes the camera drift, and leaves a static, fully readable composition.
- **No WebGL?** The `dom` tier is a full CSS-3D world (not a gradient placeholder), `webglcontextlost` downgrades to it live, and all content is server-rendered HTML either way. The three.js chunk is never even fetched in `dom` mode.
- The canvas is `pointer-events-none` and `aria-hidden`; every interaction target is real DOM.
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
| `NEXT_PUBLIC_SITE_URL` | No (defaults to `https://lobotllc.vercel.app`) | Canonical site origin used by `metadataBase`, every canonical/`og:url`, the JSON-LD `@id`s, `/sitemap.xml` and `/robots.txt`. Set it to the preview domain (e.g. `http://localhost:3000`) when auditing locally so the wrapped URLs match what you are testing. |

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
| Typography | **Bricolage Grotesque Variable** (display, weight + optical size), **Geist Variable** (text/UI), **Geist Mono Variable** (labels, figures), **Instrument Serif** (italic accent word) — self-hosted via Fontsource | 5.3.x |
| 3D renderer | `three` | ^0.187.0 |
| 3D bindings | `@react-three/fiber` | ^9.8.2 |
| 3D helpers | `@react-three/drei` (`Preload`) | ^10.7.9 |
| Post-processing | `@react-three/postprocessing` + `postprocessing` (`Bloom`, `Vignette`) | ^3.2.2 / ^6.39.6 |
| Renderer capability | `src/lib/world-mode.ts` — strict/lenient WebGL2 probe, renderer-string classification, `webgl` / `lite` / `dom` resolver, `useSyncExternalStore` state | — |
| Readability | `.reading-layer` scrims (`src/components/world/ReadingLayer.tsx`), `.reading-text` halo, `.reading-sheet` feathered column, `--page-rgb` scrim channels, WCAG token guards | — |
| Section-level 3D | `CoreProblemScene.tsx` — a second, lazy `<Canvas>` (react-three-fiber + drei `Line`, additive sprites instead of a bloom pass) that reuses the same tier decision as the world, orbits on drag and eases to a focused node; the CSS-3D stage stands alone without WebGL | three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7 |
| Tests | Node's built-in test runner (`node --test`) with native TypeScript type stripping | Node 22 |
| Motion | `gsap` (ScrollTrigger) + `@gsap/react` (`useGSAP`, `matchMedia`, `gsap.context` cleanup) | ^3.15.1 / ^2.1.2 |
| Smooth scroll | `lenis` (wired into the GSAP ticker) | ^1.3.32 |
| Cross-route navigation | `src/lib/navigation.ts` — route-aware `href`s (`contactHref`/`contactAction`) and `hashId` fragment validation; `src/lib/scroll.ts` → `scrollToId` waits for the destination section *and* for the scroll lock before handing the tween to Lenis | — |
| Agent skills | `skills` CLI ([skills.sh](https://www.skills.sh/)) + **next-dev-loop** from `vercel/next.js` (`/_next/mcp` runtime verification) and **frontend-design** from `anthropics/skills` (distinctive production-grade UI, typography, quality floor); pinned in `skills-lock.json`, notes in `.github/skills/SKILL.md` | — |
| Embedded media | Native `<video controls playsInline preload="metadata" loading="lazy">` with explicit `width`/`height` — TecnoIndicator launch video section and the blog `__VIDEO__:` marker (Modern Web Guidance `lazy-load-video-and-audio` pattern with progressive-enhancement fallback) | HTML5 |
| Type declarations | `@types/three` ^0.187.0, `@types/node` ^22.19.15, `@types/pg` 8.18.0, `@types/react` 19.2.14, `@types/react-dom` 19.2.3 | — |
| Database | PostgreSQL (`pg`) + Drizzle ORM | 8.20.0 / 0.45.2 |
| DB tooling | Drizzle Kit (`drizzle.config.json`) | 0.31.10 |
| Env | dotenv | 17.3.1 |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` | ^2.0.1 / ^2.1.0 |
| SEO / metadata | App Router `metadata` + `generateMetadata` factory (`src/lib/seo.ts`), `next/og` dynamic cards, JSON-LD, generated `sitemap.ts` / `robots.ts` | — |
| Lint | ESLint + `eslint-config-next` (flat config) | ^9.39.5 / 16.2.6 |
| Runtime | Node.js 22+ | — |
| Package manager | npm (`package-lock.json`) | — |

> **Version note:** `three` is pinned to `0.187.x` because `postprocessing@6.39.x` declares `three >= 0.168 < 0.188`; `@react-three/fiber@9` declares peer `react >= 19 < 19.4`, which matches React 19.2.6.

### Cross-repository stack (shown on the About page)

The About page lists the wider LoBot ecosystem: Supabase, `@supabase/ssr`, `@supabase/supabase-js`, Upstash Redis, Chart.js, Kilo Gateway, TinyFish, GDELT, Google News RSS, ExchangeRate-API, Frankfurter, OpenNext Cloudflare, Cloudflare Workers, Wrangler, GitHub Actions, GitHub API, Playwright, tsx, pnpm and more. The chips are generated from the `STACK` array in `src/components/pages/AboutContent.tsx` and now include the new 3D/motion layer (Three.js, React Three Fiber, drei, GSAP + ScrollTrigger, Lenis).

---

## 📁 Project Structure

145 files, excluding `.git/`, `node_modules/`, `.next/` and generated files (`next-env.d.ts`, `*.tsbuildinfo`).

```
.agents/                           # (not present in this checkout; next-dev-loop is pinned in skills-lock.json)

.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md
│   └── feature_request.md
├── skills/
│   ├── SKILL.md                   # skills used here: frontend-design, next-dev-loop (skills.sh),
│   │                              #   modern-web-guidance, writing-plans, seo (web-quality-skills)
│   └── seo/
│       ├── SKILL.md               # repo-adapted SEO procedure (Next.js 16 App Router)
│       ├── upstream-SKILL.md      # verbatim fetch, hash-pinned in skills-lock.json
│       └── PLAN-SEO-METADATA.md   # audit → decisions → workstreams → acceptance criteria
└── workflows/
    ├── nextjs.yml                 # typecheck → lint → build (placeholder DATABASE_URL)
    └── nodejs.yml                 # production build

docs/
└── plans/
    └── 2026-12-26-tecnoindicator-video-and-lobot-2026-recap.md   # implementation plan for the launch video + recap post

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
└── llms.txt                       # LLM crawler manifest (robots.txt + sitemap.xml are generated)

scripts/                           # node:test suites (no test framework, no browser)
├── world-mode.test.mjs            # pure resolver/probe unit tests
├── world-boot.test.mjs            # boot path against a fake browser (GPU off / software / hardware)
├── i18n-policy.test.mjs           # locale guards: applicants explorer + core-problem map copy
├── forecast.test.mjs              # min/avg/max chart geometry (higher forecast = higher line)
├── coremap.test.mjs               # ring + tether geometry, focus yaw, rotation invariants
├── ui-regressions.test.mjs        # heading split, player width, scenario buttons, mind-map, video + recap post guards
├── readability.test.mjs           # WCAG token maths, layer order, scrim/composition guards
├── contact-nav.test.mjs           # "Contact us" route→href contract, deep-link scroller, fragment targets
└── seo.test.mjs                   # metadata factory, canonical/OG/Twitter, JSON-LD, sitemap/robots guards

src/
├── app/
│   ├── layout.tsx                 # world stage + chrome + providers + theme pre-paint script
│   ├── fonts.css                  # self-hosted type system (Fontsource: Bricolage, Geist, Instrument Serif)
│   ├── globals.css                # design tokens, atmosphere, reading layer, glass, buttons, cursor, reveals
│   ├── page.tsx                   # → HomeContent (metadata from pageMetadata("home"))
│   ├── not-found.tsx              # "Signal lost" 404 (Next adds robots: noindex)
│   ├── opengraph-image.tsx        # 1200×630 social card for / (src/lib/og.tsx renderer)
│   ├── icon.png                   # favicon via the app icon convention
│   ├── sitemap.ts                 # generated sitemap: ROUTE_SEO + live posts (ISR 1h)
│   ├── robots.ts                  # crawl policy: allow public + AI bots, block /api/
│   ├── about/page.tsx
│   ├── about/opengraph-image.tsx
│   ├── blog/page.tsx
│   ├── blog/opengraph-image.tsx
│   ├── blog/[slug]/page.tsx
│   ├── blog/[slug]/opengraph-image.tsx   # per-article card, same getPost() lookup
│   ├── careers/page.tsx
│   ├── careers/opengraph-image.tsx
│   ├── policy/page.tsx
│   ├── policy/opengraph-image.tsx
│   ├── products/page.tsx          # 308 → /products/tecnoindicator
│   ├── products/tecnoindicator/page.tsx
│   ├── products/tecnoindicator/opengraph-image.tsx
│   └── api/
│       ├── blog/route.ts
│       ├── blog/[slug]/route.ts
│       └── health/route.ts
│
├── components/
│   ├── world/                     # THE WORLD LAYER (WebGL + CSS-3D fallback)
│   │   ├── WorldCanvas.tsx        # fixed stage: boot probe, mode switch, reading layer, input wiring
│   │   ├── ReadingLayer.tsx       # the scrim the copy sits on: base wash, reading column, seam frame
│   │   ├── DomWorld.tsx           # CSS-3D world — first paint and permanent WebGL fallback
│   │   ├── WorldErrorBoundary.tsx # last resort: any throw in the canvas drops to the CSS world
│   │   ├── Scene.tsx              # Canvas, fog, lights, zones, post chain (`mode: webgl | lite`)
│   │   ├── CameraRig.tsx          # Catmull-Rom camera spline, parallax, FOV speed-kick
│   │   ├── Dust.tsx               # 2,600-point shader dust field
│   │   ├── layout.ts              # zone anchors, camera/target paths, per-theme palettes
│   │   ├── shaders.ts             # GLSL: noise, core, slab, glow, dust
│   │   ├── theme.ts               # ThemeName
│   │   └── zones/                 # one file per chapter (see the table above)
│   │       ├── Origin.tsx
│   │       ├── Fracture.tsx
│   │       ├── Lattice.tsx
│   │       ├── Monolith.tsx
│   │       ├── Neural.tsx
│   │       └── Portal.tsx
│   │
│   ├── fx/                        # THE MOTION LAYER
│   │   ├── motion.tsx             # Reveal, SplitText, MaskedLine, Chapter, Parallax,
│   │   │                          # Magnetic, TiltCard, Counter, ScrubFade
│   │   ├── SmoothScroll.tsx       # Lenis ↔ GSAP ticker ↔ ScrollTrigger, deep links (hash), anchors
│   │   ├── Cursor.tsx             # custom cursor
│   │   ├── Preloader.tsx          # curtain + percentage counter (JS timeout + CSS failsafe)
│   │   ├── ScrollRail.tsx         # fixed chapter index + page progress line
│   │   └── WorldToggle.tsx        # footer Auto / Full / Static renderer switch + live mode badge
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
│   │   ├── HomeContent.tsx        # 6 chapters + forecast terminal + signal deck + portal CTA (#contact)
│   │   ├── ProductContent.tsx     # TecnoIndicator: scenario chart dashboard, launch video, comparison
│   │   ├── AboutContent.tsx       # anthem, mission, values, stack, timeline, GitHub stats
│   │   ├── CareersContent.tsx     # beliefs, operating model, role picker (mailto), hiring (#apply)
│   │   ├── PolicyContent.tsx      # employee rules + two application rounds
│   │   └── BlogContent.tsx        # featured card grid + article renderer (citations, #apply CTAs)
│   │
│   ├── Navbar.tsx                 # fixed HUD nav, scroll progress, dropdowns, mobile overlay, contact CTA
│   ├── Footer.tsx                 # editorial footer, fading wordmark, live date
│   ├── Providers.tsx              # language + theme context (localStorage, system pref)
│   ├── ui.tsx                     # Shell, Section, SectionHead, Panel, Chip, Stat, Marquee,
│   │                              # PageHero, NumberBadge, MagneticButton
│   ├── Glyphs.tsx                 # 43 hand-drawn stroke icons on a 24px grid, incl. the role emblems
│   ├── Icons.tsx                  # brand marks + platform icons + small line icons
│   ├── seo/JsonLd.tsx             # JSON-LD <script> emitter, escapes '<' as \u003c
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
    ├── world.ts                   # shared mutable scroll/pointer/route state + math helpers
    ├── world-mode.ts              # GPU probe, mode resolver, live world snapshot (pure + testable)
    ├── forecast.ts                # TecnoIndicator scenario data → SVG geometry (pure + testable)
    ├── coremap.ts                 # mind-map geometry: ring points, rotateY, focusYaw, tether paths (pure)
    ├── navigation.ts              # route-aware hrefs (contactHref/contactAction) + hashId validation (pure)
    ├── use-world.ts               # useSyncExternalStore hook over the world snapshot
    ├── gsap.ts                    # single plugin registration point
    ├── scroll.ts                  # Lenis handle + scrollToTarget/scrollToTop/scrollToId (waits for the target)
    ├── blog.ts                    # seed posts, DB sync, graceful fallback
    ├── github.ts                  # live community stats + fallback snapshot
    ├── seo.ts                     # THE metadata registry: SITE_URL, ROUTE_SEO, pageMetadata(),
    │                              #   sitemap/robots data, JSON-LD builders (dependency-free)
    ├── og.tsx                     # next/og card renderer (1200×630, brand type, no external assets)
    └── site.ts                    # re-exports brand URLs from lib/seo

.gitignore                         # deps, build output, generated Next/TS files, local env
AGENT_PROMPT.md                    # agent task brief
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

1. `src/app/layout.tsx` mounts, in order: `SmoothScroll` (input), `.atmosphere` + `WorldCanvas` (world: CSS-3D backdrop, the WebGL scene above it when the GPU allows, and the `ReadingLayer` scrims on top of both), `.vignette` + `.grain` (grade, now *below* the content), `Cursor`, `Preloader`, `Navbar`, `ScrollRail`, `main` (content), `Footer`.
2. Each page view is a client component that composes `<Chapter>` sections. Chapters feed `world.chapterProgress`; the `CameraRig` converts the sum into a camera pose.
3. `ScrollRail` and `Navbar` read `data-chapter` / `data-chapter-label` attributes, so any new `<Chapter label="…">` automatically appears in the rail.
4. Nothing in the 3D layer imports page content: text always lives in i18n + DOM, geometry never encodes copy. That keeps the scene reusable across routes and languages.
5. The only thing the world shares with the copy is a *surface*: `ReadingLayer` (a fixed scrim inside the stage) and the `.reading-*` utilities in `globals.css`. Text never moves for the 3D and the 3D is never hidden for the text.
6. Route changes are owned by `SmoothScroll`: a `window.location.hash` is resolved (`scrollToId` waits for the destination section *and* for the preloader's scroll lock), otherwise the new page starts at the top. The chrome is route-aware through `src/lib/navigation.ts`, which is what keeps chapter 05 (`#contact`) reachable from every page instead of only from `/`.
7. `src/lib/seo.ts` sits **outside** the render tree: routes import `pageMetadata()` for their head tags, the same registry feeds `sitemap.ts` and `robots.ts`, and `layout.tsx` emits the `Organization`/`WebSite` JSON-LD once. Nothing about metadata is duplicated in a page component.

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

## 🔍 SEO, Metadata & Crawl Surface

Search and social metadata is generated from **one registry** — `src/lib/seo.ts` — instead of being
hand-written per page. A route cannot ship a `<title>` without a canonical, or a canonical without a
social card, because `pageMetadata(key)` builds all of it from `ROUTE_SEO[key]`.

| Route | `<title>` (before the `\| LoBot LLC` template) | Canonical | Social card |
|-------|----------------------------------------------|-----------|-------------|
| `/` | LoBot LLC — AI-native business & logistics solutions *(absolute, no suffix)* | `https://lobotllc.vercel.app/` | `/opengraph-image` |
| `/about` | About LoBot LLC: mission, values & team | `/about` | `/about/opengraph-image` |
| `/blog` | Blog: product news, engineering & AI stories | `/blog` | `/blog/opengraph-image` |
| `/blog/[slug]` | the article headline (brand suffix dropped when the title is long) | `/blog/<slug>` | `/blog/<slug>/opengraph-image` |
| `/careers` | Careers: build future-ready logistics tools | `/careers` | `/careers/opengraph-image` |
| `/policy` | Company policy: privacy, security & terms | `/policy` | `/policy/opengraph-image` |
| `/products/tecnoindicator` | TecnoIndicator: 10-year energy price forecasts | `/products/tecnoindicator` | `/products/tecnoindicator/opengraph-image` |

Every one of them ships `<title>`, `<meta name="description">`, `<link rel="canonical">`, the full
`og:*` set (`title`, `description`, `url`, `type`, `siteName`, `locale`, `locale:alternate`, `image`
with `type`/`width`/`height`/`alt`), `twitter:card=summary_large_image` with its own title,
description and image, `robots` (`index, follow`, `max-image-preview:large`, `max-snippet:-1`) and
JSON-LD.

### The metadata contract

- **`metadataBase` lives in the root layout** (`new URL(SITE_URL)`), so every relative URL resolves to
  an absolute one. `SITE_URL` comes from `NEXT_PUBLIC_SITE_URL` and is normalised defensively
  (`normalizeSiteUrl` trims slashes and falls back to the production origin instead of throwing).
- **Title template once**: `title: { default, template: "%s | LoBot LLC" }` in `layout.tsx`. A page
  title that would push the link past 62 characters drops the suffix instead of being truncated
  mid-phrase (`pageMetadata` decides; a 45+ character article headline keeps its own brand-free form).
- **Shallow-merge guard**: Next merges metadata shallowly, so a page-level `openGraph` object would
  silently drop `siteName`, `locale` and `alternateLocale`. `pageMetadata()` always spreads
  `BASE_OPEN_GRAPH` back in — verified by a guard test.
- **Descriptions are clipped, not truncated**: `clampDescription()` collapses whitespace and cuts at a
  word boundary (158 chars max) so a 400-character article excerpt still produces a valid snippet.
- **Cards are files, not URLs**: each route has an `opengraph-image.tsx` (1200×630 PNG rendered by
  `next/og` in `src/lib/og.tsx`, brand gradient + eyebrow + headline + description), so the card is
  content-hashed and cache-busted on deploy. `pageMetadata()` therefore never sets `openGraph.images`
  — an explicit array would override the generated card.
- **Robots are per page**: the layout deliberately does **not** set `robots`; the 404 route emits
  Next's own `noindex`, and a layout-level `index, follow` would ship two conflicting tags on every
  error page.
- **No `hreflang`** — the language switcher translates in place on a single URL (`<html lang>` is
  patched from `lobot-lang`), so `/es/...` alternates would be dead links. Translations are declared
  through `openGraph.alternateLocale` instead; revisit if localised routes are ever added.
- **`/products` is a 308**, not the old 307, so crawlers consolidate it with
  `/products/tecnoindicator`.

### Structured data (JSON-LD)

`src/components/seo/JsonLd.tsx` renders `<script type="application/ld+json">` with `<` escaped to
`\u003c` (so article copy can never break out of the tag). The builders live in `src/lib/seo.ts`:

| Where | Schema |
|-------|--------|
| root layout (every page) | `Organization` (`@id .../#organization`, email, GitHub + LinkedIn `sameAs`) and `WebSite` (`inLanguage: en`, publisher → organization) |
| `/about`, `/careers`, `/policy`, `/blog` | `WebPage` with the route's canonical URL and description |
| `/products/tecnoindicator` | `Product` (brand, category, `offers` at $0, TecnoIndicator repo `sameAs`) + `BreadcrumbList` |
| `/blog/[slug]` | `BlogPosting` (headline, description, `datePublished`, author, publisher) + `BreadcrumbList` |

### Crawl surface

- **`src/app/robots.ts`** (replaces the old `public/robots.txt`) — one rule group with an absolute
  `Sitemap:` and `Host:`, `Allow: /`, `Disallow: /api/`, and explicit `User-Agent` entries for
  Googlebot, Bingbot, Applebot, DuckDuckBot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
  Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, facebookexternalhit, Twitterbot and
  LinkedInBot. `_next/static` is never blocked.
- **`src/app/sitemap.ts`** (replaces the old static XML) — every `SITEMAP_ROUTE_KEYS` entry from the
  registry plus every published article from `listPosts()` (PostgreSQL, seed fallback), with per-URL
  `lastModified`, `changefreq` and `priority`; regenerated hourly (`revalidate = 3600`). `/products` is
  excluded because it redirects.
- **`public/llms.txt`** stays as the optional LLM manifest (not a ranking factor, kept accurate).

### Verifying metadata

```bash
# Head tags for a route (production server on :3000)
curl -s http://localhost:3000/about | grep -oE '<title>[^<]*|<link rel="canonical"[^>]*>|<meta (property|name)="(og|twitter):[^>]*>'
curl -s http://localhost:3000/about | grep -o '"@type":"[A-Za-z]*"' | sort | uniq -c   # JSON-LD types
curl -sI http://localhost:3000/products | head -3                                      # 308 → product page
curl -s http://localhost:3000/robots.txt && curl -s http://localhost:3000/sitemap.xml | head -20
curl -s -o card.png -w '%{content_type} %{size_download}\n' http://localhost:3000/about/opengraph-image
npm run test:seo   # 38 source-level guards for all of the above
```

> **Honest scope:** everything above is verified from the server-rendered HTML, the generated
> `robots.txt`/`sitemap.xml`, the PNG bytes of each card and the guard suite. Search-engine
> indexing, Rich Results eligibility and Lighthouse SEO scores need a live crawl of the deployed
> domain — that validation is still pending.

---

## 🧪 Quality Checks

```bash
# Run every check (same order as CI)
npm test            # test:world (105) + test:seo (38) — every guard in the repository
npm run test:world  # renderer probe, boot path, locale shape, chart + mind-map geometry,
                    # UI regressions, readability, cross-route navigation, videos + recap post
npm run test:seo    # metadata factory, canonical/OG/Twitter, JSON-LD, robots + sitemap only
npm run typecheck   # next typegen + tsc --noEmit
npm run lint        # ESLint (flat config, react-compiler rules included)
npm run build       # production build (Turbopack)

# Build without a live database (same placeholder CI uses)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

Verified for this redesign:

- `npm test` — **143/143 passing** (105 world/UI/navigation/readability + 38 SEO).
- `npm run test:seo` — 38/38: route registry (six indexable routes, unique titles within the template
  budget, unique 120–158-char descriptions, ISO `lastModified`, priority ranges), absolute
  self-referencing canonicals for every route, the OpenGraph shallow-merge guard, Twitter
  `summary_large_image`, article overrides (`og:type=article`, published/modified dates, long-title
  suffix drop), description clamping at word boundaries, `absoluteUrl`/`normalizeSiteUrl` edge cases,
  sitemap coverage (and the redirect excluded), robots rules (`/api/` blocked, `_next` not),
  `Organization`/`WebSite`/`WebPage`/`Product`/`BlogPosting`/`BreadcrumbList` shapes, `<`-escaping in
  the JSON-LD emitter, a card file per route wired to its registry entry, no `next/head`, no
  layout-level `robots`, the 308 product redirect, the favicon, and the absence of the old static
  `public/robots.txt` / `public/sitemap.xml`.
- `npm test` world/UI/navigation half (105) — 105/105 passing: hardware → `webgl`,
  SwiftShader/llvmpipe → `lite`, every context refused → `dom`, WebGL1-only → `dom`,
  preference/URL overrides, context-loss downgrade, server-side boot, the applicants locale-shape
  guard, the forecast-chart orientation guard, twenty-four source-level UI regression guards
  (no `text-indent`, no per-word masks, real spaces between split words, non-breaking hyphen in the
  community heading, full-width anthem bar with `.seek`, scenario buttons keyed by slug and stacked
  like the chart, translated `product.chart` legend, the centre-card emblem tile, the department
  fallback chain, the optical-centring rules, the role glyphs, the mind map rendering a hub / four
  tethers / four DOM nodes, the orbit + hover + focus + reset interaction contract, the lazy
  client-only scene with its off-screen pause and error boundary, the glow-without-bloom rule, the
  CSS-3D stage standing alone without WebGL, the control bar under the stage that can never overlap
  the caption, the reduced-motion/mobile fallbacks, the blog `__VIDEO__:` renderer, the
  TecnoIndicator launch video placement and the `lobot-2026-recap` seed post in three locales), the
  role-emblem contract, the core-problem map copy contract, eight mind-map geometry checks and the
  four-and-twenty readability guards (WCAG luminance maths on the real tokens, `--page-rgb` sync,
  glass alpha floors, layer order, the world never hidden, light-theme gradient stops ≥ 4.5:1, and
  the gradient-clip cascade contract).
- `scripts/contact-nav.test.mjs` — 20 guards for the cross-route "Contact us" defect: the route →
  `href` contract on all sub-routes, `hashId` yielding only a plain DOM id, an executable
  `/about` → chapter 05 scenario through a fake DOM, the single corrective pass after a late layout
  shift, and the source guard that every `href="/path#id"` points at an anchor its page defines.
- `npm run typecheck` — clean (route types regenerated).
- `npm run lint` — clean.
- `npm run build` — clean: 16 static entries (7 routes, 6 social cards, `/icon.png`, `/robots.txt`,
  `/sitemap.xml`) and 6 dynamic routes (3 API handlers, `/blog`, `/blog/[slug]`,
  `/blog/[slug]/opengraph-image`).
- Route smoke test on the dev server (`/_next/mcp`) — `get_routes` lists all 11 entry points and
  `get_compilation_issues` returns `{"issues":[]}`; the server HTML of `/about`, `/policy`,
  `/products/tecnoindicator`, `/blog` and `/careers` all ship
  `<a data-testid="nav-contact" href="/#contact">`, while `/` ships `href="#contact"` and defines
  `id="contact"` exactly once (chapter 05).
- Production server smoke test — `/`, `/about`, `/careers`, `/policy`, `/blog`,
  `/products/tecnoindicator` return `200` **and ship all three reading-layer scrims in the server
  HTML** (the first paint is readable before WebGL or hydration); `/products` redirects **308** to
  `/products/tecnoindicator`; unknown routes return the immersive `404` carrying exactly one
  `robots: noindex`; `/api/blog` returns the seeded payload (now 8 posts, `lobot-2026-recap` first);
  `/api/health` returns `500` only because no PostgreSQL instance is attached in the test sandbox.

- `/policy` smoke assertions — seven `data-testid="policy-role"` buttons, four mind-map branches, sixteen
  requirement leaves, one `mailto:` CTA, and `</span> <span` between split words in the hero markup.
- `/products/tecnoindicator` launch video assertions (verified against the production server) — the SSR HTML ships the `<video controls playsinline preload="metadata" loading="lazy" width="1280" height="720">` source `/video/blog/official tecnoindicator launch.mp4` after the scenario chart dashboard and before the "Core problem" heading, with the "Official TecnoIndicator launch" title and description.
- `/blog/lobot-2026-recap` smoke assertions (verified against the production server) — SSR HTML ships the cover `/images/blog/lobot 2026 recap.png`, the embedded `/video/blog/lobot 2026 recap.mp4`, the author "LoBot LLC Team", the date "December 26, 2026", a reading-time estimate, no References panel, and the `/careers` "Careers" + `/careers#apply` "Apply now!" buttons; `/api/blog` returns `lobot-2026-recap` first (2026-12-26) among the 8 seeded posts.
- `/products/tecnoindicator` smoke assertions — the SSR HTML ships one `data-coremap` stage
  (`data-coremap-live="false"`) with four `data-coremap-card` nodes wrapping four real buttons, four
  `data-coremap-wire` tether paths, one `data-coremap-hub` reading `04` / `Core problem`, one
  `data-coremap-reset` control and the orbit hint, and **no** `data-coremap-scene`: the three.js layer is
  client-only by design, so the first paint is the CSS-3D map and the canvas upgrades it in place.
- `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/policy`, `/products/tecnoindicator` smoke
  assertions — each response ships one `<title>`, one `<meta name="description">`, one absolute
  self-referencing `<link rel="canonical">`, `og:title`/`og:description`/`og:url`/`og:type`/
  `og:image` (with `type`, `width`, `height`, `alt`), `twitter:card=summary_large_image` plus its own
  title/description/image, `robots: index, follow`, `Organization` + `WebSite` JSON-LD, and the
  route-specific schema (`Product` + `BreadcrumbList` on the flagship page, `BlogPosting` +
  `BreadcrumbList` on articles). `/robots.txt` serves the `/api/` disallow + absolute `Sitemap:`,
  `/sitemap.xml` lists all six canonical routes plus all seeded articles, and each card URL returns
  `200 image/png` (≈100 KB, 1200×630).
- Typography — the production CSS bundle contains the four `@font-face` families over 18 emitted
  `woff2` subsets (Latin-only payload: 78 KB Bricolage, 29 KB Geist, 23 KB Geist Mono, 22 KB Instrument
  Serif italic; the browser downloads only the `unicode-range` that matches the page language), and page
  headlines render their last word inside `.serif-accent`.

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
- **Type** — Bricolage Grotesque display with per-size negative tracking (`display-xl/lg/md`), Geist for text, Geist Mono micro-labels for HUD copy, and one Instrument Serif italic accent word per headline; `hanging-punctuation` instead of `text-indent`.
- **Surfaces** — `.glass` (blur + hairline + inset highlight, now 0.80/0.86 alpha so the world cannot glow through a card), `.edge-glow`, `.tilt` + `.sheen` for real 3D card behaviour, `.reading-layer` (base wash + reading column + seam frame), `.reading-text` halo, `.reading-sheet` for long-form columns, `.mask` for line reveals, `.split-word` for display-word reveals and `.seek` for the anthem track.
- **Chrome** — fixed HUD navbar with a scroll progress hairline, a right-side chapter rail, a cursor that scales on interactive targets, film grain and vignette over the world (both below the content, so neither ever crosses a glyph).
- **Iconography** — all emoji from the previous UI were replaced by `src/components/Glyphs.tsx`, a coherent 43-glyph stroke set drawn on a 24px grid with a 20px live area, one 1.6px stroke, round caps and `currentColor`; standalone emblems sit in a 40px tile (see *Role emblems*).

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

**References that shaped the motion direction**
- Awwwards-winning scroll-cinema builds (Immersive Garden-style camera splines, Lenis + GSAP, progressive preloaders)
- Three.js / React Three Fiber scroll-performance guidance (input → state → single render pass)
- GSAP ScrollTrigger documentation on pinning, scrubbing, batching and context cleanup
