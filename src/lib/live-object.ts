/**
 * Shared mutable interaction store for the live 3D object.
 *
 * Like `world.ts`, this is a plain module-level object written by the DOM /
 * pointer handlers and read inside render loops. Nothing here triggers a React
 * render on a per-frame basis: subscribers are only notified when a discrete
 * state transition happens (hover / drag / pulse / focus / keyboard), which lets
 * the HUD readout and hotspot layer update without paying for a React render
 * every frame.
 */

import { gsap } from "@/lib/gsap";
import { clamp, damp, world } from "@/lib/world";

export type LiveVariant = "core" | "portal" | "nebula" | "horizon";
export type LiveStatus = "IDLE" | "HOVER" | "DRAG" | "PULSE";
export type LiveInputMode = "idle" | "pointer" | "keyboard";

export type LiveSnapshot = {
  status: LiveStatus;
  hovered: number;
  focused: number;
  dragging: boolean;
  pulseActive: boolean;
  input: LiveInputMode;
};

export type LiveObjectState = {
  dragging: boolean;
  /** Smoothed rotation actually applied by the renderer (radians). */
  rotX: number;
  rotY: number;
  /** Drag / keyboard / reset target rotation. */
  targetX: number;
  targetY: number;
  /** Angular velocity for inertia after release. */
  vx: number;
  vy: number;
  /** Persistent keyboard rotation offsets. */
  keyboardSpin: number;
  keyboardTilt: number;
  /** Piece id under the pointer (0 = none). 1 is the core, 2+ nodes. */
  hovered: number;
  /** Clicked/locked piece id (0 = none). Two-way link with hotspots. */
  focused: number;
  /** Smoothed hover energy, 0 → 1. */
  hover: number;
  /** GSAP-tweened pulse energy, 0 → 1 → 0. */
  pulse: number;
  pulseActive: boolean;
  input: LiveInputMode;
  status: LiveStatus;
};

export const liveObject: LiveObjectState = {
  dragging: false,
  rotX: 0,
  rotY: 0,
  targetX: 0,
  targetY: 0,
  vx: 0,
  vy: 0,
  keyboardSpin: 0,
  keyboardTilt: 0,
  hovered: 0,
  focused: 0,
  hover: 0,
  pulse: 0,
  pulseActive: false,
  input: "idle",
  status: "IDLE",
};

const listeners = new Set<(snapshot: LiveSnapshot) => void>();

let snapshot: LiveSnapshot = {
  status: "IDLE",
  hovered: 0,
  focused: 0,
  dragging: false,
  pulseActive: false,
  input: "idle",
};

let pulseTl: gsap.core.Timeline | null = null;

export function getLiveSnapshot(): LiveSnapshot {
  return snapshot;
}

