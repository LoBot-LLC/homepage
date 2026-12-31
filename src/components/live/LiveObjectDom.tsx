"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import {
  liveObject,
  setHover,
  stepLiveObject,
  type LiveVariant,
} from "@/lib/live-object";
import { damp, world } from "@/lib/world";

const SAT_ANGLES = [0, 62, 128, 196, 252, 310];
const MAX_PIECES = 8;

function satelliteCount(variant: LiveVariant) {
  if (variant === "nebula") return 6;
  if (variant === "portal") return 4;
  return 5;
}

/**
 * CSS-3D fallback for the live object.
 *
 * Used when the GPU probe selects the DOM tier (hardware acceleration off), when
 * the WebGL scene throws, and under prefers-reduced-motion. The 3D space is real
 * — `perspective` + `preserve-3d` with layered faces, rings and satellites —
 * and it shares the same interaction store as the WebGL scene, so drag, hover,
 * keyboard and pulse behave identically with or without a GPU.
 */
export function LiveObjectDom({ variant = "core" }: { variant?: LiveVariant }) {
  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const satCount = satelliteCount(variant);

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
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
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
    const rig = el?.querySelector<HTMLElement>(".live-object__rig");
    if (!el || !rig) return;

    const pieceEls: (HTMLElement | null)[] = [];
    for (let id = 1; id < MAX_PIECES; id += 1) {
      pieceEls[id] = el.querySelector<HTMLElement>(`[data-live-piece="${id}"]`);
    }
    const energies = new Float32Array(MAX_PIECES);
    let lastHovered = -1;
    let raf = 0;
    let last = performance.now();

    // The product nebula stage runs ~70vh, far larger than the boxed widget
    // this fallback was built for: scale the pulse amplitude with the stage
    // (clamped) so the burst reads at full-bleed size, and keep small stages
    // at unity. Measured on resize only — never per frame.
    let amp = 1;
    const measure = () => {
      amp = Math.min(1.5, Math.max(1, el.clientHeight / 560));
    };
    measure();
    window.addEventListener("resize", measure);

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const reduced = world.reduced;
      stepLiveObject(dt, reduced);
      const s = liveObject;

      // Rotation + pulse are expressed as CSS variables the stylesheet reads.
      // The deg-per-radian multipliers are tuned toward the WebGL scene's
      // rotation ranges (rotX·0.72rad ≈ 41°, rotY in radians) so both tiers
      // orbit through a comparable arc; the DOM rig keeps a little less yaw
      // so its wide rings never clip the stage edges.
      rig.style.setProperty("--rx", `${(-s.rotX * 30).toFixed(2)}deg`);
      rig.style.setProperty("--ry", `${(s.rotY * 44).toFixed(2)}deg`);
      el.style.setProperty("--pulse", ((reduced ? s.pulse * 0.3 : s.pulse) * amp).toFixed(3));
      el.style.setProperty("--hover", (reduced ? (s.hovered !== 0 ? 1 : 0) : s.hover).toFixed(3));

      if (lastHovered !== s.hovered) {
        lastHovered = s.hovered;
        el.dataset.hovered = String(s.hovered);
      }

      for (let id = 1; id < MAX_PIECES; id += 1) {
        const target = s.hovered === id ? 1 : 0;
        const energy = reduced ? target : damp(energies[id], target, 14, dt);
        if (Math.abs(energy - energies[id]) > 0.001) {
          energies[id] = energy;
          const piece = pieceEls[id];
          if (piece) piece.style.setProperty("--on", energy.toFixed(3));
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [variant]);

  return (
    <div ref={root} className="live-object__dom" data-variant={variant} data-live-dom>
      <div ref={intro} className="live-object__intro">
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
      </div>
    </div>
  );
}
