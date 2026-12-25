import * as THREE from "three";

/** Deterministic PRNG (mulberry32) so procedural scenes are stable across renders. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, delta: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * delta));
}

export type ScenePalette = {
  dark: boolean;
  star: number;
  starOpacity: number;
  node: number;
  nodeOpacity: number;
  line: number;
  lineOpacity: number;
  wire: number;
  wireOpacity: number;
};

/** Shared teal / slate palette for the global background scene. */
export function worldPalette(dark: boolean): ScenePalette {
  return dark
    ? {
        dark: true,
        star: 0x99f6e4,
        starOpacity: 0.55,
        node: 0x5eead4,
        nodeOpacity: 0.9,
        line: 0x2dd4bf,
        lineOpacity: 0.26,
        wire: 0x2dd4bf,
        wireOpacity: 0.24,
      }
    : {
        dark: false,
        star: 0x0d9488,
        starOpacity: 0.3,
        node: 0x14b8a6,
        nodeOpacity: 0.65,
        line: 0x14b8a6,
        lineOpacity: 0.18,
        wire: 0x0f766e,
        wireOpacity: 0.16,
      };
}

/** Traverse a scene and dispose every geometry / material it owns. */
export function disposeObjectResources(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      mesh.geometry.dispose();
    }
    const material = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(material)) {
      material.forEach((m) => m.dispose?.());
    } else if (material) {
      material.dispose?.();
    }
  });
}

/** Observe light/dark theme class changes on <html>. Returns a disconnect function. */
export function observeTheme(onChange: () => void): () => void {
  if (typeof MutationObserver === "undefined") return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
