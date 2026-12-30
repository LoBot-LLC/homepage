# Skills used for the orbital website rebuild (2026-12-30)

## `web-design-guidelines` (fetched from skills.sh and applied)

- Source: https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines
- Repository: `vercel-labs/agent-skills`
- Commit: `18e8440f8e9eebe072fe1617bf19af957e942a97`
- Skill SHA-256: `360b1240acfffa95e76373db9f837a1f28aba8f6d4c361e3d588be0eaefaa070`
- Local skill: `.github/skills/references/web-design-guidelines-SKILL.md`
- Local rules snapshot: `.github/skills/references/web-interface-guidelines.md`
- Rules SHA-256: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`

### SKILL.md

```md
---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
metadata:
  author: vercel
  version: "1.1.0"
  argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Read the bundled guidelines at [references/command.md](references/command.md)
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format

## Guidelines Source

The rules are bundled with this skill in the [references/command.md](references/command.md) file. Read that file before each review. Do not fetch rules from the network.

The snapshot is pinned to a specific upstream commit:

Source: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md

SHA-256: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`

The file contains all the rules and output format instructions.
Where it says `$ARGUMENTS`, use the files or pattern the user asked to review.

## Updating the Guidelines

To update the snapshot to a newer upstream version:

1. Get the latest commit SHA: `gh api repos/vercel-labs/web-interface-guidelines/commits/main --jq .sha`
2. Download it: `curl -fsSL https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/<SHA>/command.md -o references/command.md`
3. Review the changes, then update the Source URL and SHA-256 above (`shasum -a 256 references/command.md`)
4. Regenerate `skills/web-design-guidelines.zip` so it matches the updated folder

## Usage

When a user provides a file or pattern argument:
1. Read [references/command.md](references/command.md)
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.
```

### How it was applied in this rebuild

- Added a localized, first-focusable skip link and a real focus target for every route.
- Replaced `transition-all` with property-specific transitions and retained visible `:focus-visible` styles.
- Made Lenis, CSS-3D parallax, the custom cursor, and the WebGL loop react to live reduced-motion changes.
- Kept the orbital telemetry's commodity labels in semantic HTML; its SVG is decorative and has valid geometry.
- Re-ran the rules against the changed shell, navigation, motion, and world files before final verification.

## `frontend-design` (re-fetched and applied)

- Source: https://www.skills.sh/anthropics/skills/frontend-design
- Repository: `anthropics/skills`
- Commit: `719bc4d770751e89b8937629f83a2f87bcdef070`
- Skill SHA-256: `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`
- Local skill: `.github/skills/references/frontend-design.md`
- Applied as **LoBot Orbital Operations**: an asymmetric deep-space console grounded in LoBot's AI, logistics, open-source, and TecnoIndicator subjects; semantic content remains readable without the 3D layer.

# Skills used for the TecnoIndicator launch video + "LoBot 2026 Recap"

Date: 2026-12-26

## `frontend-design` (fetched)

- Source: https://skills.sh/anthropics/skills/frontend-design
- Repository: `anthropics/skills`
- Path: `skills/frontend-design/SKILL.md`
- Commit: `719bc4d770751e89b8937629f83a2f87bcdef070` (`git ls-remote https://github.com/anthropics/skills HEAD`)
- SHA-256 of the fetched markdown: `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`
- Lockfile: `skills-lock.json` → `skills.frontend-design`

### What it prescribes

- Design like a design lead at a studio: make deliberate, opinionated choices for
  the specific brief instead of templated defaults. Ground the design in the
  subject matter and its audience.
- Treat typography as the personality of the page: one or two clearly distinct
  families, a clear type scale, default line lengths under ~80 characters.
  Avoid generic tells such as single-word accenting in headlines, all-caps
  labels, and unneeded labels above content.
- Visual structure is information: borders, outlines, numbering and dividers
  must encode something real, not decorate.
- Be restrained with non-user-triggered motion. One orchestrated reveal beats
  scattered fade-and-slide entrances on every section.
- Spend boldness in one place; keep everything around it quiet. Build to a
  quality floor without announcing it: responsive down to mobile, visible
  keyboard focus, reduced motion respected, accessible contrast.
- Write copy from the end user's perspective, in plain language, with active
  verbs and consistent action names.
- Work in two passes: plan (colour, type, layout, principles), review the plan
  against the brief, then build and self-critique with screenshots where
  possible.

### How it was applied here

- **TecnoIndicator launch video section** (`src/components/pages/ProductContent.tsx`):
  placed between the illustrative `ScenarioChart` dashboard (`</PageHero>`) and
  the "Core problem" chapter. It reuses the existing `Section`, `SectionHead`
  (`index="00"`) and `Reveal` components, the rounded
  `aspect-video` frame with the product's teal-tinted edge
  (`rounded-[1.8rem] border-teal-400/20 bg-black`), and the black video
  canvas so the footage reads as the single focal element without competing
  chrome.
