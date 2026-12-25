"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export const MAX_DPR = 2;
export const STATIC_TIME = 1.15;

export type PointerState = { x: number; y: number };

export type SceneContext = {
  container: HTMLDivElement;
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  reduced: boolean;
};

export type SceneHandle = {
  /** Draw one frame at the given elapsed time. */
  render: (time: number, pointer: PointerState) => void;
  /** Called whenever the container size changes (after the renderer + camera aspect update). */
  resize?: (width: number, height: number, aspect: number) => void;
  /** Called on mount and whenever the `dark` class on <html> toggles. */
  theme?: (dark: boolean) => void;
  /** Extra cleanup beyond the automatic scene/geometry/material disposal. */
  dispose?: () => void;
};

export type SceneInit = (ctx: SceneContext) => SceneHandle;

/** Soft radial sprite texture shared by glowing nodes and packets. */
export function makeGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.72)");
    g.addColorStop(0.55, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Light mode blends normally so teal glows stay visible on pale backgrounds. */
export function glowBlending(dark: boolean): THREE.Blending {
  return dark ? THREE.AdditiveBlending : THREE.NormalBlending;
}

function disposeMaterial(mat: THREE.Material) {
  const m = mat as THREE.Material & { map?: THREE.Texture | null };
  m.map?.dispose();
  mat.dispose();
}

export function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const item = obj as THREE.Mesh & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    item.geometry?.dispose();
    const mat = item.material;
    if (Array.isArray(mat)) mat.forEach(disposeMaterial);
    else if (mat) disposeMaterial(mat);
  });
  scene.clear();
}

/**
 * Hosts a raw Three.js scene with the defensive lifecycle used across the site:
 * WebGL2 feature check + graceful canvas hide, DPR cap, ResizeObserver,
 * IntersectionObserver + visibilitychange pause, theme MutationObserver,
 * reduced-motion static rendering, pointer parallax and full disposal.
 */
export function useThreeScene(init: SceneInit) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const containerEl = containerRef.current;
    const canvasEl = canvasRef.current;
    if (!containerEl || !canvasEl || typeof window === "undefined") return;
    const container: HTMLDivElement = containerEl;
    const canvas: HTMLCanvasElement = canvasEl;

    let dispose: (() => void) | null = null;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function start() {
      dispose?.();
      dispose = null;
      canvas.style.display = "";

      let gl: WebGL2RenderingContext | null = null;
      try {
        gl = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          depth: true,
          stencil: false,
          powerPreference: "high-performance",
        });
      } catch {
        gl = null;
      }
      if (!gl) {
        canvas.style.display = "none";
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          context: gl,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        canvas.style.display = "none";
        return;
      }
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));

      let handle: SceneHandle | null = null;
      try {
        handle = init({ container, canvas, renderer, scene, camera, reduced: motionQuery.matches });
      } catch {
        handle = null;
      }
      if (!handle) {
        disposeScene(scene);
        renderer.dispose();
        canvas.style.display = "none";
        return;
      }
      const h: SceneHandle = handle;
      const root = document.documentElement;

      const pointer: PointerState = { x: 0, y: 0 };
      const target: PointerState = { x: 0, y: 0 };

      function onPointerMove(e: PointerEvent) {
        target.x = THREE.MathUtils.clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
        target.y = THREE.MathUtils.clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
      }

      if (!motionQuery.matches) window.addEventListener("pointermove", onPointerMove, { passive: true });

      let running = false;
      function renderFrame(time: number) {
        h.render(time, pointer);
        renderer.render(scene, camera);
      }

      function resize() {
        const rect = container.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width));
        const hgt = Math.max(1, Math.round(rect.height));
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
        renderer.setSize(w, hgt, false);
        camera.aspect = w / hgt;
        camera.updateProjectionMatrix();
        h.resize?.(w, hgt, camera.aspect);
        if (!running) renderFrame(STATIC_TIME);
      }

      function applyTheme() {
        h.theme?.(root.classList.contains("dark"));
        if (!running) renderFrame(STATIC_TIME);
      }

      let raf = 0;
      let lastTime = 0;
      let elapsed = 0;
      let isVisible = document.visibilityState === "visible";
      let onScreen = true;

      function frame(now: number) {
        raf = 0;
        if (!isVisible || !onScreen) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;
        const ease = Math.min(1, dt * 4);
        pointer.x += (target.x - pointer.x) * ease;
        pointer.y += (target.y - pointer.y) * ease;
        renderFrame(elapsed);
        raf = requestAnimationFrame(frame);
      }

      function startLoop() {
        if (motionQuery.matches || raf || !isVisible || !onScreen) return;
        lastTime = performance.now();
        raf = requestAnimationFrame(frame);
      }

      function stopLoop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }

      function onVisibility() {
        isVisible = document.visibilityState === "visible";
        if (isVisible) startLoop();
        else stopLoop();
      }
      document.addEventListener("visibilitychange", onVisibility);

      const io = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0]?.isIntersecting ?? true;
          if (onScreen) startLoop();
          else stopLoop();
        },
        { threshold: 0 },
      );
      io.observe(container);

      const ro = new ResizeObserver(() => resize());
      ro.observe(container);

      const themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });

      resize();
      applyTheme();
      running = !motionQuery.matches;
      if (motionQuery.matches) {
        stopLoop();
        renderFrame(STATIC_TIME);
      } else {
        startLoop();
      }

      dispose = () => {
        running = false;
        stopLoop();
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", onVisibility);
        io.disconnect();
        ro.disconnect();
        themeObserver.disconnect();
        h.dispose?.();
        disposeScene(scene);
        renderer.dispose();
      };
    }

    start();
    const onMotionChange = () => start();
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      dispose?.();
      dispose = null;
    };
  }, [init]);

  return { containerRef, canvasRef };
}
