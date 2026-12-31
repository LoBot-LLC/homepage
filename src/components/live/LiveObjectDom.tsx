"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import {
  projectRigPoint,
  writeStageAnchorFromPixels,
  type ProjectedPoint,
} from "@/lib/live-anchors";
import {
  focusLivePiece,
  liveObject,
  setHover,
  stepLiveObject,
  type LiveVariant,
} from "@/lib/live-object";
import { damp, world } from "@/lib/world";

const SAT_ANGLES = [0, 62, 128, 196, 252, 310];
const MAX_PIECES = 8;
const DEG = Math.PI / 180;

/**
 * DOM fallback for the Signal Horizon composition. Local coordinates are in
 * CSS rig space (x right, y down, z toward viewer), normalized to the rig
 * radius — the same space `projectRigPoint` uses to place the nodes and publish
 * anchor positions for the floating hotspots.
 */
const DOM_SIGNAL_NODES = [
  { piece: 2, x: -0.72, y: 0.04, z: -0.28, baseY: 0.36, phase: 0.0, speed: 0.52, event: 0.4 },
  { piece: 3, x: -0.24, y: -0.02, z: 0.1, baseY: 0.3, phase: 1.6, speed: 0.41, event: 2.7 },
  { piece: 4, x: 0.24, y: -0.1, z: 0.34, baseY: 0.24, phase: 3.0, speed: 0.47, event: 5.2 },
  { piece: 5, x: 0.72, y: -0.2, z: 0.14, baseY: 0.18, phase: 4.3, speed: 0.37, event: 7.5 },
];

function satelliteCount(variant: LiveVariant) {
  if (variant === "nebula") return 6;
  if (variant === "portal") return 4;
  return 5;
}

function domEvent(t: number, offset: number) {
  const period = 9.5;
  const local = (((t + offset) % period) + period) % period;
  const dur = 0.55;
  if (local > dur) return 0;
  const k = local / dur;
  const attack = k < 0.08 ? k / 0.08 : 1;
  return attack * Math.exp(-k * 4.2);
}

/**
 * CSS-3D fallback for the live object.
 *
 * Used when the GPU probe selects the DOM tier (hardware acceleration off), when
 * the WebGL scene throws, and under prefers-reduced-motion. The 3D space is real
 * and shares the same interaction store as the WebGL scene, so drag, hover,
 * keyboard, pulse and focus behave identically with or without a GPU. It also
 * computes the same anchor screen positions for the floating hotspot layer.
 */
