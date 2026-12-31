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
import { gsap } from "@/lib/gsap";
import { getLiveAnchor, resetLiveAnchors } from "@/lib/live-anchors";
import { LiveObjectDom } from "./LiveObjectDom";
import {
  beginDrag,
  clearFocus,
  clearLiveObject,
  dragMove,
  endDrag,
  focusLivePiece,
  getLiveSnapshot,
  liveObject,
  nudgeKeyboard,
  resetLiveObject,
  setHover,
  subscribeLiveObject,
  triggerPulse,
  type LiveSnapshot,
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
 * 3D-anchored floating hotspot definition supplied by the caller.
 *
 * `piece` maps to the shared interaction store and the 3D nodes:
 *   2 = Brent Oil   3 = Electricity   4 = Water   5 = AI Core
 * (1 is the composed core in the legacy core/portal compositions.)
 * `label` / `sub` / `value` are plain strings from the caller's i18n
 * dictionary — this component renders them verbatim and hardcodes no copy.
 */
export type LiveHotspot = {
  id: string;
  piece: number;
  label: string;
  sub?: string;
  value?: string;
};

function LiveHotspots({
  hotspots,
  snapshot,
}: {
  hotspots: LiveHotspot[];
  snapshot: LiveSnapshot;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  // Hover/focus previews, a click locks: prefer the hovered hotspot, then fall
  // back to the locked/focused piece so a locked callout survives pointer-out.
  let openId: string | null = null;
  for (const hotspot of hotspots) {
    if (snapshot.hovered !== 0 && hotspot.piece === snapshot.hovered) {
      openId = hotspot.id;
      break;
    }
  }
  if (openId === null) {
    for (const hotspot of hotspots) {
      if (snapshot.focused !== 0 && hotspot.piece === snapshot.focused) {
        openId = hotspot.id;
        break;
      }
    }
  }

  // Per-frame projection read: allocation-light transforms, no React renders.
  useEffect(() => {
    const layerEl = layer.current;
    if (!layerEl) return;
    const count = hotspots.length;
    let width = layerEl.clientWidth;
    let height = layerEl.clientHeight;
    const curX = new Float32Array(count);
    const curY = new Float32Array(count);
    const curScale = new Float32Array(count).fill(1);
    const curOpacity = new Float32Array(count);
    let initialized = false;
    let raf = 0;
    let last = performance.now();

    const measure = () => {
      width = layerEl.clientWidth;
      height = layerEl.clientHeight;
    };
    window.addEventListener("resize", measure);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(layerEl);

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const reduced = world.reduced;
      const snap = reduced || !initialized;
      for (let i = 0; i < count; i += 1) {
        const hotspot = hotspots[i];
        const el = items.current[i];
        if (!el) continue;
        const anchor = getLiveAnchor(hotspot.piece);
        const tx = anchor ? anchor.x : 0.5;
        const ty = anchor ? anchor.y : 0.5;
        const ts = anchor ? anchor.scale : 1;
        const to = anchor && anchor.visible ? anchor.opacity : 0;
        if (snap) {
          curX[i] = tx;
          curY[i] = ty;
          curScale[i] = ts;
          curOpacity[i] = to;
        } else {
          const k = 1 - Math.exp(-12 * dt);
          curX[i] += (tx - curX[i]) * k;
          curY[i] += (ty - curY[i]) * k;
          curScale[i] += (ts - curScale[i]) * k;
          curOpacity[i] += (to - curOpacity[i]) * k;
        }
        const px = curX[i] * width;
        const py = curY[i] * height;
        el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
        el.style.opacity = curOpacity[i].toFixed(3);
        el.style.setProperty("--h-scale", curScale[i].toFixed(3));
        el.dataset.visible = curOpacity[i] > 0.02 ? "true" : "false";
        const side = curX[i] > 0.62 ? "left" : "right";
        if (el.dataset.side !== side) el.dataset.side = side;
      }
      initialized = true;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [hotspots]);

  // Entrance stagger (GSAP; skipped under reduced motion).
  useEffect(() => {
    const layerEl = layer.current;
    if (!layerEl) return;
    const els = layerEl.querySelectorAll<HTMLElement>(".live-hotspot__inner");
    if (!els.length) return;
    if (world.reduced) {
      gsap.set(els, { opacity: 1, y: 0, scale: 1 });
      return;
    }
    const tween = gsap.fromTo(
      els,
      { opacity: 0, y: 10, scale: 0.86 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out", stagger: 0.06 },
    );
    return () => {
      tween.kill();
    };
  }, [hotspots]);

  // Callout clip-open/close timeline (single open callout at a time).
  useEffect(() => {
    const layerEl = layer.current;
    if (!layerEl) return;
    const panels = layerEl.querySelectorAll<HTMLElement>("[data-hotspot-panel]");
    panels.forEach((panel) => {
      const open = panel.dataset.open === "true";
      if (world.reduced) {
        gsap.set(panel, {
          clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)",
          opacity: open ? 1 : 0,
          x: open ? 0 : -6,
        });
        return;
      }
      gsap.to(panel, {
        clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)",
        opacity: open ? 1 : 0,
        x: open ? 0 : -6,
        duration: open ? 0.42 : 0.2,
        ease: open ? "power3.out" : "power2.in",
        overwrite: true,
      });
    });
  }, [openId]);

  return (
    <div ref={layer} className="live-object__hotspots">
      {hotspots.map((hotspot, index) => {
        const open = openId === hotspot.id;
        const locked = snapshot.focused === hotspot.piece;
        const panelId = `live-hotspot-${hotspot.id}`;
        return (
          <div
            key={hotspot.id}
            ref={(el) => {
              items.current[index] = el;
            }}
            className="live-hotspot"
            data-piece={hotspot.piece}
            data-live-piece={hotspot.piece}
            data-open={open ? "true" : "false"}
            data-locked={locked ? "true" : "false"}
            data-visible="false"
          >
            <div className="live-hotspot__inner">
              <button
                type="button"
                className="live-hotspot__marker"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={hotspot.sub ? `${hotspot.label} — ${hotspot.sub}` : hotspot.label}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" && !liveObject.dragging) {
                    setHover(hotspot.piece);
                  }
                }}
                onPointerLeave={() => {
                  if (liveObject.hovered === hotspot.piece && !liveObject.dragging) {
                    setHover(0);
                  }
                }}
                onFocus={() => {
                  if (!liveObject.dragging) setHover(hotspot.piece);
                }}
                onBlur={() => {
                  if (liveObject.hovered === hotspot.piece && !liveObject.dragging) {
                    setHover(0);
                  }
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  focusLivePiece(hotspot.piece);
                }}
              >
                <span className="live-hotspot__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="hud-dot live-hotspot__dot" aria-hidden="true" />
              </button>
              <span className="live-hotspot__leader" aria-hidden="true" />
              <div
                className="live-hotspot__callout"
                id={panelId}
                data-hotspot-panel
                data-open={open ? "true" : "false"}
                aria-hidden={open ? undefined : true}
              >
                <span className="live-hotspot__label">{hotspot.label}</span>
                {hotspot.sub ? <span className="live-hotspot__sub">{hotspot.sub}</span> : null}
                {hotspot.value ? (
                  <span className="live-hotspot__value">{hotspot.value}</span>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Public entry point for the live interactive object.
 *
 * Stage selection:
 *  • WebGL (`webgl` / `lite` worlds, not reduced-motion) mounts `LiveObjectScene`
 *    once the stage approaches the viewport, inside an error boundary that falls
 *    back to the CSS-3D object on any failure.
 *  • Everything else (DOM tier, hardware acceleration off, reduced motion, or a
 *    failed WebGL context) renders `LiveObjectDom`, which shares the same
 *    interaction store so the controls, keyboard, drag and hotspots all still
 *    work.
 *
 * Optional `hotspots` mount a DOM layer whose markers follow the projected 3D
 * anchor positions and stay two-way synced with the 3D nodes.
 */
export function LiveObject({
  variant = "core",
  className = "",
  labels,
  hotspots,
}: {
  variant?: LiveVariant;
  className?: string;
  labels?: LiveObjectLabels;
  hotspots?: LiveHotspot[];
}) {
  const { mode } = useWorld();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(world.reduced);
  const [visible, setVisible] = useState(false);
  const [broken, setBroken] = useState(false);
  const [snapshot, setSnapshot] = useState<LiveSnapshot>(() => getLiveSnapshot());

  const pulseLabel = labels?.pulse ?? "Pulse orbit";
  const resetLabel = labels?.reset ?? "Reset orbit";
  const hintLabel = labels?.hint ?? "Drag to orbit · tap to pulse";
  const status = snapshot.status;

  const webgl = (mode === "webgl" || mode === "lite") && !reduced && !broken;
  const lite = mode === "lite" || world.quality === "low";
  const live = webgl && visible;
  const hotspotList = hotspots ?? [];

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

  // Status/focus readout: store transitions only, no per-frame React renders.
  useEffect(() => {
    const sync = () => setSnapshot(getLiveSnapshot());
    sync();
    return subscribeLiveObject((next) => setSnapshot(next));
  }, []);

  // Clear the store and anchors when the stage goes away.
  useEffect(
    () => () => {
      clearLiveObject();
      resetLiveAnchors();
    },
    [],
  );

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
    // Window-level move/up keeps the drag alive outside the stage without
    // stealing pointerup from the R3F canvas (node clicks need it).
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, []);

  const onKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      clearFocus();
      return;
    }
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
      data-dragging={snapshot.dragging ? "true" : "false"}
      /* Engaged = hotspot hovered/locked (or dragging): lets the CSS raise
         the stage chrome fast without per-frame React state or timers. */
      data-engaged={
        snapshot.dragging || snapshot.focused !== 0 || snapshot.hovered !== 0
          ? "true"
          : "false"
      }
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

        {hotspotList.length > 0 ? (
          <LiveHotspots hotspots={hotspotList} snapshot={snapshot} />
        ) : null}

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
