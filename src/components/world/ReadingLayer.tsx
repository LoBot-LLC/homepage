/**
 * The reading layer — the surface the copy actually sits on.
 *
 * The world behind this site is a live shader (or, without WebGL, a CSS-3D rig),
 * so the luminance under any given sentence changes every frame. Contrast
 * measured on one screenshot therefore proves nothing about the next one, and the
 * fix is architectural rather than cosmetic: put a *known* surface between the
 * world and the words.
 *
 * Three scrims, all `aria-hidden` and `pointer-events: none`:
 *
 *  - `__base`   — a page-coloured wash (strong at the top under the navbar and at
 *                 the bottom under the footer, gentle across the middle) that takes
 *                 the glare off the world without hiding it;
 *  - `__column` — on `lg+`, the readable column: nearly page-solid on the copy
 *                 side, transparent on the stage side, so the 3D composition keeps
 *                 its own half of the screen. Below `lg` it flips to a vertical
 *                 band, because content is full width there and the world shows in
 *                 the gaps between sections instead;
 *  - `__edge`   — a narrow page-coloured frame on both edges. On desktop the WebGL
 *                 stage is translated to the right of the reading column and its
 *                 left edge is masked; this layer covers the remaining seam and
 *                 stops a hard canvas boundary ever appearing behind type.
 *
 * The maths behind the stock values is checked by `scripts/readability.test.mjs`,
 * and the layer order (world → this → vignette/grain → `main`) is asserted there
 * too: film grain above the copy was one of the original legibility bugs.
 */
export function ReadingLayer() {
  return (
    <div className="reading-layer" aria-hidden="true" data-reading-layer="true">
      <div className="reading-layer__base" />
      <div className="reading-layer__column" />
      <div className="reading-layer__edge" />
    </div>
  );
}
