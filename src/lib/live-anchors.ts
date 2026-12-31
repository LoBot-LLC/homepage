/**
 * Shared mutable projection store for 3D-anchored floating hotspots.
 *
 * The WebGL scene (or the CSS-3D fallback) writes the screen-space position of
 * each interactive anchor every frame: normalized stage coordinates (0..1),
 * a depth scale and an opacity/visibility pair. The DOM hotspot layer reads
 * this store inside its own requestAnimationFrame loop and writes transforms
 * directly to the marker elements — no React render per frame, no allocations
 * in the writer beyond a handful of numbers.
 *
 * Piece ids are shared with the 3D scene and the interaction store:
 *   2 = Brent Oil     3 = Electricity     4 = Water     5 = AI Core
 * (1 is the composed core in the legacy core/portal variants.)
 */

export type LiveAnchor = {
  piece: number;
  /** Normalized stage coordinate 0..1 (already clamped inside the stage). */
  x: number;
  y: number;
  /** Perspective/depth scale factor (1 = neutral). */
  scale: number;
  /** Edge/behind fade 0..1. */
  opacity: number;
  /** False when the anchor is behind the camera or effectively off stage. */
  visible: boolean;
};

/** Pieces 2..7 are tracked; the Signal Horizon scene uses 2..5. */
export const LIVE_ANCHOR_MAX = 7;

export const liveAnchors: LiveAnchor[] = Array.from({ length: LIVE_ANCHOR_MAX - 1 }, (_, i) => ({
  piece: i + 2,
  x: 0.5,
  y: 0.5,
  scale: 1,
  opacity: 0,
  visible: false,
}));

export function getLiveAnchor(piece: number): LiveAnchor | undefined {
  const index = Math.round(piece) - 2;
  if (index < 0 || index >= liveAnchors.length) return undefined;
  return liveAnchors[index];
}

/**
 * Allocation-free per-frame writer used by both renderers. `x`/`y` are expected
 * to already be clamped into the 0..1 stage rectangle.
 */
export function writeLiveAnchor(
  piece: number,
  x: number,
  y: number,
  scale: number,
  opacity: number,
  visible: boolean,
) {
  const index = Math.round(piece) - 2;
  if (index < 0 || index >= liveAnchors.length) return;
  const anchor = liveAnchors[index];
  anchor.piece = piece;
  anchor.x = x;
  anchor.y = y;
  anchor.scale = scale;
  anchor.opacity = opacity;
  anchor.visible = visible;
}

export function resetLiveAnchors() {
  for (let i = 0; i < liveAnchors.length; i += 1) {
    const anchor = liveAnchors[i];
    anchor.x = 0.5;
    anchor.y = 0.5;
    anchor.scale = 1;
    anchor.opacity = 0;
    anchor.visible = false;
  }
}

export type ProjectedPoint = {
  /** Screen-space pixels relative to the stage origin. */
  x: number;
  y: number;
  /** Camera-space depth after rotation (positive = toward the viewer). */
  z: number;
  /** Perspective scale factor. */
  scale: number;
};

const DEG = Math.PI / 180;

/**
 * CSS-3D fallback projection. Mirrors the CSS rig transform
 * `perspective(900px) rotateX(-rotX · 30deg) rotateY(rotY · 44deg)` around the
 * rig centre, using local rig coordinates normalized to the rig radius. The
 * caller passes a reused `out` object so the frame loop stays allocation-free.
 */
export function projectRigPoint(
  lx: number,
  ly: number,
  lz: number,
  rotX: number,
  rotY: number,
  radius: number,
  perspective: number,
  cx: number,
  cy: number,
  out: ProjectedPoint,
) {
  const rx = -rotX * 30 * DEG;
  const ry = rotY * 44 * DEG;
  const px = lx * radius;
  const py = ly * radius;
  const pz = lz * radius;

  // rotateY then rotateX (CSS transform list applies right-to-left).
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = px * cosY + pz * sinY;
  const z1 = -px * sinY + pz * cosY;
  const y1 = py;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;

  const denom = Math.max(120, perspective - z2);
  const scale = perspective / denom;
  out.x = cx + x1 * scale;
  out.y = cy + y2 * scale;
  out.z = z2;
  out.scale = scale;
}

/**
 * Convert a projected screen pixel position into the shared normalized anchor
 * state, clamping to the stage and fading near the edges. Shared by the DOM
 * fallback and usable by any 2D renderer; the WebGL scene has its own
 * camera-projection equivalent in `LiveObjectScene.tsx`.
 */
export function writeStageAnchorFromPixels(
  piece: number,
  px: number,
  py: number,
  stageW: number,
  stageH: number,
  scale: number,
  inFront: boolean,
  out?: ProjectedPoint,
) {
  if (stageW <= 0 || stageH <= 0) {
    writeLiveAnchor(piece, 0.5, 0.5, 1, 0, false);
    return;
  }
  const nx = px / stageW;
  const ny = py / stageH;
  const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
  const opacity = inFront ? Math.min(1, Math.max(0, edge / 0.14)) : 0;
  const cx = Math.min(0.945, Math.max(0.055, nx));
  const cy = Math.min(0.92, Math.max(0.08, ny));
  writeLiveAnchor(piece, cx, cy, scale, opacity, inFront && edge > -0.12);
  if (out) {
    out.x = cx;
    out.y = cy;
  }
}
