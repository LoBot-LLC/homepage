# Agent plan — pass 5 ("Alignment, Air & Truth")

Working plan for the current change set. Every task names its files, its acceptance test and its
dependencies, so the waves can be handed to parallel workers unchanged.

Branch: `arena/ca74c928-lobot-homepage`
Base: `4eba95e` (pass 4 — type system + forecast geometry)
Methodology: the `awwwards` skill (type → art direction → motion → QA bar) applied as a written
checklist, plus the repo's own gates. Passes 2–4 (renderer tiers with GPU off, applicants explorer,
hero de-cluttering, type system, chart geometry) stay in force; nothing here may regress them.

## 0. Brief

| Question | Answer |
|---|---|
| Report | (a) *"LoBot's open-source community"* is **not properly indented**, (b) the anthem **music bar is too short**, (c) clicking **Min** still shows the **Max** chart |
| Audiences | Enterprise buyers; applicants reading /policy; partners on /about |
| Constraint carried over | three.js keeps running with hardware acceleration off; teal/emerald hues; no huge background circle; no glued words |
| Non-goal | New sections, new colour, new world geometry — this pass only repairs what was reported |

## 1. Findings before coding

Research first (per standing process): the 2026 award-site typography surveys (2,190 sites) and the CSS
text-decoration references were re-read before touching type; the vertical-alignment/optical-margin
material is what produced the `hanging-punctuation` decision below.

- **Heading root cause (a).** Two separate mechanisms, both now removed:
  1. `.display-*` carried `text-indent: -0.03em` as a "hanging indent". `text-indent` applies to the
     **first line only**, so line one was pushed ~1.5 px left of the column while line two was not —
     a heading with two lines looked individually indented.
  2. `SplitText` wrapped each word in an `overflow: hidden` mask with padding/margin compensation. The
     boxes distorted line rhythm and let the hyphenated compound break as *"Open-/source"*.
  Fix: `hanging-punctuation: first last` (the actual optical-margin feature) + plain
  `[data-word]` inline-block spans separated by real spaces, animated on `transform`/`opacity` only, and
  a U+2011 non-breaking hyphen in `about.community.title` for all three locales.
- **Player root cause (b).** `AudioPlayer` had `mx-auto max-w-2xl` and sat in the right-hand column of a
  `lg:grid-cols-[0.9fr_1.1fr]` grid, so the seek track was ~40 % of the card. The caller's `!max-w-none`
  override could not help: the grid column was the real cap. Fix: no width cap in the component, its own
  full-width row in `AboutContent`, and a shared `.seek` class (8 px track, 18 px thumb).
- **Chart root cause (c).** The pass-4 geometry is correct — SSR shows `y(max) 9.0 < y(avg) 31.6 <
  y(min) 49.9`, i.e. max drawn highest. What remained was **semantic**: the buttons were ordered
  `Avg / Min / Max` while the lines stack `Max / Avg / Min`, no line was labelled with its value, and
  the inactive lines were still 30 % opaque. A reader maps the middle button to the middle line, so
  "Min" visibly appeared to select "Max". Fix: buttons stacked like the chart (`SCENARIO_ORDER`), every
  line named with its ten-year value at its right end, inactive lines down to 18 %, legend strings
  moved into `product.chart` (en/es/vi) with the reading rule printed under the buttons.

## 2. Tasks

### T1 — Headings: optical alignment without indents — *wave 1*

Files: `src/app/globals.css`, `src/components/fx/motion.tsx`, `src/i18n/{en,es,vi}.ts`.

- Drop every `text-indent` from the display classes in favour of `hanging-punctuation: first last`,
  `text-align: left`, `padding-inline-start: 0`.
- Replace `.mask-inline*` with `.split-word` (inline-block, no clip, baseline-aligned).
- Rewrite `SplitText`: `[data-word]` spans + literal space nodes, `gsap.fromTo(autoAlpha/y)`,
  `stagger 0.028`, `scrollTrigger once`, `accentLast` → `.serif-accent`.
