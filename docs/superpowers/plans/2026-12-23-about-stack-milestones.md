# About Stack and Milestones Implementation Plan

**Goal:** Update the About page’s technology stack to reflect every LoBot LLC repository and correct the journey timeline with the December 2026 v1.0 release/restoration milestone.

**Architecture:** Keep all UI rendering unchanged. Update the single `STACK` array in `src/components/pages/AboutContent.tsx` and the localized `about.milestones.items` arrays in `src/i18n/en.ts`, `src/i18n/es.ts`, and `src/i18n/vi.ts`. Refresh README stack/tree/file documentation after implementation.

**Tech Stack:** Next.js 16.4.5 App Router, React 19.2.6, TypeScript, Tailwind CSS 4.1.17, Drizzle ORM 0.45.2, PostgreSQL.

**Spec:** User request dated 2026-12-23; GitHub organization `https://github.com/LoBot-LLC` (public repositories `homepage`, `TecnoIndicator`, `.github`); existing implementation plan format in `docs/superpowers/plans/2026-12-22-tecnoindicator-restored-blog.md`.

## Global Constraints

- Stay on branch `kilo/briny-fog-d0q`; do not switch branches.
- Use exactly four subagents total, with no more than two active simultaneously. All agents are read/write scoped as listed; only the main agent commits and pushes.
- Derive the stack from the actual `LoBot-LLC/homepage`, `LoBot-LLC/TecnoIndicator`, and `LoBot-LLC/.github` repositories. Do not invent technologies or keep the unused `@vercel/sandbox` entry.
- Preserve existing stack-chip UI, colors format, and responsive layout.
- Milestone requirements:
  - Add `Dec 2026` milestone: `LoBot TecnoIndicator v1.0 is released and fully restored` (localized naturally in Spanish and Vietnamese with equivalent meaning).
  - Change continuous improvement date from `Nov 2026 – Present` / localized equivalent to `Dec 2026 – Present` / localized equivalent (`Dic 2026 – Presente`, `Th12 2026 – Nay`).
  - Keep chronological order: Sep, Oct, Nov, Dec milestone, Dec–Present continuous improvement.
- Update `README.md` with the current organization-wide technology stack, changed About behavior, and complete latest files/directories tree.
- Run focused source assertions, `npm run typecheck`, `npm run lint`, placeholder-database `npm run build`, HTTP smoke checks, and localized browser verification before the single commit/push.
- Use relevant skills: `writing-plans` for planning, `vina-me` for Vietnamese wording, and `humanizer-es` or `humanizer` for natural Spanish/English wording where needed.
- Never commit until every change is complete and verified; then commit once and push to `origin` on the current branch.

## File Map

- `src/components/pages/AboutContent.tsx` — replace `STACK` entries with audited cross-repository stack.
- `src/i18n/en.ts` — add Dec milestone and update continuity date.
- `src/i18n/es.ts` — localized Dec milestone and continuity date.
- `src/i18n/vi.ts` — localized Dec milestone and continuity date.
- `README.md` — document updated stack/milestones and latest full repository tree.
- `docs/superpowers/plans/2026-12-23-about-stack-milestones.md` — this implementation plan.

## Review Focus

- Verify every STACK chip maps to a real technology in at least one LoBot repository or the organization profile; catch stale `@vercel/sandbox`.
- Verify all three locale milestone arrays contain the new Dec entry and no `Nov 2026 – Present` continuity date remains.
- Verify stack chip names do not duplicate and colors remain valid CSS hex values.
- Verify `/about` SSR HTML includes all stack chip names and milestone text, while localized browser switching shows Spanish and Vietnamese equivalents.
- Verify README inventory matches `git ls-files` plus untracked project files excluding build/cache directories.

## Task 1: Audit repositories and localization (agents 1 and 2, concurrently)

- [x] Agent 1 reads the organization API, `.github/profile/README.md`, `TecnoIndicator` and `homepage` manifests/config/README/stack references, and the local `AboutContent.tsx`; returns an exact deduplicated final STACK list with evidence and any removals (especially `@vercel/sandbox`).
- [x] Agent 2 inspects `src/i18n/{en,es,vi}.ts`, `AboutContent.tsx`, project skills, and existing milestone style; returns exact English/Spanish/Vietnamese milestone objects and focused validation steps. Neither agent edits or commits.
- [x] Main agent reconciles the two reports into the final stack list and exact copy.

## Task 2: Implement About stack and milestones (agent 3)

- [x] Modify only `src/components/pages/AboutContent.tsx`, `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts` with the approved stack and trilingual milestone entries.
- [x] Run focused source assertions for stack completeness/no duplicates/removal of stale entries, all locale milestone arrays, exact dates, chronological order, and `git diff --check`; run `npm run typecheck`. Report results without committing.

## Task 3: README refresh and full verification (agent 4)

- [x] Update `README.md` only: organization-wide technology stack coverage, About stack/milestone notes, and complete current project file/directory tree from repository inventory. Keep existing documentation style and fix any stale tree counts/text caused by new files.
- [x] Run `npm run typecheck`, `npm run lint`, `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build`, `git diff --check`, and source assertions; each command timeout <=210 seconds.
- [x] Start the production build on an available port, read the actual startup URL, verify `/about` and all key pages return 200, check rendered stack chips and milestone text/date/order in English, set `lobot-lang` to `es` and `vi` in browser and verify localized copy, check mobile/light/dark layout if practical, and ensure server/browser are stopped. Report exact commands and any limitations. Do not commit or push.

## Task 4: Integrate and publish (main agent)

- [ ] Review full diff, resolve failures, confirm intended files only and clean test process state.
- [ ] Commit all completed changes once on `kilo/briny-fog-d0q` and push that branch to `origin`; report commit hash and push result.
