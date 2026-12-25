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

/** Read-only snapshot for components that need a value on mount only. */
export function worldSnapshot() {
  return { quality: world.quality, reduced: world.reduced, t: world.t };
}
