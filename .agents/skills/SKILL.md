---
name: skills-index
description: Canonical index of installed skills in .agents/skills directory
license: MIT
---
# Installed Skills Index

This file is the canonical index for skills installed under `.agents/skills/` in this repo (the LoBot homepage, Next.js 16). `skills-lock.json` records the pinned source repo, commit and content hash for each installed skill; this file records where each skill is installed and how/why it is used in this project. Keep this index in sync whenever a skill is installed, removed or re-pinned.

## Installed skills

| Skill | Source | Installed at | Used for |
|-------|--------|--------------|----------|
| **github-v3-rest-api** | `yuyz0112/public-api-skills` (GitHub) | `.agents/skills/github-v3-rest-api/SKILL.md` | Live GitHub v3 REST API calls behind the About-page community stats (`src/lib/github.ts`, `src/app/about/page.tsx` with `revalidate = 300`): org repos with pagination, contributor lists split into humans vs AI agents/bots, commit/pull/fork counts, most-active developer and project. Matches the rewritten `src/lib/github.ts` (5-min `fetch` revalidate, optional `GITHUB_TOKEN`/`GH_TOKEN` auth, pagination, deduped bot/human contributors, bounded concurrency, one shared gather pass, `FALLBACK_STATS` fallback). |
| **next-dev-loop** | `vercel/next.js` (GitHub) | `.agents/skills/next-dev-loop/SKILL.md` | Runtime verification of Next.js app changes during `next dev`: cross-checks `/_next/mcp` (routes, compilation issues, server/browser errors) with `agent-browser` (real browser DOM, console, network). Used to verify page edits actually render, not just that they type-check. |

## Locked but not expanded under `.agents/skills/`

| Skill | Source | Locked in `skills-lock.json` | Used for |
|-------|--------|------------------------------|----------|
| **frontend-design** | `anthropics/skills` | Yes (commit `719bc4d7`) | Distinctive production-grade UI, typography and quality floor referenced by the design-system work. |
| **icon-design** | `arnavpuri/designskills` | Referenced in `README.md` (community stat logos) | One 24px stroke style per set with a decorative-icon accessibility contract; supplied the glyph geometry (`gitCommit`, `gitPullRequest`, `gitFork`) for the community stat logos in `src/components/Glyphs.tsx`. No icon npm dependency was added. |

## Directory structure

Each installed skill lives in its own directory under `.agents/skills/`:

```
.agents/skills/
├── SKILL.md                    # this file — canonical index
├── github-v3-rest-api/
│   ├── SKILL.md
│   └── references/             # endpoint + webhook payload schema docs
└── next-dev-loop/
    └── SKILL.md
```

## Usage

Reference a skill by name in agent commands — for example `next-dev-loop` to verify a `next dev` change at runtime, or `github-v3-rest-api` when working with the GitHub v3 REST API. Read each skill's own `SKILL.md` (under its directory) for its requires/preflight/loop sections.

## Version

This index tracks the installed skills recorded in `skills-lock.json` (lockfile version 2).
