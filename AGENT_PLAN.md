# Agent plan — pass 6 ("Role emblems")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Base: `33449da` (pass 5 — optical alignment, long anthem bar, honest min/max buttons)
Methodology: the `awwwards` skill (type → art direction → motion → QA bar) applied as a written
checklist. Passes 2–5 (renderer tiers with GPU off, applicants explorer, hero de-cluttering, type
system, chart semantics, heading alignment) stay in force; nothing here may regress them.

## 0. Brief

| Question | Answer |
|---|---|
| Report | inside the **"You are applying for …"** card on `/policy`, add **a relatable, well-indented icon representing all the roles at LoBot** (screenshot: the centre node of the requirements map carries only text) |
| Audiences | applicants reading `/policy`; recruiters who forward the page |
| Constraint carried over | three.js keeps running with hardware acceleration off; teal/emerald hues; no huge background circle; no glued words; one serif accent word per headline |
| Non-goal | re-laying-out the mind map, adding sections, new colour |

## 1. Findings before coding

Research first (standing process), then code:

- **Icon triangle** — style, size and optical alignment must be calibrated together; a mismatched pair
  reads as unfinished even when nobody can name it (`marcusandrey.com`, *Icons: style, size and optical
  alignment*).
- **24 px grid, 20 px live area, 2 px padding, one stroke weight** — icons are drawn on a square box so
  a row of them shares a baseline; recolouring per file is how one row ends up with five greys, so the
  root element keeps `stroke="currentColor"` (`dev.to`, *The 24px icon grid, in numbers*).
- **Same-size container, not a baseline** — "in a slide or a card, give every icon a same-size
  container and centre it there; do not align icons to the baseline of a text bullet"
  (`dev.to`, *SVG line icons in React*).
- **Optical ≠ geometric** — a glyph inside a square reads low, so raise it ~1 px; centred text with
  trailing `letter-spacing` reads shifted left, so cancel it (`marcusandrey.com` §5).
- **Current repo state** — `src/components/Glyphs.tsx` already holds a 43-glyph 24 px stroke set
  (`strokeWidth 1.6`, `currentColor`), and `RoleMindMap.tsx` renders the centre node as three plain
  `<span>`s: label, role, department. Nothing in the card identified *which* kind of role it was.

Decision: the emblem is **per role**, not one shared pictogram, because "represents all the roles"
means the card must be right for every role a visitor can pick. Seven roles → seven distinct glyphs,
all from the existing set except three new draws, with a department fallback so the card can never be
empty. The same emblem is repeated on that role's button in the picker, so button and card agree.

## 2. Tasks

### T1 — Draw the missing emblems — *wave 1*

Files: `src/components/Glyphs.tsx`.

- Add `pipeline` (two nodes joined by a deploy arrow), `pen` (pencil, nib down) and `link` (two-part
  chain) to the existing `PATHS` map. Same 24 × 24 viewBox, ~20 px live area, one 1.6 px stroke,
  round caps/joins, `fill="none"`.
- Rasterise every candidate at shipping size before committing to it: the first proof sheet rejected
  `palette` (its dots vanish at 20 px) and `handshake` (reads as a squiggle), which is why the final
  set is `code / pipeline / users / link / search / pen / layers`.
- **Acceptance:** all seven emblems legible at 20 px in a proof sheet; no glyph exceeds the live area;
  `Glyph` still falls back to `spark` for an unknown name.

### T2 — Name the emblem per role — *wave 1*

