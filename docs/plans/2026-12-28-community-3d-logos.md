# Plan — 3D logos for the "LoBot's open-source community" section

Date: 2026-12-28
Branch: `arena/91ec104d-lobot-homepage`

## Brief

The About page chapter `LoBot's open‑source community` (`src/components/pages/AboutContent.tsx`,
i18n key `about.community`) renders six statistic cards:

| # | Card | i18n label key |
|---|------|----------------|
| 1 | Developers (est.) | `community.developers` |
| 2 | Human contributors | `community.humans` |
| 3 | AI Agents & Bots | `community.agents` |
| 4 | Contributions | `community.contributions` |
| 5 | Pull requests | `community.pulls` |
| 6 | Forks | `community.forks` |

Each card currently shows only a counter, a label and an optional note. The task is to give
**each part its own 3D logo**.

## Research done first

- `web_search` + `fetch_page` on <https://www.skills.sh> for a skill that matches this repo's
  3D stack. Selected **`threejs-react-three-fiber`** from `cloudai-x/threejs-skills`
  (targets three r188 / `@react-three/fiber` 9.8 / React 19 / `@react-three/drei` 10.7 — the
  same major lines this repo pins). Installed with the Vercel skills CLI; pinned in
  `skills-lock.json`; notes added to `.github/skills/SKILL.md`.
- Confirmed the repo's existing convention for a "3D badge" in this exact section:
  `public/images/badge/lobotmostactiveproject.png` is a pre‑rendered 3D emblem used as an
  `<Image>`. The six new logos follow that convention: real 3D‑rendered marks on a near‑black
  ground, displayed inside a dark glass tile so they read in both themes and in every
  renderer mode (`webgl` / `lite` / `dom`), with zero extra WebGL contexts and full
  `prefers-reduced-motion` safety.
- Baseline before any edit: `npm test` → 105 pass, `npm run typecheck` → clean,
  `npm run lint` → clean, `npm run build` → all 12 routes built.

## Todo list (foundation for the subagents)

1. **Assets** — author six 3D logos into `public/images/community/`:
   `developers.png`, `contributors.png`, `agents.png`, `contributions.png`,
   `pull-requests.png`, `forks.png`. One shared art direction (glossy translucent teal glass,
   ember rim light, deep charcoal ground, no text) so the set reads as one family. Normalise
   to 512×512 PNG.
2. **Component** — add `src/components/community/CommunityLogo.tsx`:
   `COMMUNITY_LOGO_SRC` map (`CommunityLogoKind` = `developers | contributors | agents |
   contributions | pulls | forks`) plus a `CommunityLogo` presentational tile (next/image,
   fixed `width`/`height` to reserve layout, hover lift driven by the card's `group`).
3. **Wire‑up** — in `AboutContent.tsx` give every entry of `statCards` a `logo` + `logoAlt`
   and render `<CommunityLogo>` above the counter.
4. **i18n** — add `community.logoAlts` (six keys) to `en.ts`, `es.ts`, `vi.ts`; the `Dict`
   type is derived from `en.ts`, so all three locales must stay in sync.
5. **Test** — new `scripts/community-logos.test.mjs` asserting the six files exist, the six
   kinds are mapped, the six stat cards reference them, and every locale carries the six
   alt strings. Register it in the `test:world` script.
6. **Skill note** — record the fetched skill in `.github/skills/SKILL.md` (source, commit,
   hash, what it prescribes, how it was applied). Ignore the local skills‑CLI install dirs
   (`.agents/`, `.claude/`) so the repo keeps tracking only `skills-lock.json` + the note.
7. **README** — refresh the Tech Stack and Project Structure sections (new component folder,
   new asset folder, new test, new skill).
8. **Verify** — `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, plus a
   dev‑server smoke check of `/about`.
9. **Ship** — commit and push to the remote branch.

## Non‑goals

- No new always‑on WebGL canvas: six extra contexts would endanger the mobile context budget
  and the `dom` fallback tier. The logos are pre‑rendered 3D, matching the existing badge.
- No copy changes beyond the new alt strings; the existing labels stay untouched.
