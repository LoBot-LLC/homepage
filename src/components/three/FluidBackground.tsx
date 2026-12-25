"use client";

import { useEffect, useRef } from "react";
import { FluidEngine } from "./fluidEngine";

/**
 * Client-only canvas that renders the LoBot 3D fluid backdrop.
 *
 * The canvas is transparent: the fluid dye is composited over the page by the
 * browser, so the site keeps its normal colours while the simulation glows
 * through every translucent surface.
 */
export default function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect the OS "reduce motion" preference: keep the static gradient only.
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let engine: FluidEngine | null = null;
    try {
      engine = new FluidEngine(canvas);
    } catch (error) {
      // No WebGL2 / half-float support: fall back to the static CSS gradient.
      console.warn("[LoBot] 3D fluid backdrop disabled:", error);
      canvas.style.display = "none";
      return;
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      engine?.dispose();
      engine = null;
      canvas.style.display = "none";
    };

    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      engine?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="fluid-backdrop"
      className="h-full w-full"
      style={{ display: "block" }}
    />
  );
}
