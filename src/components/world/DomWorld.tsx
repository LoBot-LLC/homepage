"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { world } from "@/lib/world";
import { useApp } from "@/components/Providers";
import { scrollToTarget } from "@/lib/scroll";
import {
  UNIVERSE_OBJECTS,
  dragExceedsThreshold,
  finishUniverseScan,
  getServerUniverseState,
  getUniverseState,
  hoverUniverse,
  orbitFromDrag,
  resetUniverse,
  rotateUniverse,
  rotationFromDrag,
  scanUniverse,
  selectUniverse,
  setUniverseDrag,
  setUniverseOrbit,
  setUniverseRotation,
  subscribeUniverse,
  universeObject,
  type UniverseId,
  type UniverseRotation,
} from "@/lib/universe";

type CssUniverseDrag = {
  pointerId: number;
  mode: "object" | "orbit";
  id: UniverseId | null;
  startX: number;
  startY: number;
  startRotation: UniverseRotation;
  startOrbit: UniverseRotation;
  moved: boolean;
  captureTarget: HTMLElement;
} | null;

/**
 * The CSS-3D world: a server-rendered, GPU-cheap backdrop made of real 3D
 * transforms (perspective + preserve-3d, no WebGL).
 *
 * Two jobs:
 *  1. it is the first paint, so the page never looks empty while the WebGL
 *     scene compiles its shaders;
 *  2. it is the permanent fallback when WebGL cannot be created at all
 *     (hardware acceleration off, blocklisted driver, WebGL1-only browser).
 */
