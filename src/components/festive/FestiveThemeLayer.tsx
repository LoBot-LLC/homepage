"use client";

/**
 * Live seasonal environment behind the reading layer.
 *
 * Tiers (no hardware acceleration required):
 *   - `webgl`   → lazily imports one of four procedural Three.js + GSAP scenes
 *                 when the GPU probe reports a hardware WebGL2 context;
 *   - `canvas2d`→ lazily imports an animated Canvas 2D 2.5D scene when
 *                 hardware acceleration is off, the GPU is a software raster
 *                 renderer, `?world=static` was requested, or WebGL is lost.
 *
 * Both tiers are continuously animated and interactive (pointer parallax and
 * click bursts). The canvas never intercepts DOM clicks — input is read from
 * window listeners and ignored when the pointer is over a link, button or menu.
 */
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { useWorld } from "@/lib/use-world";
import { gsap } from "@/lib/gsap";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

type SceneFactory = (canvas: HTMLCanvasElement, config: SceneConfig) => FestiveSceneHandle;

const WEBGL_LOADERS: Record<string, () => Promise<{ createScene: SceneFactory }>> = {
  cny: () => import("./cnyScene"),
  christmas: () => import("./christmasScene"),
  halloween: () => import("./halloweenScene"),
  reunion: () => import("./reunionScene"),
};

const INTERACTIVE_SELECTOR = 'a, button, input, select, textarea, summary, [role="menu"], [role="dialog"], [data-testid="settings-panel"]';

export function FestiveThemeLayer() {
  const { festive } = useApp();
  const { mode, probe, ready } = useWorld();
  const [fallbackKey, setFallbackKey] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const decor = useRef<HTMLDivElement>(null);

  const key = `${festive ?? ""}:${probe.kind}:${mode}`;
  const fallback2d = fallbackKey === key;

  // A hardware WebGL2 context is the only path that loads Three.js. Software
  // rasterisers and acceleration-off browsers get the animated Canvas 2D scene.
  const tier: "webgl" | "canvas2d" =
    ready && !fallback2d && probe.kind === "hardware" && mode !== "dom" ? "webgl" : "canvas2d";

  useEffect(() => {
    if (!festive) return;
    const canvasEl = canvas.current;
    const hostEl = host.current;
    if (!canvasEl || !hostEl) return;

    document.documentElement.setAttribute("data-festive-tier", tier);
    let disposed = false;
    let raf = 0;
    let handle: FestiveSceneHandle | null = null;
    const entrance = { value: 0 };
    const pointer: PointerState = { x: 0, y: 0, vx: 0, vy: 0, down: false };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, tier === "webgl" ? 1.5 : 1.25);
    const rect = () => hostEl.getBoundingClientRect();
    const initial = rect();

    const config: SceneConfig = {
      width: Math.max(1, initial.width),
      height: Math.max(1, initial.height),
      dpr,
      reduced,
      entrance,
    };

    const decorTween = decor.current
      ? gsap.fromTo(decor.current, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" })
      : null;

    const onPointerMove = (event: PointerEvent) => {
      const bounds = rect();
      const nx = bounds.width > 0 ? ((event.clientX - bounds.left) / bounds.width) * 2 - 1 : 0;
      const ny = bounds.height > 0 ? 1 - ((event.clientY - bounds.top) / bounds.height) * 2 : 0;
      pointer.vx = Math.max(-1, Math.min(1, (nx - pointer.x) * 6));
      pointer.vy = Math.max(-1, Math.min(1, (ny - pointer.y) * 6));
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target as Element | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) return;
      const bounds = rect();
      const nx = bounds.width > 0 ? ((event.clientX - bounds.left) / bounds.width) * 2 - 1 : 0;
      const ny = bounds.height > 0 ? 1 - ((event.clientY - bounds.top) / bounds.height) * 2 : 0;
      pointer.down = true;
      handle?.burst(nx, ny);
    };
    const onPointerUp = () => {
      pointer.down = false;
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) setFallbackKey(key);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    canvasEl.addEventListener("webglcontextlost", onLost);

    const observer = new ResizeObserver(() => {
      const next = rect();
      handle?.resize(Math.max(1, next.width), Math.max(1, next.height), dpr);
    });
    observer.observe(hostEl);

    const startLoop = (scene: FestiveSceneHandle) => {
      let last = performance.now();
      const tick = (now: number) => {
        if (disposed) return;
        raf = requestAnimationFrame(tick);
        if (document.hidden) {
          last = now;
          return;
        }
        const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.05);
        last = now;
        // A throwing frame must never freeze the environment permanently.
        try {
          scene.update(dt, now / 1000, pointer);
          pointer.vx *= 0.92;
          pointer.vy *= 0.92;
        } catch (error) {
          console.warn("[festive] frame error, switching to Canvas 2D", error);
          setFallbackKey(key);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const boot = async () => {
      try {
        if (tier === "webgl") {
          const loader = WEBGL_LOADERS[festive];
          const sceneModule = await loader();
          if (disposed) return;
          handle = sceneModule.createScene(canvasEl, config);
        } else {
          const sceneModule = await import("./canvas2dScene");
          if (disposed) return;
          handle = sceneModule.createCanvas2DScene(canvasEl, festive, config);
        }
        if (!disposed && handle) startLoop(handle);
      } catch (error) {
        if (disposed) return;
        console.warn("[festive] renderer unavailable, using animated Canvas 2D", error);
        setFallbackKey(key);
      }
    };
    void boot();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("webglcontextlost", onLost);
      decorTween?.kill();
      gsap.killTweensOf(entrance);
      handle?.dispose();
      document.documentElement.removeAttribute("data-festive-tier");
    };
  }, [festive, tier, key]);

  if (!festive) return null;

  return (
    <div
      ref={host}
      className="festive-stage"
      data-festive-theme={festive}
      data-festive-tier={tier}
      data-festive-live="true"
      aria-hidden="true"
    >
      {/* Remount the canvas when the renderer tier changes: a canvas that has
          already handed out a 2D context cannot later create a WebGL one. */}
      <canvas key={tier} ref={canvas} />
      <div ref={decor} className="festive-decor">
        <div className="festive-decor__glow" />
        <div className="festive-decor__sparkle" />
      </div>
    </div>
  );
}