export function subscribeLiveObject(listener: (snapshot: LiveSnapshot) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function deriveStatus(): LiveStatus {
  if (liveObject.pulseActive) return "PULSE";
  if (liveObject.dragging) return "DRAG";
  if (liveObject.hovered !== 0) return "HOVER";
  return "IDLE";
}

/** Publish a new snapshot only when something visible actually changed. */
function sync() {
  const status = deriveStatus();
  liveObject.status = status;
  if (
    snapshot.status === status &&
    snapshot.hovered === liveObject.hovered &&
    snapshot.focused === liveObject.focused &&
    snapshot.dragging === liveObject.dragging &&
    snapshot.pulseActive === liveObject.pulseActive &&
    snapshot.input === liveObject.input
  ) {
    return;
  }
  // The only allocation in the whole store, and only on discrete transitions.
  snapshot = {
    status,
    hovered: liveObject.hovered,
    focused: liveObject.focused,
    dragging: liveObject.dragging,
    pulseActive: liveObject.pulseActive,
    input: liveObject.input,
  };
  for (const listener of listeners) listener(snapshot);
}

export function setHover(id: number) {
  const next = id > 0 ? Math.round(id) : 0;
  if (liveObject.hovered === next) return;
  liveObject.hovered = next;
  if (next !== 0) liveObject.input = "pointer";
  sync();
}

/** Clear the locked/focused piece and release any hover preview. */
export function clearFocus() {
  const changed = liveObject.focused !== 0 || liveObject.hovered !== 0;
  if (!changed) return;
  liveObject.focused = 0;
  if (liveObject.hovered !== 0) liveObject.hovered = 0;
  sync();
}

/**
 * Focus/lock a piece (called by hotspot clicks and 3D node clicks). Selecting
 * the already-focused piece toggles it off; otherwise the piece is focused,
 * lit, and a pulse timeline fires.
 */
export function focusLivePiece(id: number) {
  const next = id > 0 ? Math.round(id) : 0;
  if (next === 0 || liveObject.focused === next) {
    clearFocus();
    return;
  }
  liveObject.focused = next;
  liveObject.hovered = next;
  liveObject.input = "pointer";
  sync();
  triggerPulse();
}

export function beginDrag() {
  liveObject.dragging = true;
  liveObject.vx = 0;
  liveObject.vy = 0;
  liveObject.input = "pointer";
  sync();
}

/** Apply a pointer drag delta (pixels) over `dt` seconds, for inertia. */
export function dragMove(dx: number, dy: number, dt: number) {
  const step = Math.max(dt, 0.008);
  const yaw = dx * 0.008;
  const pitch = dy * 0.006;
  liveObject.targetY += yaw;
  liveObject.targetX = clamp(liveObject.targetX + pitch, -1.05, 1.05);
  liveObject.vx = clamp(yaw / step, -5, 5);
  liveObject.vy = clamp(pitch / step, -5, 5);
}

export function endDrag() {
  if (!liveObject.dragging) return;
  liveObject.dragging = false;
  sync();
}

export function nudgeKeyboard(yaw: number, pitch: number) {
  liveObject.input = "keyboard";
  liveObject.keyboardSpin += yaw;
  liveObject.keyboardTilt = clamp(liveObject.keyboardTilt + pitch, -0.95, 0.95);
  sync();
}

/**
 * Fire a pulse: a GSAP timeline drives the single shared `pulse` value up to 1
 * and back down, so rings, nodes and the horizon all combine smoothly and the
 * release reverses naturally.
 */
export function triggerPulse() {
  if (typeof window === "undefined") return;
  pulseTl?.kill();
  liveObject.pulseActive = true;
  sync();

  const reduced = world.reduced;
  const tl = gsap.timeline({
    onComplete: () => {
      liveObject.pulse = 0;
      liveObject.pulseActive = false;
      pulseTl = null;
      sync();
    },
  });
  tl.to(liveObject, {
    pulse: 1,
    duration: reduced ? 0.08 : 0.34,
    ease: reduced ? "none" : "power3.out",
  });
  tl.to(liveObject, {
    pulse: 0,
    duration: reduced ? 0.16 : 1.05,
    ease: reduced ? "none" : "power2.inOut",
  });
  pulseTl = tl;
}

/** Ease the orbit back to its composed pose; keeps the pulse timeline safe. */
export function resetLiveObject() {
  if (typeof window === "undefined") return;
  pulseTl?.kill();
  pulseTl = null;
  liveObject.pulse = 0;
  liveObject.pulseActive = false;
  liveObject.vx = 0;
  liveObject.vy = 0;
  liveObject.keyboardSpin = 0;
  liveObject.keyboardTilt = 0;
  liveObject.hovered = 0;
  liveObject.focused = 0;
  if (world.reduced) {
    liveObject.rotX = 0;
    liveObject.rotY = 0;
    liveObject.targetX = 0;
    liveObject.targetY = 0;
    liveObject.hover = 0;
  } else {
    gsap.to(liveObject, { targetX: 0, targetY: 0, duration: 0.7, ease: "power3.out" });
  }
  sync();
}

/** Hard reset used when a stage unmounts so the next instance starts clean. */
export function clearLiveObject() {
  pulseTl?.kill();
  pulseTl = null;
  liveObject.dragging = false;
  liveObject.rotX = 0;
  liveObject.rotY = 0;
  liveObject.targetX = 0;
  liveObject.targetY = 0;
  liveObject.vx = 0;
  liveObject.vy = 0;
  liveObject.keyboardSpin = 0;
  liveObject.keyboardTilt = 0;
  liveObject.hovered = 0;
  liveObject.focused = 0;
  liveObject.hover = 0;
  liveObject.pulse = 0;
  liveObject.pulseActive = false;
  liveObject.input = "idle";
  sync();
}

/**
 * Advance inertia, damping and hover smoothing. Allocation-free and shared by
 * both the WebGL and CSS-3D render loops.
 */
export function stepLiveObject(delta: number, reduced: boolean) {
  const dt = delta > 0.1 ? 0.1 : delta < 0 ? 0 : delta;
  const s = liveObject;

  if (reduced) {
    s.vx = 0;
    s.vy = 0;
    s.targetX = clamp(s.targetX, -1.05, 1.05);
    s.rotY = s.targetY + s.keyboardSpin;
    s.rotX = clamp(s.targetX + s.keyboardTilt, -1.05, 1.05);
    s.hover = s.hovered !== 0 ? 1 : 0;
    return;
  }

  if (!s.dragging) {
    s.targetY += s.vx * dt;
    s.targetX = clamp(s.targetX + s.vy * dt, -1.05, 1.05);
    const decay = Math.exp(-2.6 * dt);
    s.vx *= decay;
    s.vy *= decay;
    if (Math.abs(s.vx) < 0.002) s.vx = 0;
    if (Math.abs(s.vy) < 0.002) s.vy = 0;
  }

  const yaw = s.targetY + s.keyboardSpin;
  const pitch = clamp(s.targetX + s.keyboardTilt, -1.05, 1.05);
  s.rotY = damp(s.rotY, yaw, 11, dt);
  s.rotX = damp(s.rotX, pitch, 11, dt);
  s.hover = damp(s.hover, s.hovered !== 0 ? 1 : 0, 13, dt);
}