export function DomWorld({ active, zone = 1.5 }: { active: boolean; zone?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const { t } = useApp();
  const universe = useSyncExternalStore(subscribeUniverse, getUniverseState, getServerUniverseState);
  const drag = useRef<CssUniverseDrag>(null);
  const suppressClick = useRef<UniverseId | null>(null);
  const scanTimer = useRef<number | null>(null);

  const clearScanTimer = useCallback(() => {
    if (scanTimer.current !== null) {
      window.clearTimeout(scanTimer.current);
      scanTimer.current = null;
    }
  }, []);

  const travelTo = useCallback((id: UniverseId) => {
    selectUniverse(id);
    scrollToTarget(`#${universeObject(id).chapterId}`, -80);
  }, []);

  const runScan = useCallback((id?: UniverseId) => {
    if (id) selectUniverse(id);
    if (getUniverseState().scanning) return;
    clearScanTimer();
    scanUniverse();
    scanTimer.current = window.setTimeout(() => {
      scanTimer.current = null;
      finishUniverseScan();
    }, 1200);
  }, [clearScanTimer]);

  const releaseCapture = useCallback((current: NonNullable<CssUniverseDrag>) => {
    try {
      if (current.captureTarget.hasPointerCapture(current.pointerId)) {
        current.captureTarget.releasePointerCapture(current.pointerId);
      }
    } catch {
      // Capture is optional in embedded browsers; the gesture still finishes.
    }
  }, []);

  const cancelDrag = useCallback(() => {
    const current = drag.current;
    if (!current) return;
    if (current.mode === "object" && current.id) {
      setUniverseRotation(current.id, current.startRotation);
    } else {
      setUniverseOrbit(current.startOrbit);
    }
    drag.current = null;
    setUniverseDrag(false);
    releaseCapture(current);
  }, [releaseCapture]);

  useEffect(() => {
    const onBlur = () => cancelDrag();
    const onVisibility = () => {
      if (document.hidden) cancelDrag();
    };
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      clearScanTimer();
      cancelDrag();
    };
  }, [cancelDrag, clearScanTimer]);

  const beginDrag = (event: ReactPointerEvent<HTMLElement>, id: UniverseId | null) => {
    if (!active || drag.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (!id && (event.target as HTMLElement).closest("button, a, input, textarea, select, [role='button']")) return;
    event.stopPropagation();
    suppressClick.current = null;
    const current = getUniverseState();
    const startRotation = id ? { ...current.rotations[id] } : { x: 0, y: 0 };
    const startOrbit = { ...current.orbit };
    const captureTarget = event.currentTarget as HTMLElement;
    drag.current = {
      pointerId: event.pointerId,
      mode: id ? "object" : "orbit",
      id,
      startX: event.clientX,
      startY: event.clientY,
      startRotation,
      startOrbit,
      moved: false,
      captureTarget,
    };
    setUniverseDrag(true, id);
    try {
      captureTarget.setPointerCapture(event.pointerId);
    } catch {
      // Window-level pointerup/cancel and the HTML controls remain available.
    }
    if (event.pointerType === "mouse") event.preventDefault();
  };

  const moveDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved && dragExceedsThreshold(current.startX, current.startY, event.clientX, event.clientY)) {
      current.moved = true;
      if (current.mode === "object" && current.id) selectUniverse(current.id);
    }
    if (!current.moved) return;
    if (current.mode === "object" && current.id) {
      setUniverseRotation(current.id, rotationFromDrag(current.startRotation, dx, dy));
    } else {
      setUniverseOrbit(orbitFromDrag(current.startOrbit, dx, dy));
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLElement>, cancelled = false) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (cancelled) {
      if (current.mode === "object" && current.id) setUniverseRotation(current.id, current.startRotation);
      else setUniverseOrbit(current.startOrbit);
    } else if (current.moved) {
      const dx = event.clientX - current.startX;
      const dy = event.clientY - current.startY;
      if (current.mode === "object" && current.id) {
        setUniverseRotation(current.id, rotationFromDrag(current.startRotation, dx, dy));
        suppressClick.current = current.id;
      } else {
        setUniverseOrbit(orbitFromDrag(current.startOrbit, dx, dy));
      }
    }
    drag.current = null;
    setUniverseDrag(false);
    releaseCapture(current);
  };

  const onObjectKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, id: UniverseId) => {
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-36, 0],
      ArrowRight: [36, 0],
      ArrowUp: [0, -36],
      ArrowDown: [0, 36],
    };
    const delta = deltas[event.key];
    if (delta) {
      event.preventDefault();
      event.stopPropagation();
      selectUniverse(id);
      rotateUniverse(id, delta[0], delta[1]);
      return;
    }
    if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      resetUniverse();
    } else if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      runScan(id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelDrag();
      finishUniverseScan();
    }
  };

  useGSAP(
    () => {
      if (!active || world.reduced) return;
      // ScrollTrigger already guards reduced motion; this keeps the tweens out
      // of the timeline for visitors who asked for less movement.
      if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

      // Depth drift: the three layers move at different rates while scrolling.
      gsap.to("[data-dom-layer='far']", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.2 },
      });
      gsap.to("[data-dom-layer='near']", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      gsap.to("[data-dom-travel]", {
        rotateX: -8,
        rotateY: 14,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.5 },
      });
    },
    { scope: root, dependencies: [active] },
  );

  useEffect(() => {
    if (!active || world.reduced) return;
    const onMove = (event: PointerEvent) => {
      if (!rig.current) return;
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      rig.current.style.setProperty("--dom-px", `${x * 12}px`);
      rig.current.style.setProperty("--dom-py", `${y * 9}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [active]);

  return (
    <div
      ref={root}
      className="dom-world"
      data-active={active ? "true" : "false"}
      style={
        {
          "--dom-zone": zone,
          "--universe-orbit-x": `${universe.orbit.x}rad`,
          "--universe-orbit-y": `${universe.orbit.y}rad`,
        } as CSSProperties
      }
      aria-hidden={active ? undefined : true}
      aria-label={active ? t.home.universe.viewportLabel : undefined}
      role={active ? "group" : undefined}
      data-universe-selected={universe.selected}
      data-universe-dragging={universe.dragging ? "true" : "false"}
      data-universe-scanning={universe.scanning ? "true" : "false"}
      onPointerDown={(event) => beginDrag(event, null)}
      onPointerMove={moveDrag}
      onPointerUp={(event) => endDrag(event)}
      onPointerCancel={(event) => endDrag(event, true)}
      onLostPointerCapture={(event) => endDrag(event, true)}
    >
      <div className="dom-world__sky" />
      <div className="dom-world__stars" />
      <div className="dom-world__comet" />

      <div className="dom-world__layer" data-dom-layer="far">
        <div className="dom-world__orb dom-world__orb--a" />
        <div className="dom-world__orb dom-world__orb--b" />
        <div className="dom-world__beam" />
      </div>

      <div className="dom-world__scene">
        <div ref={rig} className="dom-rig">
          <div className="dom-rig__travel" data-dom-travel>
            <div className="dom-rig__spin">
              <div className="dom-rig__core" />

              <div className="dom-ring dom-ring--a" />
              <div className="dom-ring dom-ring--b" />

              {UNIVERSE_OBJECTS.map((object, index) => {
                const selected = universe.selected === object.id;
                const rotation = universe.rotations[object.id];
                return (
                  <button
                    key={object.id}
                    type="button"
                    className={`dom-node dom-node--${index}${selected ? " is-selected" : ""}${universe.hovered === object.id ? " is-hovered" : ""}${universe.scanning && selected ? " is-scanning" : ""}`}
                    style={
                      {
                        "--universe-object-x": `${rotation.x}rad`,
                        "--universe-object-y": `${rotation.y}rad`,
                      } as CSSProperties
                    }
                    data-universe-css-object={object.id}
                    aria-label={t.home.universe.objectLabels[object.id]}
                    aria-pressed={selected}
                    tabIndex={active ? 0 : -1}
                    onPointerDown={(event) => beginDrag(event, object.id)}
                    onPointerEnter={() => {
                      if (!drag.current) hoverUniverse(object.id);
                    }}
                    onPointerLeave={() => {
                      if (!drag.current) hoverUniverse(null);
                    }}
                    onKeyDown={(event) => onObjectKeyDown(event, object.id)}
                    onClick={(event) => {
                      if (suppressClick.current === object.id) {
                        suppressClick.current = null;
                        event.preventDefault();
                        return;
                      }
                      travelTo(object.id);
                    }}
                  />
                );
              })}

              <div className="dom-cage">
                {Array.from({ length: 6 }).map((_, index) => (
                  <span key={index} className={`dom-cage__face dom-cage__face--${index}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dom-world__layer" data-dom-layer="near">
        <div className="dom-world__grid" />
      </div>

      <div className="dom-world__scan" />
    </div>
  );
}
