# Agent plan — pass 3 ("Quiet Orbit")

This is the working plan for the current change set. It is written so that it can be handed to
parallel workers unchanged: every task names its files, its acceptance test and its
dependencies. Tasks inside one wave touch disjoint files.

Branch: `arena/ca74c928-lobot-homepage`
Methodology: the `awwwards` skill (concept → art direction → motion choreography → QA bar)
plus the repo's own `README.md` quality gates.

## 0. Brief

| Question | Answer |
|---|---|
| Subject | LoBot LLC — AI-native logistics / forecasting company |
| Audience | Enterprise decision makers, and applicants reading the policy page |
| Job of the site | Convince, then convert: products → blog → careers |
| Stack | Existing Next.js 16 App Router + React 19 + Tailwind 4 + three.js/r3f + GSAP + Lenis |
| Hard constraint | The site must load and stay 3D **with hardware acceleration disabled** |
| Reported defects | (a) a giant circle clutters the hero, (b) split headings render words glued together, (c) "For new applicants" is an undifferentiated wall of text |

## 1. Defects (must fix, highest priority)

### T1 — Remove the giant background circle — *wave 1*

Files: `src/components/world/zones/Origin.tsx`, `src/app/globals.css`.

- The WebGL Origin chapter draws an additive glow quad at ~7.4 world units plus a core sphere at
  scale 1.4: at hero camera distance that is a hard-edged disc behind the headline. Delete the
  glow quad, drop the core to ~0.85 scale, keep rings + satellites so the zone still reads 3D.
- The CSS fallback (`DomWorld`) renders `.dom-rig__halo` (inset −42 %, blurred disc) and
  `.dom-ring--c` (inset −28 %). Remove the halo, remove the outer ring, shrink the rig from
  46vmin/420px to 34vmin/320px, and turn the filled core into a translucent orb.

**Acceptance:** no element in either renderer paints an opaque disc wider than the rig; the hero
headline keeps ≥ 4.5:1 contrast against the backdrop; `npm run build` still clean.

### T2 — Un-glue split words — *wave 1*

File: `src/components/fx/motion.tsx` (`SplitText`).

Root cause: each word is wrapped in `.mask-inline { display:inline-block }` and JSX emits them
back-to-back, so there is no whitespace text node between the boxes. "A clear policy for every
employee at LoBot" renders as `AclearpolicyforeveryemployeeatLoBot`.

**Fix:** emit a real space text node between word boxes, keep `aria-label` on the heading and
`aria-hidden` on the generated pieces (already correct). Add `hyphens: none; text-wrap: balance`
to the display classes so long single words never break mid-word.

**Acceptance:** rendered HTML for `/policy` contains `</span> <span` between word masks; a
headline of N words contains exactly N−1 spaces; reduced motion path unchanged.

## 2. Feature — "For new applicants" explorer — *wave 2*

### T3 — Data model (i18n, three locales)

File: `src/i18n/{en,es,vi}.ts` → `policy.applicants`.

Replace the two prose blobs (`firstRound.items[1]` is a 900-character paragraph that hides five
different requirements) with a structure that separates every requirement:

```
applicants: {
  title, subtitle, pickLabel, pickHint, mapTitle, mapHint, timelineTitle,
  centerLabel, cvLabel, coreLabel, roleLabel, processLabel,
  cv:    string[]   // 4 CV essentials, one requirement each
  core:  string[]   // 3 rules for every applicant
  steps: { label, title, desc }[]  // 4 timeline stages
  roles: { dept, title, items: string[] }[]  // 7 roles, 3–5 discrete items each
}
```

The role items are transcriptions of the old paragraph, split one requirement per item
(repository URL, end-product deployment > 50 %, per-platform formats, docs for other categories,
API/MCP exemption, HR/ER 2 organisations + images, market research 2 regions + data repo,
content 2 projects + URLs, design 1 project).

**Acceptance:** `Dict` type still derives from `en.ts`; `npm run typecheck` clean; no string is
longer than one requirement.

### T4 — Explorer component

Files: `src/components/policy/ApplicantsExplorer.tsx` (new), `src/components/policy/RoleMindMap.tsx`
(new), `src/components/pages/PolicyContent.tsx`, `src/app/globals.css`.

- Role cards: all seven roles, grouped by department, each a `<button aria-pressed>`; first role
  selected by default so the panel is never empty.
- On select: a **mind map** (radial, SVG bezier wires drawn with `strokeDasharray`, centre node =
  the role, four branches = CV essentials / every applicant / this role / what happens next) and a
  **timeline** of the four stages.
- Every requirement is its own leaf node — no paragraphs inside the map.
- Responsive: radial map on `lg+`, a stacked rail below it; wires hidden on small screens.
- Motion: branches fade/scale in on selection (GSAP, `useGSAP` scoped to the map), timeline steps
  stagger, both revert on unmount. Reduced motion shows the final state without tweens.
- Keyboard: cards are real buttons, `aria-pressed` reflects selection, the panel has
  `aria-live="polite"` and an accessible name.

**Acceptance:** `/policy` renders 7 buttons with `data-testid="policy-role"`; clicking each swaps
the map heading and the number of leaf nodes; no layout shift on selection; an axe-style check of
names/roles passes by inspection.

## 3. Craft pass — *wave 3*

### T5 — Typography and motion polish

Files: `src/components/fx/motion.tsx`, `src/app/globals.css`.

- Entrance durations 1.05 s → 0.78 s, stagger 0.045 → 0.032 (skill guidance: entrances under
  ~0.8 s, transform/opacity only).
- Display classes: `text-wrap: balance`, `hyphens: none`, `overflow-wrap: break-word`.
- Keep every animated property to `transform` / `opacity` / shader uniforms.

### T6 — Documentation

Files: `README.md`, `AGENT_PLAN.md`, `AGENT_PROMPT.md`.

- README: renderer tiers (already documented) + the new applicants explorer, updated file tree,
  updated test/verification log.
- Record the plan and the a11y/perf budget here.

## 4. Verification gate (must pass before commit)

```bash
npm test                     # 17 renderer tests
npm run typecheck            # next typegen + tsc
npm run lint                 # eslint flat config
DATABASE_URL=… npm run build # production build
DATABASE_URL=… npx next start -p 3100   # smoke: 10 URLs + HTML assertions
```

HTML assertions on `/policy`: the seven role buttons are server-rendered; the mind map is present
in the DOM with `aria-label`; word spacing fix visible in `SplitText` output.

## 5. Wave / ownership map

| Wave | Tasks | Files | Depends on |
|---|---|---|---|
| 1 | T1, T2 | `world/zones/Origin.tsx`, `globals.css` (dom-rig block), `fx/motion.tsx` | — |
| 2 | T3, T4 | `i18n/*`, `components/policy/*`, `pages/PolicyContent.tsx`, `globals.css` (mind-map block) | T2 |
| 3 | T5, T6 | `fx/motion.tsx`, `globals.css`, `README.md` | T1, T4 |
| Gate | — | — | all |

Subagent rules if this plan is executed with workers: at most two concurrent, four total, wave 1
and wave 2 can run in parallel because their file sets are disjoint **except** `globals.css`, so
the CSS additions must be serialised (wave 1 owns the world block, wave 2 owns the mind-map block).

> Environment note: this sandbox exposes no subagent or `skill` tool. The plan above is executed
> directly, and the `awwwards` skill is applied as a written methodology (`SKILL.md` fetched from
> the skills repo) rather than as a tool invocation.
