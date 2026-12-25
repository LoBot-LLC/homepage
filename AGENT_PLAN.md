# Agent plan — pass 8 ("Make the mind map move")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Base: `d3519b0` (pass 7 — the core-problem layout)
Methodology: the `awwwards` skill (type → art direction → motion → QA bar) applied as a written
checklist. Passes 2–7 stay in force; nothing here may regress them.

## 0. Brief

| Question | Answer |
|---|---|
| Report | the "Core problem" mind map "looks not so interactive at all and quite dull" — the cards were dim teal slabs, the hub a tiny faded "04" badge, the nodes and wires barely visible |
| Diagnosis | pass 7 shipped *depth* but not *interaction*: the only live behaviour was a pointer tilt (`gsap.quickTo`) and a hover lift; the scene had no orbit, no focus mode, no camera response, and its glow was one faint sprite |
| Audiences | enterprise buyers evaluating TecnoIndicator; procurement/finance/ops readers who skim; keyboard and screen-reader users |
| Constraint carried over | three.js keeps running with hardware acceleration off; the four statements stay translatable DOM text; no first-paint blocking; teal/emerald light theme + dark variant |
| Non-goal | re-writing the copy, adding chapters, changing the chapter order, adding a post-processing pass |

## 1. Findings before coding

Research first (standing process), then code:

- **What actually makes a node graph feel alive** — `github.com/khawjaahmad/graph-node`: multi-layer
  holographic nodes (outer glow + inner glow + glass core), particle halos, counter-rotating energy
  rings, edge particles along Catmull-Rom curves, a three-layer starfield, drift lighting. Hover scales
  the node ~30 % and intensifies emissive; click enters a focus mode.
- **The bloom trade-off** — `github.com/tordash/ui-studio-oracle-studio/issues/2`: bloom only for HDR
  cores and downsampled; on phones, no bloom at all — fake the halo additively, which is ~90 % of the
  look. Also `NoToneMapping`, because ACES desaturates additive colour. Hover → label chip; click →
  camera eases 0.9 s to front-centre while non-neighbours dim.
- **Focus semantics** — `github.com/thubbard2/constellation-starter` (hover lights a node's links and
  neighbours, click flies the camera) and `github.com/xrazai/myelin/pull/127` (glow at 1/8 resolution,
  pulse beams, effects that *end* so an idle graph is cheap).
- **r3f/fiber 9.8 specifics** — `nabendu.org/blog/react-three-fiber-3`, `theresanaiforthat.com/skill/
  cloudai-x/threejs-skills/threejs-react-three-fiber/`: never `setState` inside `useFrame` (mutate refs);
  demand frameloop needs `invalidate()`; drei `<Html>` comes up empty on the first commit under React 19
  unless it is portalled — so no DOM labels in the canvas, the labels stay in the cards.
- **Repo state** — `useWorld()` already resolves `webgl` / `lite` / `dom`, `world.reduced` already exists,
  `globals.css` owns the glass + hairline language, and `ProductContent.tsx` (`Chapter index={1}`) is the
  only consumer of `CoreProblemMap`.

Decision: **make the map a steering surface, not a picture.**

## 2. Waves

### Wave A — geometry (pure, testable first)

`src/lib/coremap.ts`

- `CORE_RING` → `{ radius: 1.55, tilt: 0.42, count: 4 }`, hub at the origin, `DEFAULT_YAW = π/4`.
- `ringPoint(index, count?, radius?)` — rounded to 3 dp, tilted about X.
- `rotateY(point, yaw)` — the same rotation the rig applies, so tests can predict the screen.
- `nodeAngle(index, count)` and `focusYaw(index, side)`: rotating the rig by φ adds φ to a satellite's own
  angle, so θ_i puts node *i* edge-on to the right and θ_i − π puts it edge-on to the left — i.e. beside the
  hub on the side its own card sits on. Sweeping it to the front would park it underneath the hub badge and
  foreshorten its branch to nothing.
- `ORBIT_LIMITS = { pitch: 0.55, yaw: π }`; `CARD_ANCHORS` / `HUB_TARGETS` / `wirePath()` / `WIRES` kept
  unchanged as the no-WebGL tether map.
- Drop the unused `CARD_TETHERS` export (dead since pass 7).

Acceptance: `scripts/coremap.test.mjs` — 8 tests, including *every* satellite lands edge-on at its own
card's side (`|x| > 1.39`, `|z| ≈ 0`, right sign) after `focusYaw`, and `rotateY` preserves length and
inverts itself.

### Wave B — the scene (`CoreProblemScene.tsx`)

Depends on A.

