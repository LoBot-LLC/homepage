/**
 * The reading layer — the low-page ambient wash behind the copy.
 *
 * The 3D universe is now a transparent foreground layer above `main` (see
 * WorldCanvas), so these scrims live in the low `z-0` underlay beneath `main`:
 * they tint the page background behind text for contrast without dimming the
 * foreground emissives. Three scrims, all `aria-hidden` and `pointer-events: none`:
 *
 *  - `__base`   — a page-coloured wash (strong at the top under the navbar and at
 *                 the bottom under the footer, gentle across the middle);
 *  - `__column` — on `lg+`, the readable column wash; below `lg` a vertical band;
 *  - `__edge`   — a narrow page-coloured frame on both edges to stop any hard
 *                 boundary ever appearing behind type.
 *
 * The maths behind the stock values is checked by `scripts/readability.test.mjs`,
 * and the layer order / stacking contract is asserted there too: film grain
 * above the copy was one of the original legibility bugs.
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