- `open‑source` with U+2011 in all locales.
- **Acceptance:** zero `text-indent` declarations in the repo; SSR `/about` shows
  `</span> <span` between words and no `mask-inline`; `scripts/ui-regressions.test.mjs` green.

### T2 — Anthem player: a long bar — *wave 2*

Files: `src/components/ui/AudioPlayer.tsx`, `src/components/pages/AboutContent.tsx`,
`src/app/globals.css`.

- Remove `max-w-2xl` from the component; `AboutContent` renders the player on its own row
  (`className="relative mt-8"`) instead of inside the two-column grid.
- Range input → `className="seek mt-2.5"`; `.seek` styles the track (8 px), the WebKit/Moz thumb
  (18 px, teal ring, grab cursor) and the focus ring.
- Keep elapsed / duration / remaining time and the failure alert; add the track title on the bar.
- **Acceptance:** SSR root classes contain `w-full` and no `max-w`; the seek input is `class="seek
  mt-2.5"`; no horizontal overflow at 320 px.

### T3 — Min / Avg / Max: the button names the series it shows — *wave 3*

Files: `src/components/pages/ProductContent.tsx`, `src/i18n/{en,es,vi}.ts`,
`scripts/ui-regressions.test.mjs`.

- Button list keyed by slug and ordered `max, avg, min` (matching `SCENARIO_ORDER`, never indexed).
- Name every line at its right end with its ten-year value (`Max 86.1`, `Avg 75.9`, `Min 68.6`);
  inactive lines at 18 % opacity; markers follow `active`.
- `product.chart = { avg, min, max, hint }` in three locales; hint printed under the buttons.
- **Acceptance:** SSR order `Max/Avg/Min`, `<text>` tags carry the values, `npm test` guards the
  ordering, slug keys and translated legend.

### T4 — Documentation + gate — *wave 4*

Files: `README.md`, `AGENT_PLAN.md`.

- README: type-system bullets corrected (no `text-indent`), forecast-chart section extended with the
  semantic fix, new *anthem player* subsection, file tree (`scripts/ui-regressions.test.mjs`, updated
  player comment), test count 35, design-system rows (`.split-word`, `.seek`).
- **Acceptance:** README matches `find` output; every claim in the Quality Checks block re-verified.

## 3. Verification gate (must pass before commit)

```bash
npm test                       # 35 tests: renderer tiers, locale shape, chart geometry, UI regressions
npm run typecheck              # next typegen + tsc --noEmit
npm run lint                   # eslint flat config
DATABASE_URL=… npm run build   # production build
DATABASE_URL=… npx next start -p 3100 -H 0.0.0.0   # smoke: 10 URLs + HTML assertions
```

HTML assertions: `/about` returns `200` with `class="seek mt-2.5"` and `data-word` spans;
`/products/tecnoindicator` returns `200` with `<text>…Max 86.1`, `Avg 75.9`, `Min 68.6` and buttons in
`Max, Avg, Min` order; every locale still renders the community heading.

Nothing is committed until all of the above is green; the branch is pushed to the remote afterwards.

## 4. Wave / ownership map

| Wave | Tasks | Files | Depends on |
|---|---|---|---|
| 1 | T1 | `app/globals.css`, `fx/motion.tsx`, `i18n/*` | — |
| 2 | T2 | `ui/AudioPlayer.tsx`, `pages/AboutContent.tsx` | T1 (`.seek` lives in `globals.css`) |
| 3 | T3 | `pages/ProductContent.tsx`, `i18n/*`, `scripts/ui-regressions.test.mjs` | — |
| 4 | T4 | `README.md`, `AGENT_PLAN.md` | T1–T3 |
| Gate | — | — | all |

Waves 1 and 3 touch different files and can run concurrently; `globals.css` and the locale files are
single-owner, so at most **2 workers** run in parallel and at most **4** in total for the pass.

> Environment note: this sandbox exposes no subagent tool and no `skill` tool. The plan is executed
> directly, and the `awwwards` skill is applied as a written methodology (`SKILL.md` fetched from the
> skills repository) rather than as a tool invocation.
