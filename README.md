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

### Settings — one icon for Language & Theme

The navbar's two old controls (monitor = theme, globe = language) have been merged into **one Settings icon** (`SettingsIcon` in `src/components/Icons.tsx`, `data-testid="settings-toggle"`). Opening it reveals a single `Settings` panel with two labelled groups:

- **Language** — choose the language of the company website: English (`en`), Español (`es`), Tiếng Việt (`vi`). Restored from `localStorage["lobot-lang"]` before first paint, kept in sync with `<html lang>`.
- **Theme** — choose the theme of the company: `Light`, `Dark`, `System`, plus four richly customised seasonal 3D themes below.

Every option is translated in all three locales (`settings.*` in `src/i18n/{en,es,vi}.ts`), uses `role="menuitemradio"` + `aria-checked`, closes on outside click / Escape, and animates in with GSAP. The selection is written to `localStorage["lobot-theme"]` and applied before paint by `THEME_BOOTSTRAP_SCRIPT` (`src/lib/theme.ts`), which sets both `.dark` and `<html data-theme="…">` so there is no flash of the wrong palette.

### The four live 3D seasonal themes

Selecting a seasonal theme takes over the world stage (beneath the exact same `ReadingLayer` scrims that guarantee contrast) with a **fully animated, interactive, procedural Three.js + GSAP environment**. Every element moves continuously on a shared `MOTION` token scale (`src/components/festive/three-utils.ts`: `fast` / `base` / `slow` / `entrance` durations and named easings); none of them is a static backdrop. Pointer movement drives camera parallax and object sway, and clicking anywhere outside interactive UI triggers a themed burst (fireworks, snow/ornament sparkle, lightning + bat scatter, firework launch).

| Theme | `data-theme` | Palette & gradient | Live 3D environment & interaction | Scene file |
|-------|--------------|--------------------|-----------------------------------|------------|
| **Chinese New Year** | `cny` | Lacquer red `#170507`, imperial gold `#ffd166`, vermilion `#e6392e` | Articulated **dragon dance** (22 segments, dorsal fins, whiskered head) weaving after a glowing pearl; **lion-dance** head with blinking eyes, bobbing jaw, bouncing ears and a lettuce-and-red-envelope offering; a paifang gate with an **upside-down 福** diamond (dào fú = fortune arrived) and vertical **chūnlián** spring couplets; ribbed silk lanterns on catenary strings plus a palace lantern; rising Kongming sky lanterns; koi circling a rippling lacquer pond with gold rings; sycee ingots and hóngbāo envelopes; plum-blossom branches with falling petals; firecracker strings that flash and puff smoke on click; multi-stage rocket fireworks (peony, willow, ring, double) | `src/components/festive/cnyScene.ts` |
| **Christmas Day** | `christmas` | Evergreen `#061612`, snow `#f4fbf7`, candle gold `#f2d58b`, holly `#c63d3d` | Undulating snowfield; 4-tier tree with 48 instanced ornaments, 120 twinkling fairy lights and a spinning star topper; wobbling snowman with carrot nose, top hat and scarf; striped candy canes; breathing lampposts; berry wreath; banking sleigh on an oval flight path; layered falling snow | `src/components/festive/christmasScene.ts` |
| **Halloween** | `halloween` | Midnight violet `#100819`, pumpkin `#ff8c2b`, spectral lime `#a3e635` | Samhain night with a cratered harvest moon, drifting cloud banks and fog layers rolling across the graveyard; a **witch on a broomstick** orbiting the moon with a sparkle trail, a bubbling **cauldron** with rising lime steam, a **black cat** with blinking glowing eyes and a swishing tail, a **spider** descending on silk, a **bat flock** wheeling around the moon with real wing-flap scaling and periodic scatter; a gothic manor with flickering windows and a tower candle; **jack-o'-lanterns** with candle-flicker faces; sheet **ghosts** on figure-eight paths; **will-o'-the-wisps**; owl that turns its head and blinks; swirling leaves; lightning strikes that light the scene | `src/components/festive/halloweenScene.ts` |
| **Vietnamese Reunion Day (30/4/1975)** | `reunion` | Official flag red `#da251d`, star gold `#ffcd00`, sunrise `#ff8a3d` | Modernist **Reunification (Independence) Palace** with its bamboo-burning **stone flower** lattice wall, columns, roof terrace, flagpole and a rotor-spinning **UH-1** helicopter; a **red-flag canopy** of shader-waved banners along Nguyễn Huệ boulevard, each star-emblazoned; the palace flag waves in a gust-driven vertex shader; **searchlight** sweeps across the sky; a Saigon River with shimmering gold reflection stripes; floating **lotus lanterns** whose petals bloom and whose flames flicker; city windows blinking across the river; a **drone light formation** that morphs between the five-point star, the national flag and a dove of peace; firework shells over the water | `src/components/festive/reunionScene.ts` |

