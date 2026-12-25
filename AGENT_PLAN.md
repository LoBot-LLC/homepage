# Agent plan — pass 7 ("Core problem, mapped in 3D")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Base: `50f5700` (pass 6 — role emblems in the applicants card)
Methodology: the `awwwards` skill (type → art direction → motion → QA bar) applied as a written
checklist. Passes 2–6 (renderer tiers with GPU off, applicants explorer, hero de-cluttering, type
system, chart semantics, heading alignment, role emblems) stay in force; nothing here may regress them.

## 0. Brief

| Question | Answer |
|---|---|
| Report | the **"Core problem"** chapter of `/products/tecnoindicator` lists four facts as glowing cards; it should be a **3D mind map** of the core problems instead |
| Audiences | enterprise buyers evaluating TecnoIndicator; procurement/finance/ops readers who skim |
| Constraint carried over | three.js keeps running with hardware acceleration off; teal/emerald hues; no huge background circle; no glued words; the four statements must stay translatable |
| Non-goal | re-writing the copy, adding sections, changing the page's chapter order |

## 1. Findings before coding

Research first (standing process), then code:

- **Radial map anatomy** — a hub in the centre, branches on a shell, bezier *filament* links, breathing
  drift, and labels that fade with distance are the recurring parts of a 3D mind map
  (`github.com/nweissberg/mind-map-3d`, `github.com/ikhanai777/Mindmap`).
- **Accessibility is the hard part** — the best of the references ships an ARIA outline tree, a 2D
  fallback view, honoured reduced motion and a high-contrast mode, and it states plainly that a canvas
  cannot carry the labels (`github.com/nathan9ja-sys/Atlas-3D-Mini-Mind-Map-`). That is the reason this
  implementation keeps every statement as real DOM text and treats the canvas as the depth layer.
- **Icon/label craft** — the pass-6 rules still apply to node labels: one stroke weight, one grid,
  `currentColor`, optical (not mathematical) centring.
- **Repo state** — the world already proves the tier contract (`webgl` / `lite` / `dom` via
  `src/lib/world-mode.ts` + `useWorld()`), `globals.css` already owns the "glass + hairline" surface
  language, and the products chapter (`ProductContent.tsx`, `Chapter index={1}`) renders the four
  statements from `product.problem.items`.

Decision: **two depth layers, one map.** A small, cheap three.js scene at the hub (icosahedral core,
tilted ring of four satellites, additive filaments, seeded dust) that mounts only when WebGL exists,
plus a CSS-3D stage (perspective, per-card `translateZ`, SVG tethers, pointer tilt) that is the entire
map when WebGL does not. Text never enters the canvas.

## 2. Tasks

### T1 — Pure geometry module — *wave 1*

Files: `src/lib/coremap.ts` (new), `scripts/coremap.test.mjs` (new).

- `CORE_RING` (radius 1.05, tilt 0.52, count 4), `ringPoint(index)` with the tilt applied so the ring
  reads as an ellipse, `CARD_ANCHORS` / `HUB_TARGETS` in a 0–100 tether box, `wirePath()` (one cubic),
  and the derived `WIRES`.
- Six tests: one ring (equal 3D radius), even spacing (equal edges + diagonals = square), determinism
  across counts, one wire per card, every wire ending on the hub, a single cubic per wire.
- **Acceptance:** `node --experimental-strip-types --test scripts/coremap.test.mjs` green; no component
  holds a hard-coded coordinate that also exists in this module.

### T2 — The three.js hub — *wave 2*

Files: `src/components/product/CoreProblemScene.tsx` (new).

- Wireframe icosahedral core + inner glow + two slow orbit rings; four satellites on the ring with an
  additive halo and a 1.5× highlight when their card is hovered; filaments as drei `<Line>` (declarative
  — the react-compiler `immutability` rule rejects mutating a `useMemo` material, which is why the first
  draft was rewritten); a seeded `rand()` dust field, matching the pattern the world zones already use
  (`react-hooks/purity` forbids `Math.random` during render).
- Tier contract: `dpr 0.7` + `low-power` + 70 dust points on `lite`; `[1, 1.6]` + 220 points otherwise.
  `frameloop="never"` when the section is off screen. `alpha: true` so it composites over the card.
- **Acceptance:** `npx eslint` clean (the react-compiler rules pass), build clean, no post-processing
  (the section must stay cheaper than the world).

