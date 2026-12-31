import {
  dragExceedsThreshold,
  orbitFromDrag,
  pointerNdc,
  rotationFromDrag,
  type MissionRotation,
} from "./mission.ts";

/**
 * The persistent world's interactive objects. IDs are application identifiers,
 * never translated labels, and each one has a real home-page chapter anchor.
 */
export const UNIVERSE_OBJECTS = [
  { id: "origin", chapterId: "origin", index: 0, radius: 2.8, color: "#67e8f9" },
  { id: "problem", chapterId: "problem", index: 1, radius: 3.8, color: "#fb7185" },
  { id: "solution", chapterId: "solution", index: 2, radius: 4.1, color: "#67e8f9" },
  { id: "ecosystem", chapterId: "ecosystem", index: 3, radius: 4.5, color: "#fbbf24" },
  { id: "ai-core", chapterId: "ai-core", index: 4, radius: 3.9, color: "#c4b5fd" },
  { id: "contact", chapterId: "contact", index: 5, radius: 4.2, color: "#67e8f9" },
] as const;

export type UniverseId = (typeof UNIVERSE_OBJECTS)[number]["id"];
export type UniverseRotation = MissionRotation;

export type UniverseState = {
  selected: UniverseId;
  hovered: UniverseId | null;
  rotations: Record<UniverseId, UniverseRotation>;
  orbit: UniverseRotation;
  dragging: boolean;
  active: UniverseId | null;
  scanning: boolean;
  scanToken: number;
};

export const INITIAL_UNIVERSE_ROTATIONS: Record<UniverseId, UniverseRotation> = {
  origin: { x: -0.12, y: 0.35 },
  problem: { x: 0.12, y: -0.28 },
  solution: { x: -0.18, y: 0.32 },
  ecosystem: { x: 0.16, y: -0.22 },
  "ai-core": { x: -0.14, y: 0.26 },
  contact: { x: 0.1, y: -0.3 },
};

export const INITIAL_UNIVERSE_ORBIT: UniverseRotation = { x: 0, y: 0 };

export const SERVER_UNIVERSE_STATE: UniverseState = {
  selected: "origin",
  hovered: null,
  rotations: INITIAL_UNIVERSE_ROTATIONS,
  orbit: INITIAL_UNIVERSE_ORBIT,
  dragging: false,
  active: null,
  scanning: false,
  scanToken: 0,
};

let state: UniverseState = SERVER_UNIVERSE_STATE;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function update(patch: Partial<UniverseState>, notify = true) {
  state = { ...state, ...patch };
  if (notify) emit();
}

export function getUniverseState(): UniverseState {
  return state;
}

export function getServerUniverseState(): UniverseState {
  return SERVER_UNIVERSE_STATE;
}

export function subscribeUniverse(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isUniverseId(value: unknown): value is UniverseId {
  return typeof value === "string" && UNIVERSE_OBJECTS.some((object) => object.id === value);
}

export function universeObject(id: UniverseId) {
  return UNIVERSE_OBJECTS.find((object) => object.id === id)!;
}

export function nextUniverseId(current: UniverseId, direction: 1 | -1): UniverseId {
  const index = UNIVERSE_OBJECTS.findIndex((object) => object.id === current);
  const next = (index + direction + UNIVERSE_OBJECTS.length) % UNIVERSE_OBJECTS.length;
  return UNIVERSE_OBJECTS[next].id;
}

export function selectUniverse(id: UniverseId) {
  if (!isUniverseId(id)) return;
  update({ selected: id, scanning: false });
}

export function hoverUniverse(id: UniverseId | null) {
  if (state.hovered === id) return;
  update({ hovered: id });
}

export function setUniverseRotation(id: UniverseId, rotation: UniverseRotation, notify = true) {
  update({ rotations: { ...state.rotations, [id]: { ...rotation } } }, notify);
}

export function rotateUniverse(id: UniverseId, dx: number, dy: number) {
  setUniverseRotation(id, rotationFromDrag(state.rotations[id], dx, dy));
}

export function setUniverseOrbit(orbit: UniverseRotation, notify = true) {
  update({ orbit: { ...orbit } }, notify);
}

export function orbitUniverse(dx: number, dy: number) {
  setUniverseOrbit(orbitFromDrag(state.orbit, dx, dy));
}

export function setUniverseDrag(dragging: boolean, active: UniverseId | null = null, notify = true) {
  update({ dragging, active }, notify);
}

export function scanUniverse() {
  update({ scanning: true, scanToken: state.scanToken + 1, dragging: false, active: null });
}

export function finishUniverseScan() {
  if (!state.scanning) return;
  update({ scanning: false });
}

export function resetUniverse() {
  update({
    rotations: { ...INITIAL_UNIVERSE_ROTATIONS },
    orbit: { ...INITIAL_UNIVERSE_ORBIT },
    dragging: false,
    active: null,
    scanning: false,
    hovered: null,
  });
}

// Re-export the gesture primitives so the scene, fallback, and tests use one
// implementation rather than subtly different drag thresholds or NDC math.
export { dragExceedsThreshold, orbitFromDrag, pointerNdc, rotationFromDrag };
export type { MissionRotation };
