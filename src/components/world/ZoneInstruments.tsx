"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "../Providers";
import { CHAPTERS, resetOrbit, world } from "@/lib/world";
import {
  clearWorldZoneFocus,
  focusWorldZone,
  getWorldZoneAnchor,
  worldZoneFocus,
} from "@/lib/world-anchors";
import { navigateToZoneSection, subscribeZonePairing } from "@/lib/zone-pairing";

/**
 * DOM instruments tethered to the living 3D world.
 *
 * `ZoneInstruments` renders a fixed, pointer-transparent layer of small
 * floating buttons — one per requested zone — whose positions are written
 * every frame from the projected world anchors (`src/lib/world-anchors.ts`).
 * The DOM stays the source of truth: each zone is a real, tabbable
 * `<button>` with an accessible label, and clicking it asks the WebGL scene
 * to fly the camera to that zone (click again or Escape to release).
 *
 * `ZoneTag` is the static sibling: a small mono tag placed inside page
 * panels that visually (and interactively) binds the copy to its 3D zone.
 *
 * Positioning is allocation-light: the per-frame loop reads the anchor
 * store and writes transforms/opacity straight to element refs — no React
 * render per frame, no scroll listeners. Reduced motion simply snaps to
 * the anchor positions (the anchors themselves are already per-frame).
 */

export type ZoneInstrumentLabel = {
  zone: string;
  label: string;
  hint?: string;
};

/** Anchors may arrive as viewport percents (0..100) or fractions (0..1). */
const pct = (value: number) => (value <= 1.0001 ? value * 100 : value);

const zoneIndex = (zone: string) => CHAPTERS.indexOf(zone as (typeof CHAPTERS)[number]);

/* ------------------------------------------------------------------ *
 *  ZoneInstruments — the fixed floating instrument layer
 * ------------------------------------------------------------------ */

