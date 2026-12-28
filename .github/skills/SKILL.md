# Skills used in this repository

Skills are pinned in `skills-lock.json` and installed with the Vercel skills CLI
(`npx skills add <owner>/<repo> --skill <name> -p -y`). The local install targets
(`.agents/`, `.claude/`) are gitignored; this file is the durable record.

## `threejs-react-three-fiber` (fetched)

Date: 2026-12-28 · Task: 3D logos for the "LoBot's open‑source community" section.

- Source: https://skills.sh/cloudai-x/threejs-skills/threejs-react-three-fiber
- Repository: `cloudai-x/threejs-skills`
- Path: `skills/threejs-react-three-fiber/SKILL.md`
- Commit: `9dd1234d3a3bbc23be6d0d46bce63c2962b940c6`
- SHA-256 of the fetched markdown: `f7dea450d2b53f3614c01deb2a67b90ac52e4fe4f2b2b5adf2d038387cf64c02`
  (the CLI's `computedHash` in the lockfile is `7fe2c5bc64d41c59f6df220bf25e8f3e9009a7c64f57fb3ea0bd934a83b73f65`)
- Lockfile: `skills-lock.json` → `skills.threejs-react-three-fiber`

### Why this skill

It targets three.js r188 with `@react-three/fiber` 9.8, React 19 and
`@react-three/drei` 10.7 — the same major lines this repo pins (`three` ^0.187,
`@react-three/fiber` ^9.8.2, `@react-three/drei` ^10.7.9, React 19.2.6), so its
guidance applies without translation. It was the top match when searching
skills.sh for this repo's exact 3D stack.

### What it prescribes

- The `<Canvas>` owns the renderer, scene and camera; three.js objects are JSX and
  the canvas fills its parent, so the parent needs a height.
- `useFrame` mutates refs with the frame delta — never `setState` in the loop;
  read per-frame values from the `state` argument, not from a hook.
- `state.clock.elapsedTime`, not `getElapsedTime()` (which shortens the next delta).
- `frameloop="demand"` + `invalidate()` for anything that only moves on interaction;
  `dpr` driven from React state, not `setDpr` from inside the canvas.
- One shared canvas over many tracked DOM views (drei `View`) instead of a canvas
  per element; instancing for repeated geometry; dispose what you create.
- Reduced-motion and adaptive-performance are part of the design, not a patch.

### How it was applied here

- The community logos are **pre‑rendered 3D marks** (`public/images/community/*.png`),
  following the existing `public/images/badge/lobotmostactiveproject.png` convention.
  The skill's performance chapter is the reason: the About page already runs the
  world `<Canvas>`, and six additional live WebGL contexts would spend the mobile
  context budget for decoration. One shared canvas was the skill's own alternative,
  but the emblems are static brand marks, so a pre‑rendered 3D asset is the cheaper
  and more robust answer — it is identical across the `webgl` / `lite` / `dom` tiers.
- `src/components/community/CommunityLogo.tsx` keeps the parts the skill calls out
  for the surrounding UI: fixed `width`/`height` on the `<Image>` plus an explicit
  tile box (no layout shift), hover‑only motion inherited from the card's `group`
  (no autonomous animation, so `prefers-reduced-motion` is respected), and no
  per-frame React state anywhere.
- `scripts/community-logos.test.mjs` locks the contract (six kinds, six files,
  six alt strings per locale) so the set cannot silently drift.

## `frontend-design` (fetched)

Date: 2026-12-26 · Task: TecnoIndicator launch video + "LoBot 2026 Recap".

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
- Reused for the community 3D logos at
  `docs/plans/2026-12-28-community-3d-logos.md`.
