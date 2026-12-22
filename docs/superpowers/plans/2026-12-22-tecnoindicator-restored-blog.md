# LoBot TecnoIndicator Restored Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a short, humanized English, Spanish, and Vietnamese announcement that LoBot TecnoIndicator is fully restored, with the required cover, metadata, tribute, and two calls to action.

**Architecture:** Add one `PublicPost` to `SEED_POSTS` in `src/lib/blog.ts`; the existing database fallback, blog list, article metadata, reading-time calculation, and `__LAUNCH_CTA__` renderer supply the rest. Update the existing sitemap, llms.txt, and README so discovery and project documentation match the new post and current tree.

**Tech Stack:** Next.js 16.4.5 App Router, React 19.2.6, TypeScript, Tailwind CSS 4.1.17, Drizzle ORM 0.45.2, PostgreSQL.

**Spec:** `AGENT_PROMPT.md` and the user's restored-TecnoIndicator announcement requirements.

## Global Constraints

- Use slug `lobot-tecnoindicator-fully-restored`, author `LoBot LLC Team`, date `2026-12-22`, and cover `/images/blog/lobot tecnoindicator restored.png`.
- Keep every language frank and short; state that a Vercel infrastructure accident shortly after launch took down the whole service and that the Technology Department worked for over a week with everything available to restore it.
- Include a small, specific tribute to the Technology Department; do not invent a root cause, technical details, quotations, or additional events.
- Provide complete `en`, `es`, and `vi` titles, excerpts, and bodies. Use the `humanizer`, `humanizer-es`, and `vina-me` skills respectively; preserve facts rather than adding embellishment.
- Omit `references` in every translation and do not add citation markers.
- End every body with exact sentinel `__LAUNCH_CTA__`; existing rendering must produce green `Try TecnoIndicator` and adjacent white `Apply now!` buttons.
- Date, author, and estimated minutes are rendered automatically from post data; do not duplicate them in body copy.
- Run focused checks after edits, then `npm run typecheck`, `npm run lint`, and `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build`; smoke-test the new page, image, APIs, and existing routes.
- Use exactly four subagents total and no more than two concurrently. Subagents must not commit, push, switch branches, or edit files outside their assigned scope.
- The main agent reviews and integrates all work. Only after successful verification may the main agent commit and push the current session branch to `origin`; never leave the requested work as a local-only commit.

## Review Focus

- A missing locale or references array would violate the content contract: assert all three translations exist and none has `references`.
- A wrong sentinel or CTA branch would lose the required buttons: assert each body ends in `__LAUNCH_CTA__` and rendered HTML contains both links with `btn-primary` and `btn-secondary`.
- A bad cover path would break the card and article image: assert the exact file exists and both blog HTML and the image URL return successfully.
- Database unavailability must not hide the announcement: smoke-test with the placeholder/unreachable database so `getPost` uses `SEED_POSTS`.
- Stale documentation or discovery metadata would misrepresent the release: verify the new slug/date in README, sitemap, and llms.txt and compare the README tree with `find` output.

## Tasks

### Task 1: Draft and audit (agents 1 and 2, concurrently)

**Files:**
- Read only: `src/lib/blog.ts`, `src/components/pages/BlogContent.tsx`, `src/db/schema.ts`, `src/i18n/*.ts`, `README.md`, `public/sitemap.xml`, `public/llms.txt`.
- Produce: agent 1 returns exact trilingual copy; agent 2 returns a file-scope and validation audit. Neither edits the repository.

- [x] Agent 1 reads existing launch/milestone posts for voice, loads the three humanization skills, and returns short natural copy preserving only supplied facts.
- [x] Agent 2 confirms the existing metadata/CTA behavior, identifies all stale discovery/README entries, and proposes route-level checks.
- [x] Main agent selects the final copy and confirms no renderer change is needed.

### Task 2: Implement the announcement (agent 3)

**Files:**
- Modify: `src/lib/blog.ts`, `public/sitemap.xml`, `public/llms.txt`.
- Test: focused source assertions and `npx tsc --noEmit` if route types already exist.

**Interfaces:**
- Consumes: final copy from Task 1 and `PublicPost`/`BlogTranslations` from `src/lib/blog.ts` and `src/db/schema.ts`.
- Produces: one newest-first seed post available through `listPosts()` and `getPost("lobot-tecnoindicator-fully-restored")`.

- [x] Insert the new post at the start of `SEED_POSTS` with the exact slug, author, date, cover, three translations, no references, and final `__LAUNCH_CTA__` sentinel.
- [x] Add the new article URL and `2026-12-22` blog `lastmod` to `public/sitemap.xml`; add a latest-update entry and date to `public/llms.txt` without unrelated rewrites.
- [x] Run focused assertions for locale completeness, cover path, sentinel, absence of references/citations, and copy length; report results without committing.

### Task 3: Refresh documentation and verify (agent 4)

**Files:**
- Modify: `README.md` only.
- Test: entire repository and local HTTP smoke tests; no source edits unless the main agent assigns a follow-up.

**Interfaces:**
- Consumes: implemented post and current dependency manifests/tree from Tasks 1-2.
- Produces: accurate stack, seeded-article table, discovery notes, complete project structure, and a verification report.

- [ ] Update the README seeded-article table, article features, sitemap/llms notes, tech stack from `package.json`, and project tree from the actual filesystem, including the new plan and restored cover.
- [ ] Remove or correct stale documentation entries rather than preserving references to nonexistent files.
- [ ] Run `npm run typecheck`, `npm run lint`, and the placeholder-database production build, each with a timeout no greater than 210 seconds.
- [ ] Start the production server on an available port, read its actual URL, and smoke-test the blog index, new article, cover image, blog APIs, and all existing page routes; verify date, author, one-minute reading time, no References section, and both CTA labels/classes/links.
- [ ] Stop any server started for testing and return exact commands/results plus any unverified items. Do not commit or push.

### Task 4: Integrate and publish (main agent)

**Files:**
- Review: every changed file and `git diff`.
- Test: repeat or inspect all required checks and review the final diff against every requirement.

- [ ] Resolve any content, documentation, or test failures and rerun affected checks.
- [ ] Confirm only intended files changed and no test server remains running.
- [ ] Commit all completed changes on `kilo/briny-fog-d0q` and push that same branch to `origin`; report the remote commit and any push limitation honestly.
