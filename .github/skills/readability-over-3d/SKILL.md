---
name: readability-over-3d
description: >-
  Keep long-form text legible on a page whose background is a live WebGL / CSS-3D
  world. Use when text visually collides with animated 3D geometry, glass panels
  look muddy, or heading/body contrast is below WCAG 2.2 SC 1.4.3.
version: 1.0.0
applies_to:
  - src/app/globals.css
  - src/components/world/WorldCanvas.tsx
  - src/components/ui.tsx
  - src/components/pages/**
  - scripts/readability.test.mjs
---

# Readability over a live 3D world

A background shader is the hardest surface to put text on: its luminance changes
every frame, so a contrast ratio measured on one screenshot says nothing about the
next one. This skill is the standing procedure for this repository — the site
keeps its 3D world *and* stays readable.

## When to use it

- Text and 3D geometry overlap (a ring, orb, core or lattice crossing a headline).
- Body copy sits on a bare page colour with a canvas behind it.
- Glass panels look muddy because the world glows through them.
- A new section, page or zone is added and nobody re-checked the reading surface.

## Non-negotiables

1. **The world stays visible.** The goal is a composition where the 3D reads as a
   stage beside/behind the text — never `display: none`, never a flat page.
2. **Text stays DOM.** No text is baked into the canvas; selectable, translatable,
   searchable, screen-reader text is the contract (`README → The core-problem mind map`).
3. **One scrim, not five.** Layers compound: base veil + reading column + panel.
   Budget the combined alpha instead of stacking translucent boxes until the world
   disappears.
4. **WCAG 2.2 SC 1.4.3**: 4.5:1 for normal text, 3:1 for large text (≥ 24 px, or
   ≥ 18.5 px bold). Measure against the *brightest* frame the world can produce,
   i.e. token colour **plus** the veil, not the token alone.
5. **Reduced motion changes motion only**, never the composition or the hooks.

## The four layers (bottom → top)

| # | Layer | Owner | Job |
|---|-------|-------|-----|
| 0 | `.atmosphere`, `WorldCanvas` (DomWorld + WebGL `Scene`) | world | the 3D stage |
| 1 | `.reading-layer` (`__base`, `__column`, `__stage`) | readability | knock the world back, quiet the text column |
| 2 | `.vignette`, `.grain` | grade | cinematic edges — **below** content, never over text |
| 3 | `main` (z-10), `.glass`, `.reading-sheet`, `.reading-text` | content | the reading surface itself |

## Procedure

1. **Audit** — for every route, list text that is *not* inside `.glass`:
   page heroes, section heads, hero copy, article bodies, captions, control chips.
2. **Compose** — on `lg+` the world's bright centre is shifted right
   (`.world-stage__webgl`, `.dom-world__scene`) and a left-to-right reading column
   veil holds the copy side calm. Below `lg` the veil becomes vertical: content
   occupies full width, so the world shows in the gaps between sections instead.
3. **Measure** — compute contrast in `scripts/readability.test.mjs` from the tokens
   in `globals.css`. It fails the build if `--ink`, `--ink-soft`, `--ink-mute` drop
   below 7 / 4.75 / 4.5 on `--page` and `--page-2`, in both themes.
4. **Surface** — panels get enough alpha (`.glass` ≥ 0.78 dark / ≥ 0.86 light) and
   long-form columns get `.reading-sheet` (feathered page-colour backdrop).
5. **Separate** — `.reading-text` adds a page-coloured text halo for copy that sits
   directly on the world. It is *never* applied to `background-clip: text`
   gradients; those get a `drop-shadow` instead.
6. **Verify** — `npm test` (contrast + structure guards), `npm run typecheck`,
   `npm run lint`, `npm run build`, then smoke the routes in `dom` and `webgl` mode.

## Guards that must stay green

`scripts/readability.test.mjs` asserts (24 tests):

- token contrast maths for both themes (real WCAG formula, not a comment);
- `.reading-layer` exists, is `pointer-events: none`, sits under `main`, and is
  marked `aria-hidden`;
- `.grain` z-index is below content (a grain over text costs legibility for free);
- the world composition shift is desktop-only and has a matching mask so no hard
  canvas edge appears behind the text;
- `.glass` alpha floors and `.reading-text` halo use `--page`;
- `.reading-text` can never reach `.text-gradient`;
- reduced-motion blocks leave the scrims intact;
- the gradient headline's computed `background-clip` is `text` in both themes, it
  uses no `background` shorthand and no `filter`, and it has a `@supports` baseline.

## Gradient display type (`background-clip: text`)

A headline that renders as a solid gradient rectangle is *not* a blur problem: the
clip was reset and the glyphs are transparent. Treat these as hard rules:

1. **Longhands only.** `background` is a shorthand and resets every background
   longhand it does not mention, `background-clip` included, to `border-box`. Use
   `background-image`. A theme override in a separate, more specific rule will
   otherwise beat the base rule's clip.
2. **Re-declare the clip in every override** (`-webkit-background-clip: text;
   background-clip: text`), so the effect never depends on cascade order.
3. **No `filter` on the element.** Chromium rasterises a filtered element and then
   clips its glyphs at the layer edge; `drop-shadow` therefore eats letters. If you
   need separation, put a scrim *behind* the text (the reading column) — not a
   shadow on it.
4. **No `text-shadow` either:** with a transparent fill it paints a blurred blob
   rather than a halo.
5. **Progressive enhancement:** keep a solid, high-contrast `color` outside
   `@supports (background-clip: text)` and set `color: transparent` +
   `-webkit-text-fill-color: transparent` only inside it.
6. **Guard with a cascade, not a grep.** The bug above needed two rules to
   combine, so `scripts/readability.test.mjs` runs a miniature cascade
   (`styleRules` + `specificity` + `cascadeFor`) that models the shorthand reset and
   asserts the computed clip is `text` in both themes.

## Anti-patterns that already caused bugs here

- Absolutely positioned control chips printing over a caption (see the core-map
  bar in the README) — keep affordances in flow.
- An additive glow disc behind a headline — removed; do not reintroduce.
- `filter: blur()` on the text itself, or animated `letter-spacing`, to "make it
  readable" — it never works and it costs frames.
- Raising scrim opacity until the world is invisible: that is a bug, not a fix.
- The `background` shorthand on gradient type, and `filter` on clipped type — see
  *Gradient display type* above and `PLAN-GRADIENT-CLIP.md`.
