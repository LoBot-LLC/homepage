/**
 * The single source of truth for the WebGL world.
 *
 * The DOM (scroll, pointer, route) writes into this object. The render loop reads
 * it inside `useFrame`. Nothing in here triggers a React render, which keeps the
 * scroll interaction loop allocation-free and well under one frame budget.
 */

export const CHAPTERS = ["origin", "fracture", "lattice", "monolith", "neural", "portal"] as const;
export type ChapterName = (typeof CHAPTERS)[number];
export const LAST_CHAPTER = CHAPTERS.length - 1;

export type Quality = "high" | "low";
export type RenderMode = "webgl" | "lite" | "dom";

type WorldState = {
  /** Journey position along the camera spline, 0 → 5 (fractional). */
  t: number;
  /** Smoothed journey position actually used by the renderer. */
  ts: number;
  /** Scroll velocity in "chapters per frame" — used for FOV / streak kicks. */
  velocity: number;
  /** Pointer in normalised device coords (-1 → 1), raw + smoothed. */
  px: number;
  py: number;
  sx: number;
  sy: number;
  /** Whole-document scroll progress 0 → 1. */
  docProgress: number;
  scrollY: number;
  /** Chapter progress accumulated by ScrollTrigger instances (home page). */
  chapterProgress: number[];
  /** Continuous sum of `chapterProgress`. */
  chapterSum: number;
  /** Fixed zone target for sub-pages (0 → 5). */
  routeZone: number | null;
  route: string;
  theme: "dark" | "light";
  reduced: boolean;
  quality: Quality;
  /** Which rendering path is live right now. */
  mode: RenderMode;
  /** Nearest integer chapter, updated by polling triggers (used by the rail). */
  active: number;
  mounted: boolean;
  /** Set by the canvas once the first frame has been drawn. */
  firstFrame: boolean;
  /** Click-triggered energy impulse, 1 → 0 (decays via GSAP or damping). */
  pulse: number;
  /** Smoothed hover charge 0 → 1 while the pointer rests on an interactive object. */
  hover: number;
  /** Stable id of the interactive object currently under the pointer. */
  interactTarget: string | null;
  /** Pointer-drag rotation accumulated by the CSS-3D fallback rig. */
  dragSpinX: number;
  dragSpinY: number;
  /**
   * User drag-orbit around the spline look-at target (radians). The
   * InteractionRig writes the target + release velocity; CameraRig damps,
   * integrates the inertia and composes the offset around the target.
   */
  orbitX: number;
  orbitY: number;
  /** Release inertia in rad/s, decaying exponentially in the rig. */
  orbitVX: number;
  orbitVY: number;
  /** True while a drag is physically held down (inertia integration pauses). */
  orbitHold: boolean;
  /** Focused zone index 0..5, or -1 when nothing is focused. */
  zoneFocus: number;
  /**
   * Soft-highlighted zone from the zone↔section pairing engine, or -1 when
   * no section is current. Purely cosmetic (marker/mesh brightening) —
   * unlike `zoneFocus` it never moves the camera.
   */
  zoneHighlight: number;
};

export const world: WorldState = {
  t: 0,
  ts: 0,
  velocity: 0,
  px: 0,
  py: 0,
  sx: 0,
  sy: 0,
  docProgress: 0,
  scrollY: 0,
  chapterProgress: [0, 0, 0, 0, 0, 0],
  chapterSum: 0,
  routeZone: null,
  route: "/",
  theme: "dark",
  reduced: false,
  quality: "high",
  mode: "dom",
  active: 0,
  mounted: false,
  firstFrame: false,
  pulse: 0,
  hover: 0,
  interactTarget: null,
  dragSpinX: 0,
  dragSpinY: 0,
  orbitX: 0,
  orbitY: 0,
  orbitVX: 0,
  orbitVY: 0,
  orbitHold: false,
  zoneFocus: -1,
  zoneHighlight: -1,
};

if (typeof window !== "undefined") {
  // Resolve environment flags at module load so effects (Lenis, GSAP) read the
  // real values on their very first run rather than after a paint.
  world.reduced = prefersReducedMotion();
  world.quality = detectQuality();
}

export const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, lambda: number, delta: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * Math.min(delta, 0.1)));

export const mapRange = (value: number, inMin: number, inMax: number, outMin: number, outMax: number) => {
  if (inMax === inMin) return outMin;
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
};

/** 0 → 1 → 0 bell curve around a chapter index, useful for per-zone intensity. */
export const focusOn = (t: number, index: number, falloff = 0.85) =>
  clamp(1 - Math.abs(t - index) / falloff);

/** Pitch limit for the drag-orbit: enough to look up/down, never to flip. */
export const MAX_ORBIT_PITCH = 0.5;

/**
 * Ease the drag-orbit back to the composed spline pose. Exported for UI
 * (a "re-center the view" control) and used on chapter boundaries; the rig
 * still smooths whatever is left in `orbitX/orbitY`, so this never snaps.
 */
export function resetOrbit(): void {
  world.orbitX = 0;
  world.orbitY = 0;
  world.orbitVX = 0;
  world.orbitVY = 0;
}

export function detectQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 900;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
  return coarse || small || weak ? "low" : "high";
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Trigger a shared interaction impulse (click/tap on a live object). The value
 * only rises, so rapid clicks cannot shorten an in-flight decay, and reduced
 * motion keeps the composed static pose.
 */
export function interactPulse(strength = 1): void {
  if (world.reduced) return;
  const next = clamp(strength);
  if (next > world.pulse) world.pulse = next;
}

/** Read-only snapshot for components that need a value on mount only. */
export function worldSnapshot() {
  return { quality: world.quality, reduced: world.reduced, t: world.t };
}
