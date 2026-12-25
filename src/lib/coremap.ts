/**
 * Core-problem mind map geometry.
 *
 * Three coordinate systems live here, all pure so they can be reasoned about and
 * tested without a browser:
 *
 *  • the **3D** constellation — four satellites on a tilted ring around the core,
 *    in three.js world units (`ringPoint`, `rotateY`), plus the yaw that brings a
 *    given satellite to the front of the stage (`focusYaw`);
 *  • the **fallback** wires — card corners and hub targets as SVG paths in a
 *    0–100 box, for the no-WebGL layout (`wirePath`, `WIRES`).
 *
 * Keeping the numbers out of the components means the constellation cannot drift
 * away from the cards when the copy grows or the stage is resized.
 */

export type Vec3 = readonly [number, number, number];
export type Point2 = readonly [number, number];

/** Ring that the satellites orbit on, in three.js units. */
export const CORE_RING = { radius: 1.55, tilt: 0.42, count: 4 } as const;

/** Centre of the constellation. */
export const CORE_HUB: Vec3 = [0, 0, 0];

/** Yaw that puts the four satellites on the four diagonals, matching the cards. */
export const DEFAULT_YAW = Math.PI / 4;

/** How far the rig may be dragged, in radians. */
export const ORBIT_LIMITS = { pitch: 0.55, yaw: Math.PI } as const;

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

/** Rotate a point about the Y axis — how the rig turns under a drag. */
export function rotateY(point: Vec3, yaw: number): Vec3 {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return [round(point[0] * cos + point[2] * sin), point[1], round(-point[0] * sin + point[2] * cos)];
}

/** Where a satellite sits on the ring, before the rig is turned. */
export function nodeAngle(index: number, count: number = CORE_RING.count): number {
  return (index / count) * Math.PI * 2 - Math.PI / 2;
}

/**
 * The yaw that brings satellite `index` to the front of the stage (the camera
 * side of the ring), which is what "focus this problem" means.
 */
export function focusYaw(
  index: number,
  side: "left" | "right" = "right",
  count: number = CORE_RING.count,
): number {
  // Rotating the rig by φ adds φ to a satellite's own angle α (measured from the
  // camera side of the ring). Focusing swings node i edge-on to the side its own
  // card sits on: α' = ±π/2, so φ = θ_i for the right and θ_i − π for the left.
  // Edge-on matters — swung to the front the node would sit underneath the hub
  // badge, and the branch would be foreshortened out of sight.
  return nodeAngle(index, count) - (side === "left" ? Math.PI : 0);
}

export const CARD_ANCHORS: readonly Point2[] = [
  [24, 26],
  [76, 26],
  [24, 74],
  [76, 74],
] as const;

/** Where each fallback wire meets the hub, just outside the badge. */
export const HUB_TARGETS: readonly Point2[] = [
  [46, 46],
  [54, 46],
  [46, 54],
  [54, 54],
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
