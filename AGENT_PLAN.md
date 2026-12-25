# Agent plan — pass 8.1 ("Controls under the stage")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Base: `570949c` (pass 8 — the steerable constellation)
Methodology: the `awwwards` skill (type → art direction → motion → QA bar) as a written checklist. Passes
2–8 stay in force; nothing here may regress them.

## 0. This pass

| Question | Answer |
|---|---|
| Report | on `/products/tecnoindicator`, **"RESET VIEW" is printed across the map caption** ("…DRAG TO ORBIT THE WHOLE CONSTELLATION"), and the caption's second line collides with the chip |
| Cause | both affordance chips were `position: absolute` *inside* `.coremap__rig` with `bottom: -2.4rem` / `-2.6rem`. Absolute takes an element out of flow, so the rig reports no height for them and they hang over the caption, which sits immediately after the rig |
| Non-goal | changing what the interaction does, re-writing the four problem statements, touching the scene or the geometry |
| Constraint | keyboard users must not be able to tab to a control that is not on screen; the chip appearing must not shift the caption |

## 1. Findings before coding

Research first (standing process), then code:

- **Absolute positioning inside a component that also holds flow content is the bug, not a tweak** —
  thoughtbot's write-up of exactly this failure (a pause button absolutely positioned in a `<figure>`
  overprinting the newly added `<figcaption>`): *"Absolute positioning removes elements from the flow,
  creating an element without height, which subsequent elements may overlap."* Their fix is to keep the
  control in flow — a grid cell with `place-self` — so sibling content can never be overprinted
  (`thoughtbot.com/blog/absolute-positioning-with-css-grid`).
- **A control that appears later must reserve its box, not its pixels** — Sablonnière's grid-stack piece:
  `display: none` reflows the page when the state flips, `visibility: hidden` keeps the box so nothing
  moves, and a hidden box is still skipped by the tab order and by assistive tech
  (`hsablonniere.com/prevent-layout-shifts-with-css-grid-stacks--qcj5jo/`). Cross-checked in
  `cssportal.com` + `vispero.com` on hiding semantics: `visibility: hidden` = space kept, not focusable,
  not in the a11y tree; `opacity: 0` alone would leave an invisible tab stop.
- **Repo state** — `.coremap__controls` and `.coremap__drag` were the only two absolutely positioned
  things in the map's footer; `.coremap__hint` was a flow sibling with `margin-top: 3rem` that the chips
  were overlapping. `data-visible` was already the visibility contract on both, so only the *layout* and
  the *hiding mechanism* had to change.

## 2. Waves

### Wave A — markup (depends on nothing)

`src/components/product/CoreProblemMap.tsx`

- Move `.coremap__controls` and `.coremap__drag` out of `.coremap__rig` into a new `.coremap__bar` that
  follows the stage.
- Keep `.coremap__hint` after the bar, as its own flow sibling. Keep `data-visible`, `data-coremap-controls`
  and `data-coremap-reset` exactly as they are (tests and the smoke matrix read them).
- Comment the *why* in the JSX: in-flow row, reserved boxes, no overprint.

Acceptance: SSR order is `…</ol></div><div class="coremap__bar">…</div><p class="coremap__hint">`.

### Wave B — CSS (depends on A)

`src/app/globals.css`

- `.coremap__bar` — `display: grid; grid-template-columns: 1fr auto; align-items: center; min-height: 2.15rem`.
- `.coremap__controls` — drop `position/right/bottom/z-index/transform`; keep its column, `justify-self:
  end`, and swap `opacity: 0; pointer-events: none` for `visibility: hidden` + `opacity: 0`, with
  `[data-visible="true"]` restoring both.
- `.coremap__drag` — same treatment on the left column: no absolute, `visibility: hidden` while retired.
- `.coremap__hint` — `max-width: 32rem` (a `ch` cap with 0.18em tracking wrapped three times over),
  `margin-inline: auto`, `text-wrap: balance`, `line-height: 1.7`.
