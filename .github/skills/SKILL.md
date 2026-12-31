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

---

# Skill used for the immersive upgrade (2026-12-31)

## `awwwards-web-design` (fetched)

- Source: https://www.skills.sh/owenisas/awwwards-web-design
- Repository: `owenisas/awwwards-web-design`, MIT, author `owenisas`
- Fetched 2026-12-31 via skills.sh. References read:
  `SKILL.md`, `references/typography.md`, `references/webgl-3d.md`.
- Not added to `skills-lock.json`: this section is the record for a fetched
  skill that guided a single change, consistent with `icon-design` above.

### What it prescribes

- **One owned idea**: pick a single strong concept and let everything else
  support it; restraint around the bold move reads as intentional design, not
  template assembly.
- **Content is visible by default**: words live in the DOM and render on first
  paint; enhancement layers (WebGL, motion) sit on top of readable content and
  never gate it.
- **Typography off the Google shelf**: distinctive self-hosted display type,
  one display voice + one quiet body face + data mono, with explicit fallbacks
  and `font-display: swap`.
- **3D only when it carries the subject**: a WebGL scene should express the
  product/subject, ship tiered quality (`poster` / lite / full), pause when
  unseen, and let the DOM own the words. A real CSS fallback keeps the
  experience intact when WebGL is unavailable.
- **Restrained bloom**: keep bloom for genuine hotspots — threshold `≥ 1`
  (practical ~0.9 on ACES) and strength `≤ 0.3` — never a blanket glow over
  text.
- **Accessibility is part of the art direction**: a skip link to `#main`,
  visible keyboard focus, the native cursor kept (never `cursor: none`), a
  preloader under ~1.5 s that is skippable by key/click and has a failsafe.
- **Reduced motion is a designed state**: `prefers-reduced-motion` removes
  movement while preserving the composition — static starfield/planet, frozen
  shaders, no ambient animation.

### How it was applied here

- **Typography**: replaced Bricolage Grotesque + Instrument Serif with
  self-hosted Fontshare **Pally** (display 400/500/700) and **Sentient**
  (accent serif 400 + italic) — 5 woff2 files in `public/fonts/` (~111 KiB,
  `font-display: swap`), preloading only `pally-700.woff2` in `layout.tsx`;
  Geist + Geist Mono remain the quiet body and data mono. `@theme` tokens
  `--font-display` / `--font-serif` now point at Pally / Sentient.
- **DomWorld space fallback**: added a 3-depth CSS starfield (`stars-far` /
  `stars-mid` / `stars-near`), a ringed planet with a moon and three meteor
  streaks, with GSAP scroll parallax; reduced motion freezes the sky and hides
  the streaks while keeping the static composition.
- **Starfield**: new `src/components/world/Starfield.tsx` is the WebGL echo —
  one additive `THREE.Points` draw call (840 points full / 300 lite), seeded
  positions/colours, no textures, frozen under reduced motion and when the tab
  is hidden; mounted in `Scene.tsx`.
- **Bloom tuning**: `Scene.tsx` Bloom set to luminanceThreshold `0.9`,
  smoothing `0.25`, intensity `0.28` dark / `0.18` light, radius `0.55`;
  `Vignette` kept and the post chain skipped in `lite` and reduced motion.
- **Accessibility / motion polish**: skip link `href="#main"` as the first
  focusable element + `<main id="main" tabIndex={-1}>`; native cursor kept
  (custom cursor is a decorative accompaniment, no `cursor: none`); preloader
  shortened to ~1.2 s, skippable on any key or pointer press, with a 2.2 s JS
  failsafe and 2.4 s CSS failsafe.
- **Guarded**: `scripts/immersive-upgrade.test.mjs` asserts the self-hosted
  fonts (`wOF2` magic, sizes, no stale Fontsource imports, preload), the
  DomWorld space elements and reduced-motion rules, the Starfield/no-texture
  contract, the Bloom bounds, the skip link, native cursor, and preloader
  skip/timing.
