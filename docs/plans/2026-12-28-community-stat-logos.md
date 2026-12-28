# Plan — logos for every part of "LoBot's open-source community"

Date: 2026-12-28 · Branch: `arena/af32ce88-lobot-homepage`
Section: About page (`/about`), chapter 06 — "LoBot's open‑source community"
(`src/components/pages/AboutContent.tsx`, data `src/lib/github.ts`,
copy `about.community` in `src/i18n/{en,es,vi}.ts`).

## Problem

The six live stat cards (developers, human contributors, AI Agents & Bots,
contributions, pull requests, forks) render only a bare number + label.
Every other card grid on the page (Mission, Culture, Values emblems) leads
with a recognizable glyph tile; the community stats are the only cards
without one. A visitor has to read every label to tell the stats apart.

## Research done before any code (websearch + webfetch)

- **GitHub Primer Octicons** (github.com/primer/octicons, fetched):
  GitHub's own canonical names for this domain — `git-pull-request`,
  `repo-forked` / fork, `git-commit`, `people`, `person`. Confirms the
  six concepts already have settled, user-learned marks.
- **Lucide** `git-pull-request`, `git-fork`, `git-commit-horizontal`
  (lucide.dev, fetched): stroke geometry on the 24px grid —
  PR = two ring nodes + branching curve; fork = two top nodes joining
  into one bottom node; commit = ring on a horizontal line.
  Redrawn here as single-path strokes in this repo's own glyph style
  (no new dependency; MIT/ISC icon geometry, hand-adapted).
- **Skill `icon-design`** (https://www.skills.sh/arnavpuri/designskills/icon-design,
  fetched + full text via LobeHub mirror): one style per set, 24px
  `viewBox`, `stroke="currentColor"`, consistent stroke width, round
  caps/joins, optical corrections, and — key for stat cards —
  *decorative icons next to a text label get `aria-hidden="true"`; never
  rely on the icon alone; the visible label carries the meaning*.
- **Skill `frontend-design`** (anthropics/skills, already locked in
  `skills-lock.json` + `.github/skills/SKILL.md`, re-fetched from
  skills.sh): deliberate choices grounded in the subject, restraint —
  spend boldness in one place, keep the surrounding system quiet, reuse
  the established tile/button vocabulary instead of inventing new chrome.

## Icon mapping (one respective logo per part)

| # | Stat (`CommunityStats`) | Label (en) | Logo | Source |
|---|-------------------------|------------|------|--------|
| 1 | `developers` | Developers (est.) | `code` — `</>` brackets | existing `Glyphs.tsx` |
| 2 | `humans` | Human contributors | `users` — two people | existing `Glyphs.tsx` |
| 3 | `agents` | AI Agents & Bots | `bot` — robot head | existing `Glyphs.tsx` |
| 4 | `contributions` | Contributions | `gitCommit` — ring on a line | new, Lucide `git-commit-horizontal` geometry |
| 5 | `pulls` | Pull requests | `gitPullRequest` — two nodes + branch curve | new, Lucide/Octicon `git-pull-request` geometry |
| 6 | `forks` | Forks | `gitFork` — two top nodes → one bottom node | new, Lucide `git-fork` geometry |

The two highlight cards below the grid already carry logos and keep them:
Most Active Developer = GitHub mark tile (`GithubIcon` in `Icons.tsx`),
Most Active Project = `/images/badge/lobotmostactiveproject.png` badge.

## To-do list (foundation for subagents — executed sequentially, ≤2 at a time)

- [x] **T1 Research** — websearch + webfetch: Octicons, Lucide git icons,
      skills.sh `frontend-design` + `icon-design`; record findings above.
- [x] **T2 Plan** — this file: mapping table, files, test-first guards.
- [x] **T3 Glyphs** — add `gitCommit`, `gitPullRequest`, `gitFork` to
      `src/components/Glyphs.tsx` `PATHS` (24px grid, single-path stroke,
      `currentColor`, round caps — identical mechanics to the 43 existing
      glyphs, so `Glyph`'s `aria-hidden` + fallback contract is unchanged).
- [x] **T4 About section** — give each `statCards` entry a stable `key`
      (slug, never the translated label) + `icon` glyph name; render the
      established emblem tile (`h-11 w-11 rounded-xl border-teal-400/25
      bg-teal-400/10 text-teal-300`, same classes as Mission/Culture) at
      the top of every stat card, with `data-testid="community-stat-icon-<key>"`
      and `data-glyph` on the tile. Numbers, labels, notes, counters,
      live GitHub data and the two highlight cards are untouched.
- [x] **T5 Tests first-class** — extend `scripts/ui-regressions.test.mjs`:
      every stat key maps to a distinct glyph that exists in `Glyphs.tsx`;
      every card renders its tile (`data-testid`); tiles are decorative
      (`aria-hidden` via `Glyph`); the three new glyph paths exist.
- [x] **T6 Skill record** — append the fetched `icon-design` skill (source,
      commit-agnostic summary, how it was applied) to
      `.github/skills/SKILL.md`; keep `skills-lock.json` entries intact.
- [x] **T7 README** — add a "Community stat logos" subsection under the
      immersive-experience chapters; refresh Tech Stack (icon system row)
      and the Project Structure tree (new plan file, glyph count +3,
      `ui-regressions` scope) so the tree matches the repo on disk.
- [x] **T8 Verify 100%** — `npm test`, `npm run typecheck`, `npm run lint`,
      production `npm run build`; start the production/dev server, fetch
      `/about`, confirm all six `community-stat-icon-*` tiles ship in HTML
      with the right glyphs; only then commit + push the arena branch.

## Non-goals

- No new npm dependency (no `@primer/octicons-react`, no Lucide package):
  three hand-drawn strokes keep the bundle and the visual system intact.
- No i18n copy changes: labels already name every stat in en/es/vi, and
  the icons are decorative — screen readers hear the label, not the logo.
- No data changes: `src/lib/github.ts` counting (Bot-type vs human,
  `[bot]` suffix) and fallbacks stay exactly as-is.
