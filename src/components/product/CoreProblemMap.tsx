"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useWorld } from "@/lib/use-world";
import { world } from "@/lib/world";
import { ORBIT_LIMITS, WIRES } from "@/lib/coremap";
import { Glyph } from "@/components/Glyphs";
import { Reveal } from "@/components/fx/motion";

const Scene = dynamic(() => import("./CoreProblemScene"), { ssr: false });

/**
 * If WebGL lies — the probe said yes and the context still dies — the canvas is
 * unmounted and the CSS-3D stage simply becomes the map. A section must never be
 * able to take the page down with it.
 */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/** Depth of each card inside the CSS-3D stage, in px. */
const CARD_DEPTH = [34, 10, 10, 34] as const;

/**
 * The core problem, as an interactive 3D mind map.
 *
 * The stage is a constellation: an icosahedral core in the middle, four branches
 * reaching out to the corners where their cards sit. Two layers build it:
 *
 *  1. `CoreProblemScene` — real three.js. Each branch is a curved filament with a
 *     satellite riding it, travelling beads, a two-layer starfield and two
 *     nebulae. It mounts only when the GPU probe allows WebGL, only once the map
 *     approaches the viewport, and stops its loop when it leaves.
 *  2. the CSS-3D stage — `perspective` + `preserve-3d`, cards at different
 *     `translateZ` depths, an SVG tether layer and a pointer-tilt fallback. With
 *     WebGL off this is the whole map, so it never degrades into a plain list.
 *
 * Interaction, all of it real:
 *   • drag anywhere on the background to orbit the constellation (vertical drag
 *     tilts it, within limits) — the canvas reads the drag through a ref, so no
 *     pointer move ever re-renders React;
 *   • hover a card to light its branch and dim the others;
 *   • click or focus a card to *focus* that problem: the rig eases until its
 *     satellite faces the camera, the camera dollies in, the hub badge switches
 *     to that problem, and everything else recedes (`aria-pressed` carries it);
 *   • Escape or the reset control returns to the whole map.
 *
 * The four statements stay real, selectable, translatable DOM text inside real
 * buttons: a canvas could not carry them without costing translation, search and
 * screen readers.
 */
