/**
 * `<ThreeStage>` — reusable Three.js canvas stage.
 *
 * Import: `import { ThreeStage, type ThreeStageContext, type ThreeStageSetup } from "@/components/three/ThreeStage";`
 *
 * Props:
 *  - `setup(ctx)`   Called once on mount with `{ scene, camera, renderer, isDark, reducedMotion }`.
 *                   Returns `{ update?, resize?, render?, dispose? }`.
 *  - `className?`   Classes for the wrapper (the canvas fills it, 100% x 100%).
 *  - `label?`       Accessible label; canvas is `aria-hidden` when omitted (decorative default).
 *  - `animate?`     Render loop enabled (default true). When false, only resize/reduced-motion
 *                   frames are rendered.
 *
 * Behaviour: DPR capped at 2, transparent clear colour, WebGL creation wrapped in try/catch with
 * a CSS fallback, rAF loop runs only while the stage is on-screen and the tab is visible,
 * reduced-motion renders a single static frame (no update loop), and all resources are disposed
 * on unmount.
 */
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type ThreeStageContext = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  isDark: () => boolean;
  reducedMotion: boolean;
};

export type ThreeStageSetup = (ctx: ThreeStageContext) => {
  /** Called every animation frame while visible (unless reducedMotion). Optional. */
  update?: (time: number, delta: number) => void;
  /** Called once after resize. */
  resize?: (width: number, height: number) => void;
  /** Render one frame (used for reduced-motion + initial paint). */
  render?: () => void;
  /** Cleanup geometries/materials/listeners. */
  dispose?: () => void;
};

export type ThreeStageProps = {
  setup: ThreeStageSetup;
  className?: string;
  /** optional aria-label; canvas is aria-hidden when omitted */
  label?: string;
  /** render loop enabled (default true); when false use ctx-driven render calls */
  animate?: boolean;
};

function disposeSceneResources(scene: THREE.Scene) {
  scene.traverse((obj) => {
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

export function ThreeStage({ setup, className = "", label, animate = true }: ThreeStageProps): React.JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setupRef = useRef(setup);

  useEffect(() => {
    setupRef.current = setup;
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    delete wrap.dataset.state;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setClearColor(0x000000, 0);
    } catch {
      wrap.dataset.state = "failed";
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    camera.position.set(0, 0, 8);

    const ctx: ThreeStageContext = {
      scene,
      camera,
      renderer,
      isDark: () => document.documentElement.classList.contains("dark"),
      reducedMotion,
    };

    let api: ReturnType<ThreeStageSetup>;
    try {
      api = setupRef.current(ctx) ?? {};
    } catch (err) {
      console.error("[ThreeStage] setup failed", err);
      renderer.dispose();
      wrap.dataset.state = "failed";
      return;
    }

    let width = -1;
    let height = -1;
    let rafId = 0;
    let running = false;
    let lastTime = 0;
    let visible = true;
    let tabVisible = !document.hidden;
    const canAnimate = animate && !reducedMotion;

    const draw = () => {
      if (api.render) api.render();
      else renderer.render(scene, camera);
    };

    const loop = (now: number) => {
      if (!running) return;
      const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;
      const time = now / 1000;
      try {
        api.update?.(time, delta);
      } catch (err) {
        console.error("[ThreeStage] update failed", err);
      }
      draw();
      rafId = requestAnimationFrame(loop);
    };

    const sync = () => {
      const shouldRun = canAnimate && visible && tabVisible;
      if (shouldRun && !running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      if (w === width && h === height) return;
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      try {
        api.resize?.(w, h);
      } catch (err) {
        console.error("[ThreeStage] resize failed", err);
      }
      if (!running) draw();
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null;
    resizeObserver?.observe(wrap);
    if (!resizeObserver) window.addEventListener("resize", resize, { passive: true });

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (!visible && running) {
            running = false;
            cancelAnimationFrame(rafId);
          }
          sync();
        },
        { threshold: 0.01 },
      );
      intersectionObserver.observe(wrap);
    }

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (!tabVisible && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
      sync();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!canAnimate) {
      // Static paint for reduced motion / non-animated stages.
      try {
        api.update?.(0, 0);
      } catch {
        /* update is optional */
      }
      draw();
    } else {
      sync();
    }

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", resize);
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      try {
        api.dispose?.();
      } catch (err) {
        console.error("[ThreeStage] dispose failed", err);
      }
      disposeSceneResources(scene);
      try {
        renderer.dispose();
      } catch {
        /* renderer may already be lost */
      }
      delete wrap.dataset.state;
    };
  }, [animate]);

  return (
    <div ref={wrapRef} className={`three-stage relative ${className}`} data-three-stage="">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-hidden={label ? undefined : true}
        role={label ? "img" : undefined}
        aria-label={label}
      />
      <div className="three-stage-fallback absolute inset-0" aria-hidden="true" />
    </div>
  );
}