- Mobile (`max-width: 1023px`) — the drag chip leaves (no orbit on touch), the reset chip stays (tapping a
  card still focuses it), and the bar collapses to one column.

Acceptance: no `position: absolute` and no negative `bottom` in any of the four footer rules; both chips
carry a `visibility` reset.

### Wave C — copy (depends on nothing)

`src/i18n/{en,es,vi}.ts` — `mapHint` loses its trailing "drag to orbit…" clause, because `.coremap__drag`
already says it on the row above. Shorter caption, no duplicated instruction, no three-line wrap.

Acceptance: `scripts/i18n-policy.test.mjs` still sees a non-trivial `mapHint` and both control labels in
all three locales.

### Wave D — the guard (depends on A, B, C)

`scripts/ui-regressions.test.mjs` — new test *"the map's controls sit under the stage, never on top of the
caption"*: asserts the bar is a grid with a reserved `min-height`, asserts **none** of
`.coremap__controls` / `.coremap__drag` / `.coremap__hint` is absolutely positioned or hangs on a negative
`bottom`, asserts the chips use `visibility: hidden` → `visible`, asserts the caption's measure and
`text-wrap`, and asserts the markup order (bar before caption). The old mobile guard is updated for the new
`display: none` list.

### Wave E — the gate

`npm test` (58) → `npx tsc --noEmit` → `npm run lint` → `DATABASE_URL=… npm run build` → `next start
-p 3100 -H 0.0.0.0` + curl matrix (`/ /about /careers /policy /blog /products /products/tecnoindicator
/nope /api/blog /api/health`) and the SSR counters. One commit, then push.

## 3. Risk register

| Risk | Mitigation |
|---|---|
| The chip appearing shifts the caption | `visibility: hidden` keeps the box; the bar also reserves `min-height` |
| An invisible button stays tabbable | `visibility: hidden` removes it from the tab order and the a11y tree |
| The caption wraps three times over at 9 px with 0.18em tracking | `max-width: 32rem` + `text-wrap: balance`, and a shorter sentence |
| On touch the drag chip promises something impossible | it is dropped below 1024 px; the reset chip stays because tap-to-focus still works |
| Someone "tidies" the bar back into the stage | the Wave-D guard fails if any footer rule goes absolute |

## 4. Shipped in pass 8 (baseline this pass must not regress)

- **Geometry** (`src/lib/coremap.ts`): `CORE_RING { radius 1.55, tilt 0.42, count 4 }`, `rotateY()`,
  `nodeAngle()`, `focusYaw(index, side)` (swings a branch edge-on to its own card's side), `ORBIT_LIMITS`,
  `CARD_ANCHORS` / `HUB_TARGETS` / `wirePath()` / `WIRES` as the no-WebGL tether map.
- **Scene** (`CoreProblemScene.tsx`): icosahedral core + halo + two torus rings, four bezier branches with
  satellites, energy rings and travelling beads, two seeded starfields, two nebulae, additive glow with
  `NoToneMapping` (no bloom pass), drag read from a ref, focus easing, camera dolly 7.2 → 6.4,
  `frameloop` parked off screen, `lite` and reduced-motion tiers.
- **Stage** (`CoreProblemMap.tsx` + `.coremap*`): drag to orbit, hover to light a branch, click/`Enter` to
  focus (`aria-pressed`), `Escape`/reset to return, hub readout of the focused problem, `SceneBoundary`
  fallback, CSS-3D depth for the `dom` tier.
- **Tests**: 58 total — 8 geometry, 22 UI regression guards, renderer probe/boot, locale contracts.

## 5. Out of scope

Changing the interaction model, re-writing the four statements, adding a chapter, introducing
`@react-three/postprocessing`, or touching `RoleMindMap.tsx` (the policy page's own radial map, with its
own local `WIRES`).
