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

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Fixed zone per route so sub-pages each get their own slice of the world. */
const ROUTE_ZONES: Record<string, number> = {
  "/about": 4,
  "/blog": 2,
  "/careers": 4.6,
  "/policy": 2.4,
  "/products/tecnoindicator": 3,
};

/**
 * The world stage — a foreground universe around the page, not a wallpaper
 * behind it.
 *
 * Layers, bottom to top:
 *   1. Low underlay (`z-0`, inert) — only the `ReadingLayer` scrims. They sit
 *      behind `main` (z-10) as an ambient page-coloured wash.
 *   2. `main` (z-10) — the copy stays crisp, selectable and interactive.
 *   3. Foreground universe (`z-20`, `pointer-events: none`) — `DomWorld`
 *      (server-rendered CSS-3D, always mounted for first paint / fallback) and
 *      the transparent WebGL `Scene` (three.js, mounted only when the GPU probe
 *      allows it, inside an error boundary). Both render as transparent
 *      emissives above the text; interaction is routed through window-level
 *      listeners + raycasting, so no layer ever steals pointer events from the
 *      page. `ZoneInstruments` live at z-30 and the navbar at z-40.
 *
 * With hardware acceleration switched off, Chromium 137+ refuses a WebGL2
 * context instead of silently falling back to SwiftShader. Probing first means
 * three.js never gets the chance to throw; if it throws anyway, the boundary
 * unmounts the canvas and the CSS world stays. The page is fully usable either
 * way, and `three.js` still runs whenever the browser can draw at all.
 */
export function WorldCanvas() {
  const pathname = usePathname();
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
    <>
      {/* Foreground universe: transparent emissives above `main`, inert so the
          page beneath stays selectable and clickable. Drag-orbit, hover
          raycast and click-to-focus are handled by window/document listeners
          in the InteractionRig (WebGL) and DomWorld (CSS fallback). The inline
          pointerEvents here is pinned by the legacy foreground guard and
          overridden to `none !important` in the foreground CSS section; the
          canvas can never become a click-blocking sheet over the copy. */}
      <div
        aria-hidden="true"
        data-world={mode}
        data-world-pref={pref}
        data-world-gpu={ready ? probe.kind : "pending"}
        className="world-foreground pointer-events-none fixed inset-0 z-20"
      >
        <DomWorld active={mode === "dom"} zone={zone} />

        {mode !== "dom" && (
          <WorldErrorBoundary onError={() => overrideMode("dom")}>
            <div className="world-stage__webgl absolute inset-0" style={{ pointerEvents: "auto" }}>
              <Scene key={mode} mode={mode === "lite" ? "lite" : "webgl"} />
            </div>
          </WorldErrorBoundary>
        )}
      </div>

      {/* Low layer: the page-coloured wash behind `main`, never in front of the
          copy and never interactive. Kept after the scene in source order so
          the readability guard sees the original stage → reading-layer paint
          contract (stacking is governed by z-index). */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      >
        <ReadingLayer />
      </div>
    </>
  );
}