export function ZoneInstruments({
  zones,
  labels,
  className = "",
}: {
  /** Zone indices to instrument; defaults to every known zone. */
  zones?: number[];
  /** i18n labels supplied by the page, keyed by zone name. */
  labels: ZoneInstrumentLabel[];
  className?: string;
}) {
  const { t } = useApp();
  const layerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const resetRef = useRef<HTMLButtonElement>(null);
  const focusSeen = useRef<number>(-1);
  const [focused, setFocused] = useState<number | null>(null);
  const [paired, setPaired] = useState<number | null>(null);

  const indices = zones ?? CHAPTERS.map((_, index) => index);
  const resetLabel = t.product.problem.mapReset;

  const toggleZone = (index: number) => {
    // The store owns the focus; local state only mirrors it for aria-pressed.
    if (worldZoneFocus() === index) clearWorldZoneFocus();
    else focusWorldZone(index);
    const next = worldZoneFocus();
    setFocused(next >= 0 ? next : null);
    // Both directions at once: the marker keeps its focus-toggle semantics
    // above and always travels the page to the paired section. Focus is
    // already handled here, so the navigation itself must not re-write it
    // (a second click would otherwise re-focus what the toggle released).
    navigateToZoneSection(index, { focus: false });
  };

  // Reverse pairing direction: when a paired section becomes current, the
  // engine soft-highlights its zone. Transition-only notifications — the
  // subscription never fires per frame. Subscribing also starts the
  // engine's section observation, so the home journey pairs with zero
  // registration (zone i ↔ the `[data-chapter={i}]` section).
  useEffect(() => {
    const unsubscribe = subscribeZonePairing((snapshot) => {
      setPaired(snapshot.activeZone >= 0 ? snapshot.activeZone : null);
    });
    return unsubscribe;
  }, []);

  // Escape releases a camera focus, matching the 3D interaction contract.
  useEffect(() => {
    if (focused === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      clearWorldZoneFocus();
      setFocused(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused]);

  // Release the camera focus if the layer unmounts (route change).
  useEffect(
    () => () => {
      clearWorldZoneFocus();
    },
    [],
  );

  // Per-frame projection read: transforms straight to refs, no re-renders.
  useEffect(() => {
    const layerEl = layerRef.current;
    if (!layerEl) return;
    let width = layerEl.clientWidth;
    let height = layerEl.clientHeight;
    // Protected reading surfaces / data docks / HUD chrome: markers step
    // back so they never cover copy, the hero's live object, the forecast
    // terminal, the navbar, or the flagship banner band. HUD law: chrome
    // yields to reading surfaces and data docks. Rects are cached and only
    // re-measured on resize and every few frames (cheap, no per-frame
    // layout). NOTE: the trailing run of this selector string is pinned by
    // scripts/immersive-upgrade.test.mjs — new surfaces go in front.
    // `header` is the fixed site navbar (Navbar.tsx); `.z-10\.border-y` is
    // the flagship announcement band on home (HomeContent.tsx) and
    // `.ticker` its technology marquee (ui.tsx). The fixed ScrollRail has
    // no stable hook in its markup (generic Tailwind utilities only), so
    // it is deliberately not listed here. The second literal below is
    // pinned verbatim by scripts/immersive-upgrade.test.mjs — keep it.
    const PROTECTED_SELECTOR =
      "[data-hud-protected], header, .z-10\\.border-y, .ticker, " +
      "[data-fp-panel], .hero-horizon, .horizon-stage, .live-object__hotspots";
    let protectedRects: DOMRect[] = [];
    let frame = 0;
    const refreshProtected = () => {
      const nodes = document.querySelectorAll<HTMLElement>(PROTECTED_SELECTOR);
      protectedRects = [];
      nodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) protectedRects.push(rect);
      });
    };
    const measure = () => {
      width = layerEl.clientWidth;
      height = layerEl.clientHeight;
      refreshProtected();
    };
    refreshProtected();
    window.addEventListener("resize", measure);

    const isProtectedPoint = (x: number, y: number) => {
      for (let p = 0; p < protectedRects.length; p += 1) {
        const rect = protectedRects[p];
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
          return true;
        }
      }
      return false;
    };

    // Edge rule: the expanded label pill must also yield. Estimate the
    // unfolded pill as the anchor point stretched ~90px horizontally toward
    // the screen centre (where the label reads) and ±14px vertically — pure
    // arithmetic on the cached rects, no layout reads, no allocations. A
    // pill that merely grazes a protected dock (e.g. the forecast terminal
    // edge) hides the marker even when the anchor point itself sits just
    // outside it.
    const isProtectedPill = (x: number, y: number) => {
      const leftOfCentre = x < width * 0.5;
      const pillLeft = leftOfCentre ? x : x - 90;
      const pillRight = leftOfCentre ? x + 90 : x;
      const pillTop = y - 14;
      const pillBottom = y + 14;
      for (let p = 0; p < protectedRects.length; p += 1) {
        const rect = protectedRects[p];
        if (
          pillLeft <= rect.right &&
          pillRight >= rect.left &&
          pillTop <= rect.bottom &&
          pillBottom >= rect.top
        ) {
          return true;
        }
      }
      return false;
    };

    let raf = 0;
    const tick = () => {
      const reduced = world.reduced;
      if (frame % 8 === 0) refreshProtected();
      frame += 1;
      for (let i = 0; i < indices.length; i += 1) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const button = buttonRefs.current[i];
        const label = labels.find((entry) => zoneIndex(entry.zone) === indices[i]);
        const anchor = label ? getWorldZoneAnchor(indices[i]) : undefined;
        if (!anchor) continue;
        const px = (pct(anchor.x) / 100) * width;
        const py = (pct(anchor.y) / 100) * height;
        const anchorVisible = anchor.visible && anchor.opacity > 0.02;
        const engaged =
          button !== null &&
          (document.activeElement === button || button.matches(":hover"));
        const occluded =
          anchorVisible && (isProtectedPoint(px, py) || isProtectedPill(px, py));
        const visible = anchorVisible && (!occluded || engaged);
        el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${(reduced ? 1 : anchor.scale).toFixed(3)})`;
        el.style.opacity = anchor.opacity.toFixed(3);
        el.style.visibility = visible ? "visible" : "hidden";
        const state = visible ? "true" : "false";
        if (el.dataset.visible !== state) el.dataset.visible = state;
        const occludedState = occluded && !engaged ? "true" : "false";
        if (el.dataset.occluded !== occludedState) el.dataset.occluded = occludedState;
        if (button) {
          button.tabIndex = visible ? 0 : -1;
          button.style.pointerEvents = visible ? "auto" : "none";
        }
      }
      const resetEl = resetRef.current;
      if (resetEl) {
        const active =
          Math.abs(world.orbitX) > 0.02 || Math.abs(world.orbitY) > 0.02;
        resetEl.style.opacity = active ? "1" : "0";
        resetEl.style.visibility = active ? "visible" : "hidden";
        resetEl.style.pointerEvents = active ? "auto" : "none";
      }
      // Mirror the shared focus store (rare transitions only) so an external
      // clear — the scene, another control — updates aria-pressed.
      const zf = worldZoneFocus();
      if (zf !== focusSeen.current) {
        focusSeen.current = zf;
        setFocused(zf >= 0 ? zf : null);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
    // labels is rebuilt per render by pages; the loop only reads zone names,
    // so keying on the joined zone list keeps the effect stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indices.join(",")]);

  return (
    <div
      ref={layerRef}
      className={`pointer-events-none fixed inset-0 z-30 ${className}`}
      data-testid="zone-instruments"
    >
      {indices.map((index, i) => {
        const label = labels.find((entry) => zoneIndex(entry.zone) === index);
        if (!label) return null;
        const zone = label.zone;
        const active = focused === index;
        const pairedActive = paired === index;
        return (
          <div
            key={zone}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="absolute top-0 left-0 will-change-transform"
            data-zone={zone}
            data-visible="false"
            data-occluded="false"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <button
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                type="button"
                tabIndex={-1}
                aria-pressed={active}
                aria-label={label.hint ? `${label.label} — ${label.hint}` : label.label}
                data-zone-focus={active ? "true" : "false"}
                data-paired-active={pairedActive ? "true" : "false"}
                onClick={() => toggleZone(index)}
                className={`pointer-events-auto group flex min-h-[28px] items-center gap-1 rounded-full border bg-[color-mix(in_oklab,var(--page)_78%,transparent)] px-2 py-1 font-mono text-[9.5px] leading-none tracking-[0.18em] text-[var(--ink-soft)] uppercase backdrop-blur-md transition-[border-color,color] duration-200 hover:border-teal-300/60 hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300/70 ${
                  active || pairedActive
                    ? "border-teal-300/60 text-[var(--ink)]"
                    : "border-teal-400/25"
                }`}
              >
                {/* small dot + mono zone index: quiet reticle */}
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                    active || pairedActive
                      ? "bg-teal-200"
                      : "bg-teal-300/70 group-hover:bg-teal-200"
                  }`}
                />
                <span aria-hidden="true" className="text-teal-300/90">
                  Z-0{index}
                </span>
                <span
                  className={`max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity] duration-200 group-hover:max-w-[13rem] group-hover:opacity-100 group-focus-visible:max-w-[13rem] group-focus-visible:opacity-100 ${
                    active || pairedActive ? "max-w-[13rem] opacity-100" : ""
                  }`}
                >
                  {label.label}
                </span>
              </button>
            </div>
          </div>
        );
      })}

      {/* appears only once the visitor has dragged the world off its rest pose */}
      <button
        ref={resetRef}
        type="button"
        onClick={() => resetOrbit()}
        className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-teal-400/25 bg-[color-mix(in_oklab,var(--page)_76%,transparent)] px-2.5 py-1 font-mono text-[9px] leading-none tracking-[0.18em] text-teal-200/80 uppercase backdrop-blur-md transition-[border-color,color] duration-300 hover:border-teal-300/55 hover:text-[var(--ink)]"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        {resetLabel}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  ZoneTag — a static tethered tag binding a panel to its 3D zone
 * ------------------------------------------------------------------ */