- Palette per theme (`#5eead4` teal core, rose/amber branches), read from `documentElement.classList`
  with a `MutationObserver` — never `useApp()` (it throws outside `<Providers>`).
- `Glow` — a cached radial-gradient `CanvasTexture` on an additive, depth-write-off sprite: the halo that
  replaces bloom. One shared generator, so no texture per frame.
- `Starfield` ×2 (340 / 120 seeded points — no `Math.random` in render), `Nebula` ×2 (colour washes that
  fill the empty stage).
- `Hub` — wireframe icosahedron, inner sphere, additive halo and two counter-turning torus rings; spins
  unless `world.reduced`.
- `Branch` ×4 — `QuadraticBezierCurve3` hub → `ringPoint(i, 4, 1.9)`, drei `<Line>` in additive
  blending, a faint tail to `ringPoint(i, 4, 4.4)` that runs under its own card, a satellite with an
  energy ring, and two beads travelling the curve. Hover/focus raises line width, opacity and node scale.
- `Rig` — shortest-path yaw damping to `orbit.offset` or `focusYaw(focus, side)`, pitch damping, camera
  dolly 7.2 → 6.4, `frameloop={running ? "always" : "never"}`, `gl.toneMapping = NoToneMapping`.

Acceptance: source guards for `NoToneMapping`, `AdditiveBlending`, no `EffectComposer`, no
`Math.random`, `dpr`/`powerPreference`/star counts under `lite`.

### Wave C — the stage (`CoreProblemMap.tsx` + `.coremap*`)

Depends on A and B.

- Pointer drag → `orbit` ref (`offset`, `pitch`, `dragging`), pointer capture, clamp to `ORBIT_LIMITS`;
  no React state on move, so a drag costs zero renders.
- Hover / focus / blur → `active`; click and `Enter` toggle `focused` (`aria-pressed`); `Escape` and the
  reset control clear both.
- Hub badge becomes a readout: the focused problem's tag and `0N`, otherwise `04` / `Core problem`, inside
  a dashed orbit ring that spins faster when focused.
- A drag hint that retires after the first drag; a reset chip that appears only when there is something to
  reset; `role="group"` + `aria-label` on the stage; `data-coremap-live` / `data-coremap-focus`.
- `SceneBoundary` — a class error boundary that unmounts the canvas and falls back to the CSS map if the
  context dies after the probe said yes.
- CSS: `perspective: 1400px` stage, cards at `--depth` 34/34 vs 10/10 px, `.is-active` lifts +28 px,
  `.is-focused` +44 px with a 3.5 % scale, `.is-dim` 0.45, per-card dot colours, controls/hint, mobile
  stack (no perspective, no canvas, no wires, no controls), reduced-motion overrides.

Acceptance: SSR ships one stage, four buttons, four wires, one hub reading `04`, one reset, and **no**
scene; `aria-pressed` ×4; keyboard toggles work through real buttons.

### Wave D — copy + docs

- `product.problem.mapReset` / `mapDrag` in `en` / `es` / `vi`, and a `mapHint` that now describes the
  interaction instead of the decoration.
- `README.md` — the map section rewritten around the interaction table, stack row, file tree comments,
  smoke assertions and the new test count.
- `AGENT_PLAN.md` — this file.

Acceptance: `scripts/i18n-policy.test.mjs` asserts the two new labels exist in every locale.

### Wave E — the gate

`npm test` (57) → `npx tsc --noEmit` → `npm run lint` → `DATABASE_URL=… npm run build` → `next start
-p 3100 -H 0.0.0.0` + curl matrix (`/ /about /careers /policy /blog /products /products/tecnoindicator
/nope /api/blog /api/health`). One commit, then push.

## 3. Risk register

| Risk | Mitigation |
|---|---|
| Canvas kills the page if WebGL lies | `SceneBoundary` + `dynamic(ssr:false)` + IntersectionObserver mount |
| Pointer move re-renders React 60×/s | drag state lives in a ref the scene reads in `useFrame` |
| Additive glow tints the light theme pink | palettes per theme + `NoToneMapping` + opacity budget (≤0.5 for lines) |
| Focus mode hides the other three problems | they dim to 45 %, stay clickable, and `Escape` restores |
| The focused node vanishes behind the hub badge | it swings *edge-on beside* the badge, not in front of it |
| Mobile gets a 690 px stage squeezed into 360 px | `max-width: 1023px` drops perspective, wires, canvas and controls; cards stack |
| Reduced motion loses the interaction | only the *automatic* motion is removed; drag/focus still work |

## 4. Out of scope

Changing the copy, adding a chapter, introducing `@react-three/postprocessing`, drei `<Html>` labels, or
touching `RoleMindMap.tsx` (the policy page's own radial map, with its own local `WIRES`).