### T3 — The CSS-3D stage — *wave 2*

Files: `src/components/product/CoreProblemMap.tsx` (new), `src/app/globals.css`.

- Hub badge at the centre (count + label + `volatility` glyph) with a dashed orbit ring that rotates;
  four `<li>` cards in a 2 × 2 grid at `--depth` 34/10/10/34 px; SVG tether layer under the cards;
  `perspective: 1400px` + `preserve-3d` rig; `gsap.quickTo` pointer tilt (±7° / ±9°); hover lifts the
  card 26 px, brightens its tether and lights its satellite.
- `IntersectionObserver` mounts the dynamic scene at 240 px and pauses it when it leaves.
- Reduced motion: no tilt, no orbit animation, no transitions. Mobile (< 1024 px): no perspective, no
  wires, no canvas — hub on top, cards in a single rail.
- **Acceptance:** `column-gap: clamp(7rem, 16vw, 12rem)` always exceeds the hub width (checked at 1024,
  1280 and 1536 px: 14 / 28 / 28 px of slack per side); SSR ships the whole map except the canvas.

### T4 — Copy contract — *wave 1*

Files: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`, `scripts/i18n-policy.test.mjs`.

- `product.problem` gains `tags[4]` (one-word node labels), `mapLabel` (hub) and `mapHint` (caption) in
  all three locales; `Dict = typeof en` forces the other two to follow.
- Test: tag count equals item count, tags ≤ 26 characters, label and hint non-empty, in every locale.
- **Acceptance:** `npm test` fails if a locale loses a node label or a tag grows into a sentence.

### T5 — Documentation + gate — *wave 3*

Files: `README.md`, `AGENT_PLAN.md`.

- README: *The core-problem mind map* section (both layers, why the text stays in the DOM), file tree
  (`components/product/*`, `lib/coremap.ts`, `scripts/coremap.test.mjs`), tech-stack row for the
  section-level canvas, test count 52, smoke assertions for `/products/tecnoindicator`.
- **Acceptance:** README matches `find` and a fresh gate run; every number in it re-verified.

## 3. Verification gate (must pass before commit)

```bash
npm test                       # 52 tests: renderer tiers, locale shape, chart + mind-map geometry, UI regressions
npm run typecheck              # next typegen + tsc --noEmit
npm run lint                   # eslint flat config (react-compiler rules included)
DATABASE_URL=… npm run build   # production build
DATABASE_URL=… npx next start -p 3100 -H 0.0.0.0   # smoke: 8 URLs + HTML assertions
```

HTML assertions: `/products/tecnoindicator` returns `200` with one `data-coremap` stage, four
`data-coremap-card`, four `data-coremap-wire`, one `data-coremap-hub` and **zero** `data-coremap-scene`
(the canvas is client-only, so first paint is the CSS-3D map); every other route unchanged
(`/products` 307, unknown 404, `/api/health` 500 only without Postgres).

Nothing is committed until all of the above is green; the branch is pushed to the remote afterwards.

## 4. Wave / ownership map

| Wave | Tasks | Files | Depends on |
|---|---|---|---|
| 1 | T1, T4 | `lib/coremap.ts`, `scripts/coremap.test.mjs`, `i18n/*`, `scripts/i18n-policy.test.mjs` | — |
| 2 | T2, T3 | `product/CoreProblemScene.tsx`, `product/CoreProblemMap.tsx`, `app/globals.css`, `pages/ProductContent.tsx` | T1 |
| 3 | T5 | `README.md`, `AGENT_PLAN.md` | T1–T3 |
| Gate | — | — | all |

Wave 1 is two disjoint file sets (geometry + tests vs. locale copy), so two workers can run it in
parallel; wave 2 is single-owner for `globals.css`, and `ProductContent.tsx` is touched once. At most
**2 workers** in parallel and **4** in total for the pass.

> Environment note: this sandbox exposes no subagent tool and no `skill` tool. The plan is executed
> directly, and the `awwwards` skill is applied as a written methodology (`SKILL.md` fetched from the
> skills repository) rather than as a tool invocation. There is no browser either, so composition was
> verified numerically (grid maths at three widths) and by rasterising an SVG mock of the stage; the
> three.js layer is verified through the build, the lint rules and the pure-geometry tests.