The whole UI remaps with each theme: `--page`, `--page-rgb`, `--ink`, `--ink-soft`, `--ink-mute`, `--edge`, `--surface`, `--glow`, `.text-gradient`, `.btn-primary` and the Tailwind `--color-teal-*` / `--color-brand-400` accent variables used by buttons, links, borders and the scroll-progress hairline. Every seasonal palette is checked in `scripts/festive-settings.test.mjs` for `--page-rgb` channel parity, surface alpha, and WCAG 2.2 SC 1.4.3 contrast on both page surfaces (AAA-ish ink, ≥ 4.75:1 soft ink, ≥ 4.5:1 micro-labels and gradient stops).

**No hardware acceleration? Still alive.** `FestiveThemeLayer.tsx` only imports Three.js when `useWorld()`'s strict GPU probe reports a hardware WebGL2 context. With hardware acceleration switched off, a software rasteriser (SwiftShader / llvmpipe / WARP), `?world=static`, or a lost `webglcontextlost`, it lazily loads `canvas2dScene.ts` instead — a 2.5D Canvas 2D renderer with depth-projected, continuously animated lanterns / snowfall / bats / flags, pointer parallax and click bursts. Both tiers cap DPR (≤ 1.5 WebGL, ≤ 1.25 Canvas 2D), pause on a hidden tab, run one rAF loop wrapped in `try/catch/finally`, dispose every GPU resource and GSAP tween on theme switch, and slow to `0.45×` (never freeze) for `prefers-reduced-motion`.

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
Every rule below is enforced by `scripts/readability.test.mjs`, and the repeatable procedure for this
kind of verification lives in the [`.agents/skills/`](.agents/skills) agent-skills registry (the
`webapp-testing` skill, fetched from skills.sh).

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

