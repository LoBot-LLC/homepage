# Agent plan — pass 4 ("Type & Truth")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Methodology: the `awwwards` skill (type system → art direction → motion → QA bar) plus the repo's
own quality gates. Prior passes (renderer tiers with GPU off, applicants explorer, hero de-cluttering)
stay in force; nothing here may regress them.

## 0. Brief

| Question | Answer |
|---|---|
| Report | (a) the site still "looks AI slop" — specifically its **type**, (b) the TecnoIndicator chart shows the **min** series when **Max** is selected (and vice versa) |
| Audiences | Enterprise buyers; applicants reading /policy |
| Constraint carried over | Must keep running three.js, and must stay usable with hardware acceleration off |
| Non-goal | Re-skinning colour, layout or the 3D world — the previous two passes own that |

## 1. Findings before coding

- **Type root cause.** `--font-display` was `"Helvetica Now Display", "Inter Tight", …` and
  `--font-sans` was the system stack: *no font file was ever loaded*. Every heading was drawn in the
  visitor's OS Helvetica/Arial, which is why the pages read as an untouched template.
- **Chart root cause.** `ProductContent.tsx` hard-coded three SVG path strings. In SVG, `y` grows
  downwards, so the series labelled `max` (`M0 74 … 46`) was drawn **below** `min` (`M0 62 … 30`).
  The buttons were wired correctly; the geometry was inverted. The markers were also hard-coded to the
  average line (`cy={68 - i * 3.4}`) regardless of selection.

Research sources: 2026 font-pairing survey of 2,190 award-gallery sites (Inter dominant, Bricolage
Grotesque the display alternative, ABC Diatype the studio grotesque, Instrument Serif the most-paired
display serif), Google Fonts / foundry availability checks, and the Fontsource catalogue for
self-hosting. Awwwards typography category used as the live reference.

## 2. Tasks

### T1 — Self-hosted type system — *wave 1*

Files: `src/app/fonts.css` (new), `src/app/layout.tsx`, `src/app/globals.css`, `package.json`.

- Four OFL families via Fontsource, imported as CSS with `unicode-range` subsets:
  Bricolage Grotesque Variable (display), Geist Variable (text), Geist Mono Variable (labels),
  Instrument Serif 400 roman + italic (accent).
- Re-point the tokens: `--font-display`, `--font-sans`, `--font-mono`, `--font-serif`.
- **Acceptance:** the production CSS bundle contains all four `@font-face` families; `woff2` files are
  emitted under `_next/static/media`; no request leaves the origin; body text is Geist, headings
  Bricolage, labels Geist Mono.

### T2 — Typographic detail ("indent them properly") — *wave 1*

Files: `src/app/globals.css`, `src/components/fx/motion.tsx`, `src/components/ui.tsx`,
`src/components/pages/HomeContent.tsx`.

- Per-size tracking (`-0.045em` at `display-xl` → `-0.026em` at `display-md`), `font-optical-sizing:
  auto`, **hanging indent** (`text-indent: -0.03em`) so the first glyph sits flush with the column,
  `text-wrap: balance` / `pretty`, `hyphens: none`, `overflow-wrap: break-word`.
- `accentLast` on `SplitText` and `MaskedLine`: the final word of a headline is set in Instrument Serif
  italic (`PageHero` everywhere, home hero's "leaders"). The mask wrapper is padded so the italic
  overhang is not clipped by the word reveal.
- `font-variant-numeric: tabular-nums lining-nums` on `body` so prices, dates and stats align.
- **Acceptance:** server HTML for `/policy` ends its `h1` with `.serif-accent`; no clipped glyphs in the
  reveal (mask padding compensates); reduced-motion path unchanged.

### T3 — Chart geometry from data — *wave 2*

Files: `src/lib/forecast.ts` (new), `src/components/pages/ProductContent.tsx`,
`scripts/forecast.test.mjs` (new).

- Move the scenario numbers to `src/lib/forecast.ts`; derive points and paths with one shared y-domain
  where **higher value ⇒ smaller y**. Markers follow the selected series.
- **Acceptance:** at every horizon `y(max) < y(avg) < y(min)`; paths stay inside the viewBox; the
  button order and colours are unchanged; `npm test` fails if the geometry is inverted again.

### T4 — Documentation — *wave 3*

Files: `README.md`, `AGENT_PLAN.md`.

- README: type-system section (families, axes, why, the details list), forecast-chart section, tech
  stack row, file tree (`fonts.css`, `lib/forecast.ts`, `scripts/forecast.test.mjs`), test count 26.
- **Acceptance:** file count in the README matches `find` (119); every new directory listed.

## 3. Verification gate (must pass before commit)

```bash
npm test                      # 26 tests: renderer tiers, locale shape, chart geometry
npm run typecheck             # next typegen + tsc
npm run lint                  # eslint flat config
DATABASE_URL=… npm run build  # production build
DATABASE_URL=… npx next start -p 3100   # smoke: 10 URLs + HTML/CSS assertions
```

HTML/CSS assertions: four font families present in the emitted CSS, `woff2` files emitted, `.serif-accent`
in page headlines, seven policy role buttons, chart paths that never put max under min.

## 4. Wave / ownership map

| Wave | Tasks | Files | Depends on |
|---|---|---|---|
| 1 | T1, T2 | `app/fonts.css`, `app/layout.tsx`, `app/globals.css`, `fx/motion.tsx`, `ui.tsx`, `pages/HomeContent.tsx` | — |
| 2 | T3 | `lib/forecast.ts`, `pages/ProductContent.tsx`, `scripts/forecast.test.mjs` | — |
| 3 | T4 | `README.md`, `AGENT_PLAN.md` | T1–T3 |
| Gate | — | — | all |

Waves 1 and 2 are disjoint (`globals.css` belongs to wave 1 only; the chart touches no CSS), so they
can run concurrently. Two workers is enough; the CSS file must never be edited by both.

> Environment note: this sandbox exposes no subagent tool and no `skill` tool. The plan is executed
> directly, and the `awwwards` skill is applied as a written methodology (`SKILL.md` fetched from the
> skills repo) rather than as a tool invocation.
