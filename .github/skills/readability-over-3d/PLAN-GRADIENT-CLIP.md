# Plan — gradient headline regression (`background-clip: text`)

Second pass on the readability work. The hero's second line ("business & logistics
*leaders*") rendered as a solid teal→green rectangle in the light theme: the text
was there, transparent, with an **unclipped** gradient painted over its box.

## Root cause (confirmed by research, then by the compiled CSS)

```
.text-gradient{color:#0000;background:linear-gradient(...);-webkit-background-clip:text;background-clip:text}
html:not(.dark) .text-gradient{background:linear-gradient(...)}   /* ← the bug */
```

`background` is a shorthand: it resets every background longhand it does not list,
including `background-clip` → `border-box`. The light-theme override is a separate
rule with **higher specificity** than the base rule, so its reset beats the base
rule's `background-clip: text`. Result: gradient box + transparent glyphs.

Sources: [SitePoint — gradient text gotcha](https://www.sitepoint.com/css-text-gradients-and-patterns/)
("declare the `background` shorthand before `background-clip`, otherwise the
shorthand resets the clip"), [CSSPortal — background properties](https://www.cssportal.com/blog/a-guide-to-css-background-properties/)
("using the `background` shorthand resets every sub-property"), [MDN `background-clip`](https://developer.mozilla.org/en-US/docs/Web/CSS/background-clip)
(support note + `@supports` fallback advice).

Secondary latent bug found while researching: `filter: drop-shadow()` on an element
with `background-clip: text` rasterises the element into a filtered layer and Chromium
then clips glyphs at the layer boundary — the documented fix is to drop the filter
([Dec 2026 fix](https://github.com/JJarratt/power-darts-challenge/pull/17)). The
previous pass had added exactly that filter.

## WS1 — Fix the contract · `src/app/globals.css`

- Base `.text-gradient`: `background-image` (longhand only), explicit
  `-webkit-background-clip` + `background-clip`, `-webkit-text-fill-color: transparent`.
- Light-theme override: `background-image` only, and re-declare the clip so it can
  never depend on cascade order again.
- Delete `filter: drop-shadow(…)` from `.text-gradient`; separation comes from the
  reading column, not from a filter that mangles clipped glyphs.
- Add a solid `color` baseline outside `@supports`, so a browser without
  `background-clip: text` shows readable text instead of a gradient box.

## WS2 — Guard the cascade, not just the source · `scripts/readability.test.mjs`

A source check ("no `background:` in this rule") is necessary but not sufficient:
the bug needed *two* rules to combine. Add a tiny dependency-free cascade model that

1. parses every rule (including rules nested in `@media`), strips comments;
2. keeps the rules that can match `.text-gradient`, filtered by theme
   (`html:not(.dark) …` = light only);
3. sorts them by specificity, then source order;
4. **applies declarations in that order, modelling the shorthand reset**:
   a `background` shorthand sets `background-clip` back to `border-box`, a
   `background-image` does not;
5. asserts the winning `background-clip` is `text` for light **and** dark.

Plus: no `filter` on the clipped element, and a `@supports` fallback colour exists.

## WS3 — Verify end to end

`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, then inspect the
**compiled** CSS for the rule order (source order is not what ships) and smoke every
route, asserting the hero ships the gradient span and the footer wordmark still clips.

## WS4 — Document

README: the gradient bullet in "Readability over the world" gets the shorthand rule
and the filter caveat; guard counts updated. `SKILL.md` gains the anti-pattern.