export function LiveObjectDom({ variant = "core" }: { variant?: LiveVariant }) {
  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const satCount = satelliteCount(variant);
  const signal = variant === "horizon" || variant === "nebula";

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const onMove = (event: PointerEvent) => {
      if (liveObject.dragging) return;
      const target = event.target as HTMLElement | null;
      const piece = target?.closest<HTMLElement>("[data-live-piece]");
      const id = piece ? Number(piece.dataset.livePiece) : 0;
      setHover(Number.isFinite(id) ? id : 0);
    };
    const onLeave = () => setHover(0);
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const piece = target?.closest<HTMLElement>("[data-live-piece]");
      if (!piece) return;
      const id = Number(piece.dataset.livePiece);
      if (Number.isFinite(id) && id >= 1 && id < MAX_PIECES) focusLivePiece(id);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
    };
  }, []);

  // Entrance reveal, skipped under reduced motion so the pose is already still.
  useEffect(() => {
    const layer = intro.current;
    if (!layer || world.reduced) return;
    const tween = gsap.fromTo(
      layer,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.95, ease: "power3.out" },
    );
    return () => {
      tween.kill();
    };
  }, [variant]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const rig = el.querySelector<HTMLElement>(".live-object__rig");
    const curves = el.querySelector<HTMLElement>(".live-object__signal-curves");

    const pieceEls: (HTMLElement | null)[] = [];
    for (let id = 1; id < MAX_PIECES; id += 1) {
      pieceEls[id] = el.querySelector<HTMLElement>(`[data-live-piece="${id}"]`);
    }
    const energies = new Float32Array(MAX_PIECES);
    const dims = new Float32Array(MAX_PIECES);
    dims.fill(1);
    const nodes = pieceEls;
    let lastHovered = -1;
    let lastFocused = -1;
    let raf = 0;
    let last = performance.now();
    let clock = 0;

    // The product nebula stage runs ~70vh, far larger than the boxed widget
    // this fallback was built for: scale the pulse amplitude with the stage
    // (clamped) so the burst reads at full-bleed size, and keep small stages
    // at unity. Measured on resize only — never per frame.
    let amp = 1;
    let stageW = el.clientWidth;
    let stageH = el.clientHeight;
    let rigSize = 0;
    let signalRadius = 0;
    const measure = () => {
      stageW = el.clientWidth;
      stageH = el.clientHeight;
      amp = Math.min(1.5, Math.max(1, stageH / 560));
      rigSize = Math.min(stageH * 0.62, 340, stageW * 0.8);
      signalRadius = Math.min(stageW * 0.44, stageH * 0.58);
    };
    measure();
    window.addEventListener("resize", measure);

    const projected: ProjectedPoint = { x: 0, y: 0, z: 0, scale: 1 };
    const projectedBase: ProjectedPoint = { x: 0, y: 0, z: 0, scale: 1 };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const reduced = world.reduced;
      stepLiveObject(dt, reduced);
      const s = liveObject;
      clock = (clock + (reduced ? 0 : dt)) % 10000;

      // Rotation + pulse are expressed as CSS variables the stylesheet reads.
      // The deg-per-radian multipliers match `projectRigPoint` so hotspots and
      // DOM nodes travel through the same arc.
      if (rig) {
        rig.style.setProperty("--rx", `${(-s.rotX * 30).toFixed(2)}deg`);
        rig.style.setProperty("--ry", `${(s.rotY * 44).toFixed(2)}deg`);
      }
      el.style.setProperty("--pulse", ((reduced ? s.pulse * 0.3 : s.pulse) * amp).toFixed(3));
      el.style.setProperty("--hover", (reduced ? (s.hovered !== 0 ? 1 : 0) : s.hover).toFixed(3));

      if (lastHovered !== s.hovered) {
        lastHovered = s.hovered;
        el.dataset.hovered = String(s.hovered);
      }
      if (lastFocused !== s.focused) {
        lastFocused = s.focused;
        el.dataset.focused = String(s.focused);
        for (let id = 1; id < MAX_PIECES; id += 1) {
          if (!nodes[id]) continue;
          const dim = s.focused !== 0 && s.focused !== id ? 0.45 : 1;
          if (Math.abs(dim - dims[id]) > 0.001) {
            dims[id] = dim;
            nodes[id]!.style.setProperty("--dim", dim.toFixed(2));
          }
        }
      }

      for (let id = 1; id < MAX_PIECES; id += 1) {
        const target = s.hovered === id || s.focused === id ? 1 : 0;
        const energy = reduced ? target : damp(energies[id], target, 14, dt);
        if (Math.abs(energy - energies[id]) > 0.001) {
          energies[id] = energy;
          const piece = pieceEls[id];
          if (piece) piece.style.setProperty("--on", energy.toFixed(3));
        }
      }

      if (signal) {
        const cx = stageW * 0.5;
        const cy = stageH * 0.5;
        if (curves) {
          curves.style.transform = `perspective(900px) rotateX(${(-s.rotX * 30).toFixed(2)}deg) rotateY(${(s.rotY * 44).toFixed(2)}deg)`;
        }
        for (let i = 0; i < DOM_SIGNAL_NODES.length; i += 1) {
          const node = DOM_SIGNAL_NODES[i];
          const drift = reduced ? 0 : Math.sin(clock * node.speed + node.phase) * 0.04;
          const ev = reduced ? 0 : domEvent(clock, node.event);
          const ly = node.y + drift - ev * 0.07 - s.pulse * 0.03;
          projectRigPoint(
            node.x,
            ly,
            node.z,
            s.rotX,
            s.rotY,
            signalRadius,
            900,
            cx,
            cy,
            projected,
          );
          projectRigPoint(
            node.x,
            node.baseY,
            node.z,
            s.rotX,
            s.rotY,
            signalRadius,
            900,
            cx,
            cy,
            projectedBase,
          );
          const pieceEl = pieceEls[node.piece];
          if (pieceEl) {
            pieceEl.style.transform = `translate3d(${projected.x.toFixed(2)}px, ${projected.y.toFixed(2)}px, 0)`;
            pieceEl.style.setProperty(
              "--stem",
              `${Math.max(10, projectedBase.y - projected.y).toFixed(1)}px`,
            );
            pieceEl.style.setProperty("--event", ev.toFixed(3));
          }
          writeStageAnchorFromPixels(
            node.piece,
            projected.x,
            projected.y,
            stageW,
            stageH,
            projected.scale,
            projected.z < 900,
            projected,
          );
        }
      } else {
        const cx = stageW * 0.5;
        const cy = stageH * 0.5;
        const radius = rigSize * 0.5;
        for (let i = 0; i < satCount; i += 1) {
          const angle = SAT_ANGLES[i] * DEG;
          const lx = Math.sin(angle) * 0.92;
          const ly = -Math.cos(angle) * 0.92;
          projectRigPoint(lx, ly, 0, s.rotX, s.rotY, radius, 900, cx, cy, projected);
          writeStageAnchorFromPixels(
            i + 2,
            projected.x,
            projected.y,
            stageW,
            stageH,
            projected.scale,
            true,
            projected,
          );
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [variant, satCount, signal]);

  return (
    <div ref={root} className="live-object__dom" data-variant={variant} data-live-dom>
      <div ref={intro} className="live-object__intro">
        {signal ? (
          <div className="live-object__signal">
            <svg
              className="live-object__signal-curves"
              viewBox="0 0 400 260"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0,190 C 80,178 140,164 200,150 S 330,122 400,104" />
              <path d="M0,164 C 80,154 140,140 200,124 S 330,96 400,76" />
              <path d="M0,140 C 80,132 140,118 200,100 S 330,70 400,48" />
            </svg>
            {DOM_SIGNAL_NODES.map((node) => (
              <span
                key={node.piece}
                className="live-object__signal-node"
                data-live-piece={node.piece}
              >
                <span className="live-object__signal-stem" aria-hidden="true" />
                <span className="live-object__signal-head" aria-hidden="true" />
              </span>
            ))}
          </div>
        ) : (
          <div className="live-object__rig">
            <div className="live-object__core" data-live-piece="1">
              <span className="live-object__face live-object__face--a" aria-hidden="true" />
              <span className="live-object__face live-object__face--b" aria-hidden="true" />
              <span className="live-object__face live-object__face--c" aria-hidden="true" />
              <span className="live-object__shell" aria-hidden="true" />
              <span className="live-object__flash" aria-hidden="true" />
            </div>

            <span className="live-object__ring live-object__ring--a" aria-hidden="true" />
            <span className="live-object__ring live-object__ring--b" aria-hidden="true" />
            <span className="live-object__ring live-object__ring--c" aria-hidden="true" />
            {variant === "portal" ? (
              <span className="live-object__portal" aria-hidden="true" />
            ) : null}

            {SAT_ANGLES.slice(0, satCount).map((angle, i) => (
              <span
                key={i}
                className="live-object__sat-orbit"
                style={{ ["--a" as string]: `${angle}deg` }}
                aria-hidden="true"
              >
                <span className="live-object__sat" data-live-piece={i + 2} />
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
