/**
 * Shared mutable projection store for the six world zones.
 *
 * The WebGL scene projects each zone's world position through the camera every
 * frame (`Vector3.project`, behind-camera detection via the camera-forward dot,
 * edge clamp/fade, depth scale from distance) and writes the result here. Any
 * DOM layer — a zone "instrument" button, a label, a HUD tile — reads this
 * store inside its own rAF loop and transforms itself to the projected anchor,
 * so a DOM control can sit exactly on top of its 3D zone without a React
 * render per frame and without any allocation in the writer.
 *
 * Shape and conventions mirror `live-anchors.ts` (the LiveObject hotspots),
 * with zone indices 0..5 instead of piece ids 2..7.
 */

import { world } from "@/lib/world";

export type WorldZoneAnchor = {
  /** Zone index 0..5 — also the chapter index and the `ZONE_POSITIONS` row. */
  zone: number;
  /** Normalized stage coordinate 0..1 (already clamped inside the stage). */
  x: number;
  y: number;
  /** Perspective/depth scale factor (1 = neutral, nearer zones are larger). */
  scale: number;
  /** Edge/behind fade 0..1. */
  opacity: number;
  /** False when the anchor is behind the camera or effectively off stage. */
  visible: boolean;
};

export const WORLD_ZONE_COUNT = 6;

/** Focus sentinel: no zone is focused. */
export const WORLD_ZONE_NONE = -1;

export const worldZoneAnchors: WorldZoneAnchor[] = Array.from({ length: WORLD_ZONE_COUNT }, (_, i) => ({
  zone: i,
  x: 0.5,
  y: 0.5,
  scale: 1,
  opacity: 0,
  visible: false,
}));

export function getWorldZoneAnchor(zone: number): WorldZoneAnchor | undefined {
  const index = Math.round(zone);
  if (index < 0 || index >= WORLD_ZONE_COUNT) return undefined;
  return worldZoneAnchors[index];
}

/**
 * Allocation-free per-frame writer used by the WebGL scene. `x`/`y` are
 * expected to already be clamped into the 0..1 stage rectangle.
 */
export function writeWorldZoneAnchor(
  zone: number,
  x: number,
  y: number,
  scale: number,
  opacity: number,
  visible: boolean,
) {
  const index = Math.round(zone);
  if (index < 0 || index >= WORLD_ZONE_COUNT) return;
  const anchor = worldZoneAnchors[index];
  anchor.x = x;
  anchor.y = y;
  anchor.scale = scale;
  anchor.opacity = opacity;
  anchor.visible = visible;
}

export function resetWorldZoneAnchors() {
  for (let i = 0; i < worldZoneAnchors.length; i += 1) {
    const anchor = worldZoneAnchors[i];
    anchor.x = 0.5;
    anchor.y = 0.5;
    anchor.scale = 1;
    anchor.opacity = 0;
    anchor.visible = false;
  }
}

/**
 * The currently focused zone: 0..5, or -1 when nothing is focused. A thin
 * read-only accessor over `world.zoneFocus` so consumers never import the
 * mutable store just to read one number.
 */
export function worldZoneFocus(): number {
  return world.zoneFocus;
}

/**
 * Focus a zone (0..5). Writes the integer index into `world.zoneFocus`; the
 * camera rig eases its dolly/look-at weight in from there (damped, and a
 * hard snap under reduced motion — no tween runs on the index itself).
 */
export function focusWorldZone(zone: number): void {
  const index = Math.round(zone);
  if (index < 0 || index >= WORLD_ZONE_COUNT) return;
  world.zoneFocus = index;
}

/** Clear the focused zone (clicking empty space, Escape, leaving a page). */
export function clearWorldZoneFocus(): void {
  world.zoneFocus = WORLD_ZONE_NONE;
}
