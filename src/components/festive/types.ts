/**
 * Shared contract between the festive renderer and each seasonal 3D / 2D scene.
 * Scenes are imperative, frame-driven and fully disposable so switching themes
 * never leaks GPU buffers, listeners or GSAP tweens.
 */

export type PointerState = {
  /** Normalised device coordinates, -1..1, with y pointing up. */
  x: number;
  y: number;
  /** Smoothed pointer velocity, used for interactive sway/scatter. */
  vx: number;
  vy: number;
  down: boolean;
};

export type SceneConfig = {
  width: number;
  height: number;
  dpr: number;
  reduced: boolean;
  /** Animated 0→1 by GSAP on mount for a choreographed entrance. */
  entrance: { value: number };
};

export type FestiveSceneHandle = {
  /** Advance every animated element. `dt` is clamped to <= 0.05 seconds. */
  update: (dt: number, elapsed: number, pointer: PointerState) => void;
  /** Interactive themed reaction at a normalised stage position (-1..1). */
  burst: (nx: number, ny: number) => void;
  /** Resize the backing buffer and projection without remounting the scene. */
  resize: (width: number, height: number, dpr: number) => void;
  /** Dispose geometries, materials, textures and GSAP tweens. */
  dispose: () => void;
};