- **Blog video renderer** (`src/components/pages/BlogContent.tsx`): the
  `__VIDEO__:` marker renders inside a `<figure className="my-10">` with a
  `rounded-2xl border border-[var(--edge)] bg-black` frame and the same mono
  uppercase caption style as `__IMAGE__:`, so it sits in the established
  editorial rhythm of the article.
- **Copy**: all video titles, descriptions and aria labels live in
  `en.ts`, `es.ts` and `vi.ts` under `product.launchVideo` (and the blog body
  in each locale), so no language falls back to English silently and every
  label is written for the reader.
- **Accessibility / quality floor**: `controls`, `playsInline`,
  explicit `width={1280} height={720}`, `aria-label`, `preload="metadata"`,
  and `loading="lazy"` on below-the-fold video.

## Local skills used

### `modern-web-guidance` (guide: `lazy-load-video-and-audio`)

- Pair `loading="lazy"` with explicit integer `width` and `height` attributes to
  reserve layout space and avoid layout shift.
- Include `controls` so users keep full playback control, and
  `preload="metadata"` so duration/poster metadata loads without downloading
  the whole file.
- Keep a progressive-enhancement fallback (`<source type="video/mp4">`) and
  never autoplay video with sound.
- Applied in both the ProductContent launch video and the BlogContent
  `__VIDEO__:` renderer. `loading` is passed via
  `{...({ loading: "lazy" } as Record<string, string>)}` because the installed
  React `VideoHTMLAttributes` type does not declare `loading` on `<video>`;
  the attribute still ships in SSR HTML.

### `writing-plans`

- Used to structure this work as the plan at
  `docs/plans/2026-12-26-tecnoindicator-video-and-lobot-2026-recap.md`:
  exact files, interfaces, tests first, then implementation, followed by full
  verification (`npm test`).

---

# Skill used for the community stat logos (2026-12-28)

## `icon-design` (fetched)

- Source: https://www.skills.sh/arnavpuri/designskills/icon-design
- Repository: `arnavpuri/designskills`
- Path: `skills/icon-design/SKILL.md` (github.com/arnavpuri/designskills)
- Fetched 2026-12-28 via skills.sh (full text cross-checked on the LobeHub
  mirror); repo `HEAD` at fetch time:
  `a2196abf00ec9a2ef149b745fb74025ddd64fc6e` (`git ls-remote`).
- Not added to `skills-lock.json`: this notes file is the record the repo
  already uses for fetched skills that guide a single change, and the icon
  system itself lives in `src/components/Glyphs.tsx`, not in a dependency.

### What it prescribes

- Read the existing icon library first and match its grid/style instead of
  mixing in a second style; prefer the library's icon over drawing a new one.
- One style per set: `viewBox="0 0 24 24"`, `fill="none"`,
  `stroke="currentColor"`, one consistent stroke width, round caps/joins,
  a 20x20 live area inside the 24px trim, optical corrections for circles.
- Semantic selection: the mark must say what the label says (person for a
  user, branching nodes for a fork/PR), never a decorative stand-in.
- Accessibility: icons next to a text label are decorative —
  `aria-hidden="true"` (plus `focusable="false"` where legacy engines need
  it); never rely on the icon alone for meaning; icon-only controls own
  their accessible name on the control itself.

### How it was applied here

- **Matched, not mixed**: the six "LoBot's open-source community" stat
  cards (About, chapter 06) previously had no logo at all. Each now leads
  with the same emblem tile the Mission/Culture cards already use
  (`h-11 w-11`, teal border/background) — no new chrome, no new dependency.
- **Reused before drawing**: `code` (developers), `users` (human
  contributors) and `bot` (AI Agents & Bots) already existed in
  `src/components/Glyphs.tsx` and were reused as-is.
- **Drew only the missing git marks**: `gitCommit`, `gitPullRequest` and
  `gitFork` were added to the same `PATHS` table — single-path strokes on
  the shared 24px grid, `currentColor`, round caps/joins, circles drawn
  with the arc idiom the existing `target`/`globe` glyphs use. Their
  geometry follows the canonical marks fetched before coding: GitHub
  Primer Octicons (`git-pull-request`, `git-commit`, fork/people) and
  Lucide's `git-commit-horizontal` / `git-pull-request` / `git-fork`
  stroke geometry.
- **Decorative, label-carried**: `Glyph` already renders
  `aria-hidden="true"`, and the tile wrapper repeats it; the visible
  (en/es/vi) label under each number is the accessible name, so no locale
  copy changed. Cards are keyed by a stable slug (`developers`, `humans`,
  `agents`, `contributions`, `pulls`, `forks`), never by translated text.
- **Guarded**: `scripts/ui-regressions.test.mjs` §7 asserts the exact
  key→icon mapping, that all six icons are distinct and exist in
  `Glyphs.tsx`, and that the tile renders above the counter. Plan:
  `docs/plans/2026-12-28-community-stat-logos.md`.
- `frontend-design` (above, re-fetched from skills.sh for this task) was
  applied alongside it: restraint — one teal tile vocabulary, no per-card
  rainbow accents, boldness left to the numbers and the 3D world.
