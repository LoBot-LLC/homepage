/**
 * Core-problem mind map geometry.
 *
 * Two coordinate systems live here, both pure so they can be reasoned about and
 * tested without a browser:
 *
 *  • the **3D** hub graph — four satellites on a tilted ring around the core,
 *    in three.js world units (`ringPoint`);
 *  • the **2D** tether layer — SVG wires in a 0–100 box that connect each card
 *    to the hub, stretched over the HTML grid with `preserveAspectRatio="none"`
 *    (`wirePath`, `WIRES`).
 *
 * Keeping the numbers out of the components means the map cannot drift out of
 * alignment when a card's copy grows: the wires are anchored on the grid cells
 * and disappear under the opaque cards and the hub badge anyway.
 */

export type Vec3 = readonly [number, number, number];
export type Point2 = readonly [number, number];

/** Ring that the satellites orbit on, in three.js units. */
export const CORE_RING = { radius: 1.05, tilt: 0.52, count: 4 } as const;

/** Centre of the hub graph. */
export const CORE_HUB: Vec3 = [0, 0, 0];

/**
 * A satellite position on the tilted ring. Index 0 sits at twelve o'clock and
 * the rest follow clockwise, so card order and node order match in every locale.
 */
export function ringPoint(
  index: number,
  count: number = CORE_RING.count,
  radius: number = CORE_RING.radius,
): Vec3 {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  // Tilt about X so the ring reads as an ellipse rather than a flat line.
  const y = -z * Math.sin(CORE_RING.tilt);
  const zTilted = z * Math.cos(CORE_RING.tilt);
  return [round(x), round(y), round(zTilted)];
}

/** A point inside each card, in the 0–100 tether box. The wires are hidden
 *  under the opaque cards until they leave the card edge, so the only visible
 *  part is the tether between the card and the hub. */
export const CARD_ANCHORS: readonly Point2[] = [
  [22, 24],
  [78, 24],
  [22, 76],
  [78, 76],
] as const;

/** Where each wire meets the hub, just outside the badge. */
export const HUB_TARGETS: readonly Point2[] = [
  [47.5, 47],
  [52.5, 47],
  [47.5, 53],
  [52.5, 53],
] as const;

/** A smooth S-curve between two points in the 0–100 box. */
export function wirePath(from: Point2, to: Point2): string {
  const [ax, ay] = from;
  const [bx, by] = to;
  const midX = round(ax + (bx - ax) * 0.5);
  const c1y = round(ay + (by - ay) * 0.18);
  const c2y = round(by - (by - ay) * 0.18);
  return `M${round(ax)} ${round(ay)} C ${midX} ${c1y}, ${midX} ${c2y}, ${round(bx)} ${round(by)}`;
}

/** Four wires, one per core problem, in card order. */
export const WIRES: readonly string[] = CARD_ANCHORS.map((anchor, index) =>
  wirePath(anchor, HUB_TARGETS[index]),
);

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
