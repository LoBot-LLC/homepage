"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { DomWorld } from "./DomWorld";
import { ReadingLayer } from "./ReadingLayer";
import { WorldErrorBoundary } from "./WorldErrorBoundary";
import { bootWorld, overrideMode, qualityForMode } from "@/lib/world-mode";
import { useWorld } from "@/lib/use-world";
import { detectQuality, prefersReducedMotion, world } from "@/lib/world";
import { useApp } from "@/components/Providers";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const FestiveThemeLayer = dynamic(() => import("@/components/festive/FestiveThemeLayer").then((m) => m.FestiveThemeLayer), {
  ssr: false,
});

/** Fixed zone per route so sub-pages each get their own slice of the world. */
const ROUTE_ZONES: Record<string, number> = {
  "/about": 4,
  "/blog": 2,
  "/careers": 4.6,
  "/policy": 2.4,
  "/products/tecnoindicator": 3,
};

/**
 * The world stage.
 *
 * Layers, bottom to top:
 *   1. `DomWorld` — server-rendered CSS-3D backdrop (first paint, and the
 *      permanent fallback).
 *   2. `Scene`    — three.js, mounted only when the GPU probe allows it, always
 *      inside an error boundary.
 *
 * With hardware acceleration switched off, Chromium 137+ refuses a WebGL2
 * context instead of silently falling back to SwiftShader. Probing first means
 * three.js never gets the chance to throw; if it throws anyway, the boundary
 * unmounts the canvas and the CSS world stays. The page is fully usable either
 * way, and `three.js` still runs whenever the browser can draw at all.
 */
export function WorldCanvas() {
  const pathname = usePathname();
  const { festive } = useApp();
  const { mode, pref, probe, ready } = useWorld();
  const zone = pathname.startsWith("/blog/") ? 2.2 : (ROUTE_ZONES[pathname] ?? 1.5);

  // Probe once, on the client. Mounting it in an effect keeps the server
  // snapshot (CSS world) and the hydrated markup identical.
  useEffect(() => {
    bootWorld();
  }, []);

  // Push the tier into the shared store the scene reads from.
  useEffect(() => {
    world.mode = mode;
    world.quality = qualityForMode(mode) === "high" ? detectQuality() : "low";
  }, [mode]);

  // Environment flags + input capture for the parallax/scroll rigs.
  useEffect(() => {
    world.reduced = prefersReducedMotion();

    const onPointerMove = (event: PointerEvent) => {
      world.px = (event.clientX / window.innerWidth) * 2 - 1;
      world.py = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      world.scrollY = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      world.docProgress = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMedia = () => {
      world.reduced = media.matches;
    };

    onScroll();
    world.mounted = true;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    media.addEventListener("change", onMedia);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      media.removeEventListener("change", onMedia);
    };
  }, []);

  // A lost context is survivable (three restores it); only a context that does
  // not come back within 3s drops us to the CSS world.
  useEffect(() => {
    if (mode === "dom") return;
    let timer: number | null = null;
    const onLost = (event: Event) => {
      event.preventDefault();
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => overrideMode("dom"), 3000);
    };
    const onRestored = () => {
      if (timer) window.clearTimeout(timer);
      timer = null;
    };
    window.addEventListener("webglcontextlost", onLost, true);
    window.addEventListener("webglcontextrestored", onRestored, true);
    return () => {
      window.removeEventListener("webglcontextlost", onLost, true);
      window.removeEventListener("webglcontextrestored", onRestored, true);
      if (timer) window.clearTimeout(timer);
    };
  }, [mode]);

  useEffect(() => {
    world.route = pathname;
    world.routeZone = pathname === "/" ? null : zone;
  }, [pathname, zone]);

  return (
    <div
      aria-hidden="true"
      data-world={mode}
      data-world-pref={pref}
      data-world-gpu={ready ? probe.kind : "pending"}
      className="pointer-events-none fixed inset-0 z-0"
    >
      {festive ? (
        /* Seasonal themes take over the stage completely: the same desktop
           translation and reading-layer scrims, a different live world. */
        <WorldErrorBoundary onError={() => overrideMode("dom")}>
          <div className="world-stage__webgl absolute inset-0">
            <FestiveThemeLayer />
          </div>
        </WorldErrorBoundary>
      ) : (
        <>
          <DomWorld active={mode === "dom"} zone={zone} />

          {mode !== "dom" && (
            <WorldErrorBoundary onError={() => overrideMode("dom")}>
              {/* On `lg+` this stage is translated right of the reading column and its
                  left edge feathered, so the world keeps its own half of the screen
                  instead of sitting under the headline. */}
              <div className="world-stage__webgl absolute inset-0">
                <Scene key={mode} mode={mode === "lite" ? "lite" : "webgl"} />
              </div>
            </WorldErrorBoundary>
          )}
        </>
      )}

      {/* The scrim the copy actually sits on. Above the canvas, below `main`. */}
      <ReadingLayer />
    </div>
  );
}
