# Live mission console — direct-manipulation rewrite

Date: 2026-12-31  
Branch: `arena/73dcdd5f-lobot-homepage`  
Status: **historical mission-console checkpoint**. The home console was subsequently replaced by the persistent universe explorer; see [`2026-12-31-interactive-universe.md`](./2026-12-31-interactive-universe.md) for the current implementation and verification record. **No local commit or push has been made for the current follow-up.**

## Mission

Turn the existing decorative deep-space homepage into a company-relevant interactive mission console without taking over native scrolling or sacrificing the no-WebGL experience. Preserve the persistent Three.js world, GSAP chapter choreography, all six original home anchors, the forecast terminal, and both implementations of the core-problem mind map.

The new console has five stable objects: `origin` (decision core), `oil`, `power`, `water`, and `ai`. Selection, rotation, orbit, scan, reset, and simulated telemetry are shared by the WebGL and CSS-3D implementations. The readout is explicitly labelled as a simulation, not a live market quote.

## Research and skill applied

- Fetched `threejs-interaction` from skills.sh and cross-checked commit `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`.
- Applied actual-rectangle NDC conversion, stable IDs, explicit pick targets, pointer capture, click/drag thresholds, cancellation recovery, orbit suspension, throttled hover picking, keyboard/HTML equivalents, and listener disposal.
- Retained the previously fetched scroll-world and GSAP ScrollTrigger guidance: native scroll owns the journey; this bounded console owns only local pointer gestures.
- Full record: `.github/skills/SKILL.md`.

## Four-workstream subagent to-do list

**Delegation status:** 0 subagents have been launched. This session exposes no subagent-launch tool or agent CLI, so the four-agent requirement cannot be truthfully marked complete. The main session performed the work. A future launcher may use this table as the handoff manifest, with at most two workstreams active concurrently and no more than four total launches.

| # | Workstream | Depends on | Deliverable and acceptance gate | Current status |
|---|---|---|---|---|
| 01 | Research and shared interaction model | Repository audit and fetched skill | `src/lib/mission.ts` defines stable IDs, layout, NDC conversion, drag threshold, bounded rotation/orbit math, and deterministic simulated readings. Pure tests pass. | Complete in the main session. |
| 02 | WebGL scene and direct manipulation | 01 | `MissionScene.tsx` raycasts named roots and explicit hit targets; native pointer capture, click/drag distinction, cancellation recovery, frame-throttled hover, scan pulses, and listener cleanup are present. Actual Chromium picking and dragging must pass. | Complete in the main session; live picking, drag rotation, orbit, keyboard, scan, and reset passed. |
| 03 | Semantic console, CSS fallback, and locales | 01; may run with 02 | `MissionConsole.tsx` and `MissionCssStage.tsx` provide real buttons, descriptions, scan/reset/fine-rotation controls, keyboard operation, CSS-3D object manipulation, and English/Spanish/Vietnamese copy. Original anchors and mind maps remain intact. | Complete in the main session; static, acceleration-disabled, reduced-motion, mobile-touch, and mind-map QA passed. |
| 04 | Verification, documentation, and skill handoff | 02 and 03 | Run the complete repository test/typecheck/lint/build suite, complete WebGL/static/reduced-motion/mobile Chromium QA, regenerate README with the latest stack and full file manifest, and record the skill. Leave changes uncommitted. | 124 tests, typecheck, lint, build, browser matrix, README 142-file manifest, and skill lock record are complete; final post-documentation rerun is pending. |

### Future delegation protocol

1. Launch workstream 01 and 02 together only if a launcher becomes available; otherwise keep the main-session artifacts as the source of truth.
2. Do not launch more than two simultaneous agents or more than four total agents.
3. Require each agent to report files changed, tests run, and any unverified browser behavior.
4. Force-shut any process that exceeds the active-agent limit; never represent a main-session edit as delegated work.

## Implementation file map

- `src/lib/mission.ts` — shared IDs, geometry layout, gesture math, and telemetry.
- `src/components/mission/MissionScene.tsx` — bounded Three.js canvas, explicit raycast controller, objects, links, stars, and GSAP scan pulses.
- `src/components/mission/MissionCssStage.tsx` — interactive CSS-3D/no-WebGL stage with the same stable IDs and controls.
- `src/components/mission/MissionConsole.tsx` — semantic HUD, selection/readout panel, scan/reset/rotate controls, keyboard shortcuts, and mode-aware mounting.
- `src/components/pages/HomeContent.tsx` — adds `#mission-console` and a signal-strip link while preserving all original chapter anchors.
- `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts` — complete mission copy and localized units.
- `src/app/globals.css` — responsive console, CSS-3D object silhouettes, HUD, and reduced-motion/contrast rules.
- `scripts/mission.test.mjs`, `package.json` — new pure/contract regression suite in the repository test command.
- `eslint.config.mjs` — extends the existing imperative Three.js compiler exception to the mission scene.
- `.github/skills/SKILL.md` — fetched interaction skill record and implementation notes.
- `README.md` — must be regenerated after the final file set is known.

## Verification gates

- [x] Pure mission tests: 7/7 passed; complete repository suite: **124/124 passed**.
- [x] Production build: compiled and generated all eight static pages.
- [x] Strict TypeScript and full ESLint passed.
- [x] Chromium live WebGL: raycast oil selection, drag rotation and release, background orbit, keyboard rotation, `S` scan, `R` reset, HTML selection, and all seven home anchors passed without application errors.
- [x] Static `?world=static`: five CSS objects, CSS dragging, object-key rotation, scan/reset, and no mission canvas passed.
- [x] Acceleration disabled: Chromium resolved to `dom`, retained five interactive CSS objects and selection, and reported no page errors.
- [x] Reduced motion and mobile: CSS animation was suppressed, controls remained functional, touch selection/rotation passed, and 390px had `scrollWidth === innerWidth`.
- [x] Existing mind map: WebGL and static modes both rendered four semantic cards and passed focus/reset.
- [x] README updated with the latest stack, QA record, and generated **142-file** manifest; `threejs-interaction` is recorded in `.github/skills/SKILL.md` and `skills-lock.json`.
- [ ] Final post-documentation `npm test && npm run typecheck && npm run lint && npm run build && git diff --check`; no commit or push.