Per the fetched **`icon-design`** skill (skills.sh `arnavpuri/designskills`): one style per set, icons matched to the library that already exists, and
**decorative next to a visible label** — each tile is `aria-hidden="true"` (the `Glyph` component hides
itself too) because the translated label under the number already names the stat in en/es/vi, so no
locale copy changed and screen readers hear the label, never a duplicated logo name. Cards are keyed
by a stable slug (`data-testid="community-stat-icon-<slug>"`, `data-glyph="<icon>"`), never by the
translated label. Live counting in `src/lib/github.ts` was left as-is by the logo pass; the stats are
now revalidated every 60 seconds and an optional `GITHUB_TOKEN` raises the GitHub API rate limit.
Guards: §7 of `scripts/ui-regressions.test.mjs`
(exact key→icon mapping, six distinct icons, every glyph present in `Glyphs.tsx`, tile above the
counter).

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
| Unified Settings | `src/components/Navbar.tsx` + `src/lib/theme.ts` — one `SettingsIcon` dropdown merging Language (`en`/`es`/`vi`) and Theme (`light`/`dark`/`system` + 4 seasonal 3D themes), `data-theme` pre-paint bootstrap | — |
| Seasonal 3D themes | `src/components/festive/` — four procedural low-poly Three.js + GSAP scenes (`cnyScene`, `christmasScene`, `halloweenScene`, `reunionScene`) with `InstancedMesh` articulated figures (dragon, bats, koi, firecrackers), custom GLSL waving-banner shaders (CNY couplets, Reunion flags), canvas-painted calligraphy textures (福, 春/福 couplets), additive `Points` firework / vapour / spark pools with rocket trails and four shell styles, pointer parallax, click bursts, ≤ 4 lights and full GPU disposal; shared helpers and the `MOTION` token SSOT in `three-utils.ts` | three 0.187, gsap 3.15 |
| No-GPU festive fallback | `canvas2dScene.ts` + `FestiveThemeLayer.tsx` — lazily loaded animated Canvas 2.5D scenes for hardware-acceleration-off / software WebGL / `webglcontextlost`; the CNY, Halloween and Reunion fallbacks mirror the upgraded motifs (gate with 福, dragon chasing the pearl, lion head, witch's orbit, cauldron steam, bat flock, searchlights, palace, flag, lotus lanterns), never a static image | Canvas 2D |
| Readability | `.reading-layer` scrims (`src/components/world/ReadingLayer.tsx`), `.reading-text` halo, `.reading-sheet` feathered column, `--page-rgb` scrim channels, WCAG token guards | — |
| Section-level 3D | `CoreProblemScene.tsx` — a second, lazy `<Canvas>` (react-three-fiber + drei `Line`, additive sprites instead of a bloom pass) that reuses the same tier decision as the world, orbits on drag and eases to a focused node; the CSS-3D stage stands alone without WebGL | three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7 |
| Tests | Node's built-in test runner (`node --test`) with native TypeScript type stripping | Node 22 |
| Motion | `gsap` (ScrollTrigger) + `@gsap/react` (`useGSAP`, `matchMedia`, `gsap.context` cleanup) | ^3.15.1 / ^2.1.2 |
| Smooth scroll | `lenis` (wired into the GSAP ticker) | ^1.3.32 |
| Cross-route navigation | `src/lib/navigation.ts` — route-aware `href`s (`contactHref`/`contactAction`) and `hashId` fragment validation; `src/lib/scroll.ts` → `scrollToId` waits for the destination section *and* for the scroll lock before handing the tween to Lenis | — |
| Agent skills | `skills` CLI ([skills.sh](https://www.skills.sh/)) — installed skills live in the `.agents/skills/` registry: **immersive-3d-web** from `flaeren/immersive-3d-web` (Three.js / R3F / GSAP form, `InstancedMesh` performance budget, retrofit strategy), **enhance-motion** from `kensaurus/skills` (coherent motion-token SSOT, reduced-motion-safe GPU-only motion, verification gate), **next-dev-loop** from `vercel/next.js` (`/_next/mcp` runtime verification), **frontend-design** from `anthropics/skills` (distinctive production-grade UI, typography, quality floor) and **webapp-testing** from `anthropics/skills` (Playwright verification of the local dev/prod server); pinned in `skills-lock.json` | — |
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

153 files, excluding `.git/`, `node_modules/`, `.next/` and generated files (`next-env.d.ts`, `*.tsbuildinfo`).

```
.agents/
└── skills/                         # agent-skills registry fetched from skills.sh
    ├── SKILL.md                    # registry of installed skills (source, usage notes)
    ├── enhance-motion/             # coherent motion pass: motion-token SSOT, reduced-motion, GPU-only (kensaurus/skills)
    │   └── SKILL.md
    ├── immersive-3d-web/           # Three.js / R3F / GSAP reference skill (flaeren/immersive-3d-web)
    │   ├── SKILL.md
    │   └── reference/              # concept-to-form, three-core, r3f-drei, gsap-scroll,
    │                               # performance, retrofit, patterns-and-antipatterns,
    │                               # hero-dressing, micro-interactions, state-and-feedback
    └── webapp-testing/
        ├── SKILL.md                # Playwright toolkit for testing the local web app (anthropics/skills)
        └── scripts/
            └── with_server.py      # starts a dev server, runs an automation script, tears down

.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md
│   └── feature_request.md
└── workflows/
    ├── nextjs.yml                 # typecheck → lint → build (placeholder DATABASE_URL)
    └── nodejs.yml                 # production build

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
├── festive-settings.test.mjs      # unified Settings, i18n parity, 4 palettes (WCAG), live 3D & no-GPU fallback guards
└── festive-motion.test.mjs        # CNY / Halloween / Reunion cultural-motif accuracy, clock-driven liveness, MOTION tokens, light & draw budgets, Canvas 2D mirror

src/
├── app/
│   ├── layout.tsx                 # world stage + chrome + providers + pre-paint theme bootstrap
│   ├── fonts.css                  # self-hosted type system (Fontsource: Bricolage, Geist, Instrument Serif)
│   ├── globals.css                # design tokens, atmosphere, reading layer, glass, buttons, cursor, reveals
│   ├── page.tsx                   # → HomeContent
│   ├── not-found.tsx              # "Signal lost" 404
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
│   │   └── Portal.tsx
│   │
│   ├── festive/                   # THE FOUR LIVE SEASONAL THEMES + NO-GPU FALLBACK
│   │   ├── FestiveThemeLayer.tsx  # tier selection, lazy imports, rAF loop, GSAP entrance, input, cleanup
│   │   ├── types.ts               # PointerState, SceneConfig, FestiveSceneHandle contracts
│   │   ├── three-utils.ts         # MOTION tokens, seeded PRNG, glow/sky/star, calligraphy texture, waving-banner shader, firework system, vapour, disposal
│   │   ├── cnyScene.ts            # Chinese New Year: dragon dance, lion dance, 福 gate + couplets, lanterns, sky lanterns, koi, hóngbāo, firecrackers, fireworks
│   │   ├── christmasScene.ts      # Christmas Day: tree, ornaments, snowman, candy canes, sleigh, snow
│   │   ├── halloweenScene.ts      # Halloween: witch, cauldron, black cat, spider, bats, ghosts, wisps, manor, pumpkins, lightning
│   │   ├── reunionScene.ts        # Vietnamese Reunion Day: Reunification Palace, red-flag canopy, searchlights, lotus lanterns, drone formation, fireworks
│   │   └── canvas2dScene.ts       # animated Canvas 2.5D renderer (mirrors the upgraded motifs) for hardware-acceleration-off visitors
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
│   │   ├── AboutContent.tsx       # anthem, mission, values, stack, timeline, GitHub stats with per-stat logos
│   │   ├── CareersContent.tsx     # beliefs, operating model, role picker (mailto), hiring (#apply)
│   │   ├── PolicyContent.tsx      # employee rules + two application rounds
│   │   └── BlogContent.tsx        # featured card grid + article renderer (citations, #apply CTAs)
│   │
│   ├── Navbar.tsx                 # fixed HUD nav, scroll progress, unified Settings icon (Language + Theme), mobile overlay, contact CTA
│   ├── Footer.tsx                 # editorial footer, fading wordmark, live date
│   ├── Providers.tsx              # language + theme context (7 themes, localStorage, system pref, data-theme)
│   ├── ui.tsx                     # Shell, Section, SectionHead, Panel, Chip, Stat, Marquee,
│   │                              # PageHero, NumberBadge, MagneticButton
│   ├── Glyphs.tsx                 # 46 hand-drawn stroke icons on a 24px grid, incl. role emblems + gitCommit/gitPullRequest/gitFork community logos
│   ├── Icons.tsx                  # brand marks + platform icons + small line icons (incl. SettingsIcon)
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
    ├── theme.ts                   # 7 theme preferences, festive ids, dark/data-theme resolver, pre-paint script
    ├── forecast.ts                # TecnoIndicator scenario data → SVG geometry (pure + testable)
    ├── coremap.ts                 # mind-map geometry: ring points, rotateY, focusYaw, tether paths (pure)
    ├── navigation.ts              # route-aware hrefs (contactHref/contactAction) + hashId validation (pure)
    ├── use-world.ts               # useSyncExternalStore hook over the world snapshot
    ├── gsap.ts                    # single plugin registration point
    ├── scroll.ts                  # Lenis handle + scrollToTarget/scrollToTop/scrollToId (waits for the target)
    ├── blog.ts                    # seed posts, DB sync, graceful fallback
    ├── github.ts                  # live community stats (revalidated every 60 s, optional GITHUB_TOKEN) + fallback snapshot
    └── site.ts                    # company email, social + product URLs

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

1. `src/app/layout.tsx` mounts, in order: `SmoothScroll` (input), `.atmosphere` + `WorldCanvas` (world: CSS-3D backdrop, the WebGL scene above it when the GPU allows — or a live festive 3D / Canvas 2D environment when a seasonal theme is chosen — and the `ReadingLayer` scrims on top of both), `.vignette` + `.grain` (grade, *below* the content), `Cursor`, `Preloader`, `Navbar`, `ScrollRail`, `main` (content), `Footer`.
2. Each page view is a client component that composes `<Chapter>` sections. Chapters feed `world.chapterProgress`; the `CameraRig` converts the sum into a camera pose.
3. `ScrollRail` and `Navbar` read `data-chapter` / `data-chapter-label` attributes, so any new `<Chapter label="…">` automatically appears in the rail.
4. Nothing in the 3D layer imports page content: text always lives in i18n + DOM, geometry never encodes copy. That keeps the scene reusable across routes and languages.
5. The only thing the world shares with the copy is a *surface*: `ReadingLayer` (a fixed scrim inside the stage) and the `.reading-*` utilities in `globals.css`. Text never moves for the 3D and the 3D is never hidden for the text.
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
                    # readability, cross-route navigation, videos + community stat logos,
                    # unified Settings + four live 3D seasonal themes + no-GPU fallback (125)
npm run typecheck   # next typegen + tsc --noEmit
npm run lint        # ESLint (flat config, react-compiler rules included)
npm run build       # production build (Turbopack)

# Build without a live database (same placeholder CI uses)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build
```

Verified for this redesign:

- `npm test` — 143/143 passing (the 125 earlier guards, plus 18 new accuracy/liveness guards in `scripts/festive-motion.test.mjs` covering: per-theme cultural motifs in source (upside-down 福, chūnlián, dragon, lion, Kongming sky lanterns, hóngbāo, sycee, plum blossom, firecrackers; witch, cauldron, black cat, spider, bats, ghosts, wisps, jack-o'-lanterns; Reunification Palace, stone flower, oval lawn, lotus, Nguyễn Huệ, searchlights, Saigon River, official flag star, dove, UH-1), ≥8 clock-driven sinusoidal motions per `update()`, `MOTION` token imports with `reducedSpeed` slowing, ≤ 4 lights, GPU disposal, Canvas 2D mirrors and draw budgets); the 18 guards in `scripts/festive-settings.test.mjs` now also check the official Vietnamese flag red `#da251d` and star `#ffcd00`: theme vocabulary, pre-paint bootstrap, one Settings trigger with two labelled groups, full locale parity, four contrast-verified seasonal palettes + gradients + primary buttons, reduced-motion liveness, four Three.js + GSAP scenes with continuous motion / parallax / click bursts / GPU disposal, stage order under the reading layer, and the animated Canvas 2D tier for hardware-acceleration-off visitors), plus all 107 original guards: hardware → `webgl`, SwiftShader/llvmpipe → `lite`, every context refused → `dom`, WebGL1-only → `dom`, preference/URL overrides, context-loss downgrade, server-side boot, the applicants locale-shape guard, the forecast-chart orientation guard, and twenty-seven source-level UI regression guards (no `text-indent`, no per-word masks, real spaces between split words, non-breaking hyphen in the community heading, full-width anthem bar with `.seek`, scenario buttons keyed by slug and stacked like the chart, translated `product.chart` legend, the centre-card emblem tile, the department fallback chain, the optical-centring rules, the role glyphs, the mind map rendering a hub / four tethers / four DOM nodes, the orbit + hover + focus + reset interaction contract, the lazy client-only scene with its off-screen pause and error boundary, the glow-without-bloom rule, the CSS-3D stage standing alone without WebGL, the control bar under the stage that can never overlap the caption, the reduced-motion/mobile fallbacks, the blog `__VIDEO__:` renderer and reading-time marker filtering, the TecnoIndicator launch video sitting between the dashboard hero and the Core problem chapter with `product.launchVideo` copy in all three locales, and the `lobot-2026-recap` seed post: cover image, embedded video, `__CAREERS_CTA__` last, no `references`, three locales with ≥25 body blocks and ≥1300 words each, and the two community-stat-logo guards: each of the six "open‑source community" stats keyed by a stable slug with its own distinct glyph (`code`/`users`/`bot`/`gitCommit`/`gitPullRequest`/`gitFork`) that exists in `Glyphs.tsx`, rendered as a decorative tile above the counter), plus the role-emblem contract in the locale files (seven roles, seven distinct glyphs that all exist in the icon set), the core-problem map copy contract (one tag per problem and a control label per locale) and eight mind-map geometry checks (one tilted ring, even spacing, deterministic points, one wire per card, every wire landing on the hub, one cubic curve per tether, `focusYaw` swinging every satellite edge-on to its card's side, and `rotateY` preserving length and inverting itself), and the twenty-four readability guards: WCAG 2.2 relative-luminance maths on the real tokens (`--ink`, `--ink-soft`, `--ink-mute` on both page surfaces in both themes), `--page-rgb` staying in sync with `--page`, glass alpha floors, the reading layer existing / inert / below `main`, grain below the content, the reading column being page-solid on the copy side and clear on the stage side, the desktop-only world shift with its mask and matching CSS-3D offset, the world never being hidden, reduced motion keeping the scrims, the halo never reaching gradient type, the light-theme gradient stops clearing 4.5:1, plus the gradient-clip contract: a computed `background-clip: text` in both themes via a shorthand-aware cascade model, no `background` shorthand and no `filter` on clipped type, and a solid colour baseline outside `@supports`.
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

- Settings smoke assertions (verified against the production server) — the SSR HTML ships exactly one `data-testid="settings-toggle"` with `aria-label="Settings"` and no separate theme/language triggers; the compiled CSS bundle contains all four `html[data-theme=…]` palette blocks, their `.text-gradient` overrides, `.btn-primary` gradients, and the `festive-breathe` / `settings-spin` keyframes.
- `/policy` smoke assertions — seven `data-testid="policy-role"` buttons, four mind-map branches, sixteen
  requirement leaves, one `mailto:` CTA, and `</span> <span` between split words in the hero markup.
- `/products/tecnoindicator` launch video assertions (verified against the production server) — the SSR HTML ships the `<video controls playsinline preload="metadata" loading="lazy" width="1280" height="720">` source `/video/blog/official tecnoindicator launch.mp4` after the scenario chart dashboard and before the "Core problem" heading, with the "Official TecnoIndicator launch" title and description.
- `/blog/lobot-2026-recap` smoke assertions (verified against the production server) — SSR HTML ships the cover `/images/blog/lobot 2026 recap.png`, the embedded `/video/blog/lobot 2026 recap.mp4`, the author "LoBot LLC Team", the date "December 26, 2026", a reading-time estimate, no References panel, and the `/careers` "Careers" + `/careers#apply` "Apply now!" buttons; `/api/blog` returns `lobot-2026-recap` first (2026-12-26) among the 8 seeded posts.
- `/products/tecnoindicator` smoke assertions — the SSR HTML ships one `data-coremap` stage
  (`data-coremap-live="false"`) with four `data-coremap-card` nodes wrapping four real buttons, four
  `data-coremap-wire` tether paths, one `data-coremap-hub` reading `04` / `Core problem`, one
  `data-coremap-reset` control and the orbit hint, and **no** `data-coremap-scene`: the three.js layer is
  client-only by design, so the first paint is the CSS-3D map and the canvas upgrades it in place.
- Typography — the production CSS bundle contains the four `@font-face` families over 18 emitted
  `woff2` subsets (Latin-only payload: 78 KB Bricolage, 29 KB Geist, 23 KB Geist Mono, 22 KB Instrument
  Serif italic; the browser downloads only the `unicode-range` that matches the page language), and page
  headlines render their last word inside `.serif-accent`.

**Runtime notes**

- The default world needs a WebGL2 browser; without one the site renders the CSS-3D world (`dom` mode) and all content remains readable. Seasonal themes additionally render an animated Canvas 2.5D environment when WebGL2 is unavailable, software-rasterised or lost, and Three.js is not even downloaded in that path. All paths are covered by `npm test`; the WebGL path additionally logs the detected renderer to the console.
- Scroll-driven effects are verified through the scroll-state contract (`world.ts`) rather than pixel snapshots — the camera pose is a pure function of scroll progress, so it can be reasoned about and replayed deterministically.
- If you change zone spacing or camera keys, re-check the framing with a quick geometry pass (each zone should land near the centre of the frustum at its anchor).
- Cross-route fragments are verified in two halves: the SSR HTML proves the `href` and the anchor id, and the
  fake-DOM test proves the wait-then-scroll behaviour. The browser half of the `next-dev-loop` skill
  (`agent-browser`) needs a Chrome binary that this sandbox cannot download — see
`.agents/skills/webapp-testing/SKILL.md`.

---

## 🌍 Internationalization

The site supports **3 languages** out of the box:

- **English** (`en`) — default
- **Spanish** (`es`)
- **Vietnamese** (`vi`)

The server renders English; the selected language is restored from `localStorage` (`lobot-lang`) before paint and persisted when changed in the unified **Settings** panel. All UI strings live in `src/i18n/*.ts` — `en.ts` defines the `Dict` type, so a missing translation fails typecheck. The Settings panel and all seven theme names/descriptions are translated under `settings.*` in every locale.

---

## 🎨 Design System

- **Palette** — the original teal/emerald hue family is kept (`brand-300 #5eead4`, `brand-400 #2dd4bf`, `brand-500 #14b8a6`, `brand-700 #0f766e`), now layered on a deep-space surface (`--page #04060b`) with an ember accent (`#fb7185`) for the volatility chapter. Light theme is a mist variant (`--page #f4faf9`) of the same hues, and the WebGL palette follows the theme live. The four seasonal themes remap the entire token set plus `--color-teal-*` / `--color-brand-400` accents, `.text-gradient` and `.btn-primary` — lacquer red & gold (CNY), evergreen & snow (Christmas), midnight violet & pumpkin (Halloween), flag red & gold star (Reunion) — all contrast-guarded.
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
