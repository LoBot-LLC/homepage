"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { LiveObjectDom } from "./LiveObjectDom";
import {
  beginDrag,
  clearLiveObject,
  dragMove,
  endDrag,
  getLiveSnapshot,
  liveObject,
  nudgeKeyboard,
  resetLiveObject,
  setHover,
  subscribeLiveObject,
  triggerPulse,
  type LiveStatus,
  type LiveVariant,
} from "@/lib/live-object";
import { useWorld } from "@/lib/use-world";
import { clamp, world } from "@/lib/world";

const Scene = dynamic(() => import("./LiveObjectScene"), { ssr: false });

class LiveObjectBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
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

export type LiveObjectLabels = {
  pulse?: string;
  reset?: string;
  hint?: string;
};

/**
 * Public entry point for the live interactive object.
 *
 * Stage selection:
 *  • WebGL (`webgl` / `lite` worlds, not reduced-motion) mounts `LiveObjectScene`
 *    once the stage approaches the viewport, inside an error boundary that falls
 *    back to the CSS-3D object on any failure.
 *  • Everything else (DOM tier, hardware acceleration off, reduced motion, or a
 *    failed WebGL context) renders `LiveObjectDom`, which shares the same
 *    interaction store so the controls, keyboard and drag all still work.
 *
 * The stage itself is focusable and handles pointer drag, keyboard rotation and
 * click/tap pulse; the HUD readout subscribes to store transitions only, never
 * to the frame loop.
 */
export function LiveObject({
  variant = "core",
  className = "",
  labels,
}: {
  variant?: LiveVariant;
  className?: string;
  labels?: LiveObjectLabels;
}) {
  const { mode } = useWorld();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(world.reduced);
  const [visible, setVisible] = useState(false);
  const [broken, setBroken] = useState(false);
  const [status, setStatus] = useState<LiveStatus>(() => getLiveSnapshot().status);

  const pulseLabel = labels?.pulse ?? "Pulse orbit";
  const resetLabel = labels?.reset ?? "Reset orbit";
  const hintLabel = labels?.hint ?? "Drag to orbit · tap to pulse";

  const webgl = (mode === "webgl" || mode === "lite") && !reduced && !broken;
  const lite = mode === "lite" || world.quality === "low";
  const live = webgl && visible;

  // Track reduced-motion changes (and keep the shared flag in sync).
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      world.reduced = media.matches;
      setReduced(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // Mount/park the WebGL canvas with viewport proximity.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "240px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Status readout: transitions only, no per-frame React renders.
  useEffect(() => {
    const sync = () => setStatus(getLiveSnapshot().status);
    sync();
    return subscribeLiveObject((snapshot) => setStatus(snapshot.status));
  }, []);

  // Clear the store when the stage goes away.
  useEffect(() => () => clearLiveObject(), []);

  // Pointer drag with inertia, plus click/tap pulse.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startT = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let moved = false;

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("button")) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startT = performance.now();
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = startT;
      moved = false;
      beginDrag();
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        /* pointer capture is best-effort */
      }
    };

    const onMove = (event: PointerEvent) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (!moved) {
        const total = Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY);
        if (total <= 6) return;
        moved = true;
        dragMove(event.clientX - startX, event.clientY - startY, (now - startT) / 1000);
      } else {
        dragMove(dx, dy, (now - lastT) / 1000);
      }
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = now;
    };

    const finish = (event: PointerEvent, cancelled: boolean) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
      pointerId = null;
      if (!moved) {
        liveObject.vx = 0;
        liveObject.vy = 0;
      }
      endDrag();
      if (!moved && !cancelled) triggerPulse();
      moved = false;
    };

    const onUp = (event: PointerEvent) => finish(event, false);
    const onCancel = (event: PointerEvent) => finish(event, true);

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
    };
  }, []);

  const onKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("button")) return;
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        nudgeKeyboard(-0.32, 0);
        break;
      case "ArrowRight":
        event.preventDefault();
        nudgeKeyboard(0.32, 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        nudgeKeyboard(0, -0.22);
        liveObject.keyboardTilt = clamp(liveObject.keyboardTilt, -0.95, 0.95);
        break;
      case "ArrowDown":
        event.preventDefault();
        nudgeKeyboard(0, 0.22);
        liveObject.keyboardTilt = clamp(liveObject.keyboardTilt, -0.95, 0.95);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        triggerPulse();
        break;
      default:
        break;
    }
  }, []);

  return (
    <div
      ref={root}
      className={`live-object${className ? ` ${className}` : ""}`}
      data-variant={variant}
      data-live-mode={webgl ? "webgl" : "dom"}
    >
      <div
        ref={stage}
        className="live-object__stage"
        tabIndex={0}
        role="application"
        aria-label={`${hintLabel}. ${pulseLabel}: Enter or Space. ${resetLabel}.`}
        onKeyDown={onKeyDown}
        onPointerLeave={() => {
          if (!liveObject.dragging) setHover(0);
        }}
      >
        <div className="live-object__canvas" aria-hidden="true">
          {live ? (
            <LiveObjectBoundary onFail={() => setBroken(true)}>
              <Scene variant={variant} lite={lite} />
            </LiveObjectBoundary>
          ) : (
            <LiveObjectDom variant={variant} />
          )}
        </div>

        <p className="live-object__status" data-status={status} aria-live="polite">
          <span className="live-object__dot" aria-hidden="true" />
          {status}
        </p>

        <p className="live-object__hint" aria-hidden="true">
          {hintLabel}
        </p>

        <div className="live-object__controls">
          <button
            type="button"
            className="live-object__btn"
            onClick={() => triggerPulse()}
            aria-label={pulseLabel}
          >
            {pulseLabel}
          </button>
          <button
            type="button"
            className="live-object__btn"
            onClick={() => resetLiveObject()}
            aria-label={resetLabel}
          >
            {resetLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
