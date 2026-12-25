# Plan — text vs. 3D legibility pass

Foundation plan for the subagents. Four workstreams, each independently verifiable,
run in order; **max two concurrently, four total**.

## Context

`layout.tsx` mounts a fixed `WorldCanvas` at `z-0` (CSS-3D `DomWorld` + optional
WebGL `Scene`), a `.vignette` at `z-1`, `.grain` at `z-60`, and `main` at `z-10`.
The content column is transparent, so the brightest parts of the world sit directly
behind headlines and paragraphs. `.glass` was only 0.62 alpha (dark) / 0.72
(light), `--ink-mute` measured **3.67:1** in the light theme (below WCAG 4.5:1),
and film grain was painted *over* the text.

## WS1 — Reading layer (foundation) · `src/components/world/`, `globals.css`

- `ReadingLayer.tsx`: three `aria-hidden`, `pointer-events: none` scrims
  (`__base` global wash, `__column` reading column, `__edge` seam frame) mounted inside `WorldCanvas` above the canvas, below `main`.
- Desktop composition: `.world-stage__webgl` translates the WebGL stage right and
  fades its left edge with a mask; `DomWorld` gets the same shift so both tiers
  compose identically. Mobile keeps the world centred and dims harder.
- Move `.grain` below content (`z-index: 2`), keep `.vignette` at 1.

**Done when:** the text column reads on a near-solid page surface, the world is
still clearly visible on the right / in section gaps, and no hard canvas seam is
visible at any breakpoint.

## WS2 — Typographic contrast · `globals.css`, `ui.tsx`, pages

- Tokens: light `--ink-mute` 3.67 → 4.80, dark `--ink-mute` 5.49 → 6.76; glass
  surfaces raised to 0.80 (dark) / 0.86 (light).
- `.reading-text` halo (page-coloured, underline-safe) applied to `PageHero`,
  `SectionHead`, the home hero copy; hard exclusion for `.text-gradient`, which
  gets a `drop-shadow` instead.
- `.reading-sheet` for long-form columns (`BlogArticle` body), feathered with a
  radial mask so the world still frames the article.
- `.coremap__hint`, `.coremap__hub` and the signal deck inherit the same
  separation where they sit on the world.

**Done when:** every non-panel paragraph has ≥ 4.5:1 against its worst-case
background and long-form routes read like a document, not a caption over a shader.

## WS3 — Verification · `scripts/readability.test.mjs`, `package.json`

- Real WCAG relative-luminance maths over the parsed tokens (both themes, page and
  page-2 backgrounds), alpha floors for `.glass`, layer-order assertions, grain
  below content, desktop-only world shift with mask, `aria-hidden` on scrims,
  reduced-motion preservation, `.text-gradient` exclusion.
- Wire into `npm test`; then `npm run typecheck`, `npm run lint`,
  `DATABASE_URL=… npm run build`, and a production smoke of all routes.

**Done when:** `npm test` is green with the new suite, typecheck/lint/build are
clean, and every route returns 200 (307 on `/products`).

## WS4 — Documentation · `README.md`

- New README chapter “Readability over the world” documenting the layer stack, the
  composition contract, the contrast table and the guards.
- Refresh the tech-stack table (readability layer row) and the project structure
  tree (new component, new test, this skill).
- Update the quality-check counts and the verified list.

**Done when:** the README matches the tree exactly and the numbers quoted in it are
the numbers the test runner prints.
