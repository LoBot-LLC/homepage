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

### `tecnoindicator-3d-fallback` (date: Tue Dec 29 2026)

- **Pattern**: make the 3D TecnoIndicator outer-space scene degrade gracefully when the user has turned off hardware acceleration / WebGL2 context unavailable.
- **useWorld() hook and three-mode system**: the `useWorld()` hook manages rendering mode among three states: `webgl` (full scene with Three.js), `lite` (CSS-throttled reduced-computation scene), and `dom` (deterministic CSS/SVG fallback). The mode is selected based on detected hardware availability and user preferences.
- **WorldErrorBoundary**: a React error boundary that catches WebGL renderer creation errors and transitions the scene to the `lite` or `dom` fallback mode rather than crashing the entire component.
- **mode-aware rendering**:
  - `webgl` mode: full Three.js scene with stars, planets, and effects.
  - `lite` mode: CSS-based throttled-down version that reduces compute load.
  - `dom` mode: deterministic CSS/SVG starfield that avoids hydration mismatch and works even without WebGL2.
- **webglcontextlost / webglcontextrestored timer fallback (3s)** from `world-mode.ts`: when the WebGL context is lost, a 3-second timer waits before attempting restoration; if restoration fails, it falls back to the `dom` mode.
- **prefers-reduced-motion**: the hook respects the `prefers-reduced-motion` media query, automatically switching to `dom` mode (static SVG starfield) when the user has reduced motion enabled, avoiding any animated WebGL content.
- **deterministic starfield SVG**: the `dom` mode generates a starfield using a deterministic SVG pattern (no random seed per render) so that server-rendered HTML matches client-side hydration exactly, avoiding React hydration mismatch warnings.
- **no new dependencies added**: the fallback uses only React, the existing `useWorld()` hook, and standard SVG/CSS; no additional npm packages were introduced.

*This skill is not a direct match on skills.sh; it is a combination of the `world-mode` pattern, `error-boundary` principles, and `frontend-design` accessibility practices (particularly reduced-motion awareness and deterministic SSR). Future maintainers can replicate the approach by implementing the three-mode `useWorld()` system, wrapping the WebGL setup in an error boundary, and providing a deterministic SVG fallback that respects `prefers-reduced-motion`.*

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