Files: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`, `scripts/i18n-policy.test.mjs`.

- `roles[]` gains `icon: "<glyph>"` after `title`; the mapping is identical in every locale (a locale
  may translate the text, never the emblem). `Dict = typeof en` makes TypeScript enforce it.
- Test: seven roles, seven **distinct** glyphs, every glyph present in `Glyphs.tsx`, identical across
  locales.
- **Acceptance:** `npm test` fails if a role loses its icon, reuses another's, or names a glyph that
  is not drawn.

### T3 — Render the emblem tile in the centre card — *wave 2*

Files: `src/components/policy/RoleMindMap.tsx`, `src/components/policy/ApplicantsExplorer.tsx`,
`src/app/globals.css`.

- `RoleMindMap` takes `icon?: string`, resolves it through `roleGlyph({ dept, icon })`
  (`role.icon → DEPT_GLYPH[dept] → "users"`) and renders a 40 px tile above the label:
  `data-testid="policy-role-icon"`, `data-glyph`, `aria-hidden="true"`, `<Glyph className="h-5 w-5" />`.
- The picker buttons show the same emblem at 14 px next to the department, so the selection and the
  card read as one object.
- GSAP: the tile gets its own short `autoAlpha`/`scale` pop (`back.out(2)`, 0.34 s) inside the existing
  per-role timeline, so switching roles re-plays card and emblem together and reduced motion still
  skips all of it.
- **Acceptance:** SSR `/policy` contains `data-glyph="code"` in the centre card and seven distinct
  `data-glyph` values across the picker; no layout shift when the role changes (tile is fixed-size).

### T4 — Optical alignment of the tile — *wave 2*

Files: `src/app/globals.css`.

- `.mind-map__center-icon`: `2.5rem` square, `place-items: center`, `padding-bottom: 1px` (optical
  lift), `margin: 0 auto 0.5rem` (same optical axis as the centred text), teal hairline, radial tint,
  soft shadow, `html.dark` variant.
- `.mind-map__center-label` / `-dept`: `margin-inline-end: -0.2em / -0.16em` to cancel trailing
  letter-spacing, which otherwise drags centred monospace text left.
- `.mind-map__center-icon svg`: fixed `1.25rem`, `flex: none` — one size for every emblem.
- **Acceptance:** `scripts/ui-regressions.test.mjs` asserts the tile box, the optical lift, the
  letter-spacing compensation and the fixed glyph size.

### T5 — Documentation + gate — *wave 3*

Files: `README.md`, `AGENT_PLAN.md`.

- README: new *Role emblems* subsection with the role → emblem table and the icon rules; file tree
  (`Glyphs.tsx` 43 glyphs, `RoleMindMap.tsx` emblem tile); locale contract (`roles[].icon`); test
  count 40; design-system iconography row.
- **Acceptance:** README matches the tree and the test run; every claim re-verified against a fresh
  `npm test`, `typecheck`, `lint`, `build` and a production smoke.

## 3. Verification gate (must pass before commit)

```bash
npm test                       # 40 tests: renderer tiers, locale shape, role emblems, chart, UI regressions
npm run typecheck              # next typegen + tsc --noEmit
npm run lint                   # eslint flat config
DATABASE_URL=… npm run build   # production build
DATABASE_URL=… npx next start -p 3100 -H 0.0.0.0   # smoke: 10 URLs + HTML assertions
```

HTML assertions: `/policy` returns `200`, one `data-testid="policy-role-icon"` inside
`.mind-map__center`, seven distinct `data-glyph` values, one `mailto:` CTA, seven `policy-role`
buttons; every other route unchanged (`/products` 307, unknown 404, `/api/health` 500 only without
Postgres).

Nothing is committed until all of the above is green; the branch is pushed to the remote afterwards.

## 4. Wave / ownership map

| Wave | Tasks | Files | Depends on |
|---|---|---|---|
| 1 | T1, T2 | `Glyphs.tsx`, `i18n/*`, `scripts/i18n-policy.test.mjs` | — |
| 2 | T3, T4 | `policy/RoleMindMap.tsx`, `policy/ApplicantsExplorer.tsx`, `app/globals.css` | T1, T2 |
| 3 | T5 | `README.md`, `AGENT_PLAN.md` | T1–T4 |
| Gate | — | — | all |

Wave 1 splits cleanly: the glyph sheet and the locale keys are different files, so two workers can run
them concurrently; wave 2 is single-owner (`globals.css` must never be edited by two workers). At most
**2 workers** in parallel and **4** in total for the pass.

> Environment note: this sandbox exposes no subagent tool and no `skill` tool. The plan is executed
> directly, and the `awwwards` skill is applied as a written methodology (`SKILL.md` fetched from the
> skills repository) rather than as a tool invocation. Icon proofs were rasterised locally
> (`svglib` + `reportlab`) because the sandbox has no browser.