export function ZoneTag({
  zone,
  label,
  hint,
  tone = "teal",
  className = "",
}: {
  zone: string;
  label: string;
  hint?: string;
  /** "teal" matches the HUD chrome; "rose" echoes the fracture hazards. */
  tone?: "teal" | "rose";
  className?: string;
}) {
  const index = zoneIndex(zone);
  const [pressed, setPressed] = useState(false);
  if (index < 0) return null;

  const toggle = () => {
    // The shared focus store is the source of truth; `pressed` mirrors it.
    if (worldZoneFocus() === index) {
      clearWorldZoneFocus();
      setPressed(false);
      return;
    }
    focusWorldZone(index);
    setPressed(true);
  };

  const toneCls =
    tone === "rose"
      ? "border-rose-400/25 text-rose-200/85 hover:border-rose-300/55"
      : "border-teal-400/25 text-teal-200/85 hover:border-teal-300/55";

  return (
    <span
      className={`inline-flex items-center font-mono text-[9.5px] tracking-[0.22em] uppercase ${className}`}
      data-zone-tag={zone}
    >
      <button
        type="button"
        aria-pressed={pressed}
        aria-label={hint ? `${label} — ${hint}` : label}
        onClick={toggle}
        className={`inline-flex items-center gap-1.5 rounded-full border bg-[color-mix(in_oklab,var(--page)_64%,transparent)] px-2 py-0.5 backdrop-blur-md transition-[border-color,color] duration-200 hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 ${
          tone === "rose"
            ? "focus-visible:outline-rose-300/70"
            : "focus-visible:outline-teal-300/70"
        } ${toneCls} ${pressed ? "text-[var(--ink)]" : ""}`}
      >
        <span aria-hidden="true" className={tone === "rose" ? "text-rose-300/75" : "text-teal-300/75"}>
          Z-0{index}
        </span>
        <span className="max-w-[12rem] truncate">{label}</span>
      </button>
    </span>
  );
}
