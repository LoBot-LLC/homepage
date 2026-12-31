/**
 * Shared mission-console model.
 *
 * The WebGL scene and the CSS-3D fallback deliberately consume this file rather
 * than keeping separate copies of object IDs or gesture math. A mission ID is a
 * stable application identifier: translated labels never become selection keys.
 */

export const MISSION_IDS = ["origin", "oil", "power", "water", "ai"] as const;
export type MissionId = (typeof MISSION_IDS)[number];

export type MissionRotation = {
  x: number;
  y: number;
};

export type MissionDrag =
  | {
      pointerId: number;
      mode: "object";
      missionId: MissionId;
      startX: number;
      startY: number;
      startRotation: MissionRotation;
      currentRotation: MissionRotation;
      moved: boolean;
    }
  | {
      pointerId: number;
      mode: "orbit";
      startX: number;
      startY: number;
      startOrbit: MissionRotation;
      currentOrbit: MissionRotation;
      moved: boolean;
    }
  | null;

export type MissionInteraction = {
  drag: MissionDrag;
  orbit: MissionRotation;
  hovered: MissionId | null;
};

export type MissionScan = {
  id: MissionId;
  token: number;
};

export type MissionLayout = {
  position: readonly [number, number, number];
  color: string;
  radius: number;
  speed: number;
  css: {
    left: string;
    top: string;
    depth: number;
  };
};

/** Positions are in the console's Three.js world, not in page scroll space. */
export const MISSION_LAYOUT: Record<MissionId, MissionLayout> = {
  origin: {
    position: [0, 0.15, 0],
    color: "#67e8f9",
    radius: 0.82,
    speed: 0.16,
    css: { left: "50%", top: "50%", depth: 90 },
  },
  oil: {
    position: [-2.35, 0.85, 0.15],
    color: "#fbbf24",
    radius: 0.58,
    speed: 0.22,
    css: { left: "19%", top: "27%", depth: 35 },
  },
  power: {
    position: [2.35, 0.85, 0.1],
    color: "#22d3ee",
    radius: 0.62,
    speed: -0.2,
    css: { left: "81%", top: "27%", depth: 35 },
  },
  water: {
    position: [-1.65, -1.45, 0.35],
    color: "#60a5fa",
    radius: 0.6,
    speed: 0.18,
    css: { left: "27%", top: "77%", depth: 10 },
  },
  ai: {
    position: [1.65, -1.45, 0.35],
    color: "#c4b5fd",
    radius: 0.58,
    speed: -0.24,
    css: { left: "73%", top: "77%", depth: 10 },
  },
};

export const INITIAL_MISSION_ROTATIONS: Record<MissionId, MissionRotation> = {
  origin: { x: -0.12, y: 0.35 },
  oil: { x: 0.18, y: -0.35 },
  power: { x: -0.2, y: 0.4 },
  water: { x: 0.12, y: -0.25 },
  ai: { x: -0.15, y: 0.3 },
};

export const INITIAL_MISSION_ORBIT: MissionRotation = { x: -0.12, y: 0.28 };
export const DRAG_THRESHOLD_PX = 6;
export const ROTATION_SENSITIVITY = 0.008;
export const ORBIT_PITCH_LIMIT = 0.85;

export function isMissionId(value: unknown): value is MissionId {
  return typeof value === "string" && (MISSION_IDS as readonly string[]).includes(value);
}

export function missionIndex(id: MissionId): number {
  return MISSION_IDS.indexOf(id);
}

export function nextMissionId(current: MissionId, direction: 1 | -1): MissionId {
  const index = missionIndex(current);
  const next = (index + direction + MISSION_IDS.length) % MISSION_IDS.length;
  return MISSION_IDS[next];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Convert a client coordinate using the canvas's actual rectangle. R3F uses the
 * same convention for its own raycaster; this helper is used by the explicit
 * native picking controller and is also useful for non-R3F fallbacks.
 */
export function pointerNdc(
  clientX: number,
  clientY: number,
  rectangle: Pick<DOMRect, "left" | "top" | "width" | "height">,
): { x: number; y: number } | null {
  if (rectangle.width <= 0 || rectangle.height <= 0) return null;
  return {
    x: (2 * (clientX - rectangle.left)) / rectangle.width - 1,
    y: 1 - (2 * (clientY - rectangle.top)) / rectangle.height,
  };
}

export function dragExceedsThreshold(
  startX: number,
  startY: number,
  clientX: number,
  clientY: number,
  threshold = DRAG_THRESHOLD_PX,
): boolean {
  return Math.hypot(clientX - startX, clientY - startY) > threshold;
}

/** Rotate around the object's local axes, with a bounded pitch for readability. */
export function rotationFromDrag(
  start: MissionRotation,
  dx: number,
  dy: number,
  sensitivity = ROTATION_SENSITIVITY,
): MissionRotation {
  return {
    x: clamp(start.x + dy * sensitivity, -Math.PI, Math.PI),
    y: start.y + dx * sensitivity,
  };
}

/** Orbit the whole constellation without allowing the camera to flip over. */
export function orbitFromDrag(
  start: MissionRotation,
  dx: number,
  dy: number,
  sensitivity = ROTATION_SENSITIVITY,
): MissionRotation {
  const next = rotationFromDrag(start, dx, dy, sensitivity);
  return { x: clamp(next.x, -ORBIT_PITCH_LIMIT, ORBIT_PITCH_LIMIT), y: next.y };
}

export function createMissionInteraction(): MissionInteraction {
  return {
    drag: null,
    orbit: { ...INITIAL_MISSION_ORBIT },
    hovered: null,
  };
}

/**
 * Deterministic, explicitly simulated telemetry for the console HUD. These
 * values are not represented as market quotes; scanning simply changes the
 * local inspection state and makes the interaction visible without a backend.
 */
export function missionReading(
  id: MissionId,
  scanCount: number,
  units: Partial<Record<MissionId, string | { unit: string }>> = {},
): { value: string; unit: string } {
  const readings: Record<MissionId, { value: number; unit: string; digits: number }> = {
    origin: { value: 10 + scanCount * 0.25, unit: "years", digits: scanCount ? 2 : 0 },
    oil: { value: 78.6 + scanCount * 0.35, unit: "USD/bbl", digits: 1 },
    power: { value: 0.184 + scanCount * 0.002, unit: "USD/kWh", digits: 3 },
    water: { value: 1.42 + scanCount * 0.01, unit: "USD/m³", digits: 2 },
    ai: { value: 8 + scanCount, unit: "factors", digits: 0 },
  };
  const reading = readings[id];
  const localizedUnit = units[id];
  return {
    value: reading.value.toFixed(reading.digits),
    unit: typeof localizedUnit === "string" ? localizedUnit : localizedUnit?.unit ?? reading.unit,
  };
}
