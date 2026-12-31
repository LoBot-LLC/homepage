# Interactive universe — 2026-12-31

Status: implementation, browser verification, documentation, and final post-documentation verification complete. **No local commit or push has been made for this follow-up.**

## Mission

Remove the home section titled **“Inspect the signals behind every decision”** and replace the home presentation with a persistent, explorable universe. Live 3D objects and semantic foreground content must both be genuinely interactive, while native/reversible scrolling, all six existing chapter anchors, and both `CoreProblemMap` / `CoreProblemScene` implementations remain intact.

The home now mounts `WorldExplorer` at `#universe-explorer`; the old mission console remains in `src/components/mission/` as a reusable, preserved implementation but is not home-mounted.

## Research and skills applied

- Fetched and reviewed award-gallery references for spatial storytelling, reversible scroll, live WebGL, and unusual navigation.
- `build-threejs-scroll-worlds` — one persistent world, normalized reversible scroll, semantic DOM above the canvas, named raycast targets, HTML equivalents, touch targets, reduced-motion support, and chapter QA.
- `threejs-interaction` — actual-canvas-rectangle NDC conversion, stable IDs, drag thresholds, pointer capture/cancellation, orbit suspension, throttled hover work, and cleanup.
- `build-game-camera-controls` — bounded damped camera targets, separate gesture zones, reset framing, and reduced-motion behavior.
- Full records and known pins are in `.github/skills/SKILL.md` and `skills-lock.json`.

## Four-workstream subagent to-do list

**Delegation status: 0 agents launched.** This session exposes no subagent-launch tool or agent CLI, so the requested four-agent delegation is not satisfied and is not claimed. The main session performed the implementation. If a launcher becomes available, use the table as a handoff manifest with **no more than two concurrent agents and no more than four total launches**; force-shut any excess active agents.

| # | Workstream | Depends on | Deliverable and acceptance gate | Current status |
|---|---|---|---|---|
| 01 | Research and shared universe model | Repository audit and fetched skills | `src/lib/universe.ts` defines six stable IDs/chapter mappings, shared selection/rotation/orbit/drag/scan/reset state, and reusable gesture math. | Complete in the main session; pure tests pass. |
| 02 | Persistent WebGL scene and camera interaction | 01 | `Scene.tsx`, `WorldInteraction.tsx`, and `CameraRig.tsx` provide named raycast targets, native capture, click/drag distinction, cancellation recovery, scan/rotation, empty-space orbit, and manipulation suspension. | Complete in the main session; development and production Chromium picking/drag/orbit passed. |
| 03 | Semantic UI, CSS fallback, and locales | 01; may run with 02 | `WorldExplorer.tsx` and `DomWorld.tsx` provide real chapter/object buttons, HTML rotation/scan/reset controls, localized copy, keyboard equivalents, and pointer-captured CSS-3D dragging/orbit. | Complete in the main session; static, reduced-motion, mobile, and keyboard QA passed. |
| 04 | Verification, documentation, and skill handoff | 02 and 03 | Run the complete test/typecheck/lint/build suite, refresh README and the full manifest, record skills, and leave changes uncommitted. | Complete in the main session; final 131-test, typecheck, lint, build, and diff checks passed. |

### Future delegation protocol

1. Launch workstreams only through an available launcher; never describe main-session edits as delegated work.
2. Keep at most two active agents and four total launches; force-shut any process exceeding those limits.
3. Require each agent to report changed files, tests run, and unverified browser behavior.
4. Re-run the complete repository gates after any delegated changes.

## Implementation file map

- `src/lib/universe.ts` — shared universe IDs, state store, rotation/orbit/drag/scan/reset helpers.
- `src/components/world/WorldExplorer.tsx` — semantic chapter navigation and foreground controls.
- `src/components/world/WorldInteraction.tsx` — native raycast picking, pointer capture, drag/orbit, keyboard handling, and selection rings.
- `src/components/world/DomWorld.tsx` — interactive CSS-3D fallback with the same stable IDs and gesture model.
- `src/components/world/Scene.tsx`, `CameraRig.tsx`, `WorldCanvas.tsx` — scene composition, camera manipulation, and home-only input layer.
- `src/components/pages/HomeContent.tsx`, `src/app/layout.tsx` — universe mount and foreground/main layer.
- `src/i18n/en.ts`, `es.ts`, `vi.ts` — localized universe copy and controls.
- `src/app/globals.css` — universe layout, pointer-event rules, CSS-3D interaction, responsive, and reduced-motion styles.
- `scripts/universe.test.mjs`, `scripts/mission.test.mjs`, `package.json` — new and updated regression coverage.
- `README.md`, `.github/skills/SKILL.md`, `skills-lock.json` — current documentation and reusable skill record.

## Verification gates

- [x] Complete repository suite: **131/131 passed**.
- [x] Strict TypeScript and full ESLint passed.
- [x] Optimized production build passed; static-page generation completed.
- [x] Development Chromium: live mount, wheel scrolling, raycast drag, empty-space orbit, all six chapter controls, keyboard navigation, scan/reset, static fallback, reduced motion, and 390px mobile checks passed.
- [x] Production Chromium: live mount, raycast drag, orbit, chapter navigation, and static fallback passed against the fresh build.
- [x] Production routes: expected `200`, `307`, and `404` responses verified; `/api/health` remains `500` without PostgreSQL/`DATABASE_URL`.
- [x] README updated with the current stack and generated file manifest; skills recorded.
- [x] Final post-documentation `npm test && npm run typecheck && npm run lint && npm run build && git diff --check` passed; no commit or push.

## Remaining handoff items

- Physical-device/browser review is still recommended; responsive QA used Chromium viewports and emulated touch/reduced-motion settings.
- The four-agent delegation requirement remains blocked by the absence of a launcher/tool. Do not mark it complete without an actual launch record.