export function CoreProblemMap({
  items,
  tags,
  hubLabel,
  hint,
  resetLabel,
  dragLabel,
  label,
}: {
  items: readonly string[];
  tags: readonly string[];
  hubLabel: string;
  hint: string;
  resetLabel: string;
  dragLabel: string;
  label: string;
}) {
  const { mode } = useWorld();
  const root = useRef<HTMLDivElement>(null);
  const orbit = useRef({ offset: 0, pitch: 0, dragging: false });
  const [mounted, setMounted] = useState(false);
  const [running, setRunning] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [dragged, setDragged] = useState(false);
  const [broken, setBroken] = useState(false);

  const webgl = (mode === "webgl" || mode === "lite") && !broken;
  const lite = mode === "lite";
  const live = webgl && mounted;
  const active = focused ?? hovered;

  const reset = useCallback(() => {
    orbit.current.offset = 0;
    orbit.current.pitch = 0;
    setFocused(null);
    setDragged(false);
  }, []);

  // Mount the canvas when the section approaches, and park it when it leaves.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
        setRunning(entry.isIntersecting);
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Drag to orbit — pointer state lives in a ref, so only the scene re-reads it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startOffset = 0;
    let startPitch = 0;

    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-coremap-card], [data-coremap-controls], [data-coremap-hub]")) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startOffset = orbit.current.offset;
      startPitch = orbit.current.pitch;
      orbit.current.dragging = true;
      el.setPointerCapture?.(event.pointerId);
    };

    const onMove = (event: PointerEvent) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      orbit.current.offset = startOffset + dx * 0.007;
      orbit.current.pitch = Math.max(
        -ORBIT_LIMITS.pitch,
        Math.min(ORBIT_LIMITS.pitch, startPitch + dy * 0.005),
      );
      if (!dragged && Math.abs(dx) + Math.abs(dy) > 8) setDragged(true);
    };

    const onUp = (event: PointerEvent) => {
      if (pointerId === null) return;
      if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
      pointerId = null;
      orbit.current.dragging = false;
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocused(null);
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [dragged]);

  const focusLabel = focused !== null ? tags[focused] : hubLabel;
  const focusCount = focused !== null ? String(focused + 1).padStart(2, "0") : String(items.length).padStart(2, "0");

  return (
    <div
      ref={root}
      className="coremap"
      data-coremap
      data-coremap-live={live ? "true" : "false"}
      data-coremap-focus={focused === null ? "" : focused}
      role="group"
      aria-label={label}
    >
      <div className="coremap__rig" data-coremap-rig>
        {!live && (
          <svg className="coremap__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {WIRES.map((d, index) => (
              <path
                key={d}
                d={d}
                data-coremap-wire={index}
                className={`coremap__wire${active === index ? " is-active" : ""}`}
              />
            ))}
          </svg>
        )}

        {live ? (
          <SceneBoundary onFail={() => setBroken(true)}>
            <Scene active={active} focus={focused} lite={lite} running={running} orbit={orbit} />
          </SceneBoundary>
        ) : null}

        <div className="coremap__hub" data-coremap-hub data-focused={focused !== null}>
          <span className="coremap__hub-glyph" aria-hidden="true">
            <Glyph name="volatility" className="h-4 w-4" />
          </span>
          <span className="coremap__hub-count">{focusCount}</span>
          <span className="coremap__hub-label">{focusLabel}</span>
        </div>

        <ol className="coremap__cards">
          {items.map((item, index) => {
            const isActive = active === index;
            const isDim = active !== null && !isActive;
            return (
              <li
                key={index}
                data-coremap-card={index}
                data-active={isActive ? "true" : "false"}
                className={`coremap__card coremap__card--${index}${isActive ? " is-active" : ""}${
                  focused === index ? " is-focused" : ""
                }${isDim ? " is-dim" : ""}`}
                style={{ ["--depth" as string]: `${CARD_DEPTH[index] ?? 0}px` }}
              >
                <Reveal y={18} delay={index * 0.05} className="coremap__card-inner">
                  <button
                    type="button"
                    className="coremap__card-button"
                    aria-pressed={focused === index}
                    onClick={() => {
                      setFocused((current) => (current === index ? null : index));
                      setDragged(true);
                    }}
                    onPointerEnter={() => setHovered(index)}
                    onPointerLeave={() => setHovered((current) => (current === index ? null : current))}
                    onFocus={() => setHovered(index)}
                    onBlur={() => setHovered((current) => (current === index ? null : current))}
                  >
                    <span className="coremap__card-head">
                      <span className="coremap__index">{String(index + 1).padStart(2, "0")}</span>
                      <span className="coremap__tag">{tags[index]}</span>
                      <span className="coremap__dot" aria-hidden="true" />
                    </span>
                    <span className="coremap__text">{item}</span>
                  </button>
                </Reveal>
              </li>
            );
          })}
        </ol>

      </div>

      {/*
        The affordances live here, in flow, one row: the orbit hint on the left and
        the reset chip on the right. Neither is absolutely positioned, so neither
        can land on the caption underneath — and both keep their box when hidden
        (`visibility: hidden`), so nothing shifts when they come and go.
      */}
      <div className="coremap__bar">
        <p className="coremap__drag" data-visible={!dragged} aria-hidden="true">
          <span className="coremap__drag-dot" />
          {dragLabel}
        </p>
        <div className="coremap__controls" data-coremap-controls data-visible={dragged || focused !== null}>
          <button type="button" className="coremap__reset" data-coremap-reset onClick={reset}>
            {resetLabel}
          </button>
        </div>
      </div>

      <p className="coremap__hint reading-text">{hint}</p>
    </div>
  );
}
