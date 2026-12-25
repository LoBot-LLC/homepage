/**
 * `<TiltCard>` — pointer-driven 3D tilt wrapper.
 *
 * Import: `import { TiltCard } from "@/components/three/TiltCard";`
 *
 * Props:
 *  - `children`    Card content (links/buttons inside stay fully clickable).
 *  - `className?`  Classes for the tilt element (add matching border radius, e.g. `rounded-3xl`).
 *  - `intensity?`  Max tilt in degrees (default 9).
 *  - `glare?`      Show a moving highlight (default true).
 *
 * Uses GSAP `quickTo` on `rotationX` / `rotationY` with a 900px perspective. Automatically
 * disabled for touch pointers (`pointerType !== "mouse"`), fine-pointer-less devices, and
 * `prefers-reduced-motion: reduce`. Resets smoothly on pointer leave.
 */
"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

export type TiltCardProps = {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
};

type QuickFns = {
  rx?: (v: number) => void;
  ry?: (v: number) => void;
  gx?: (v: number) => void;
  gy?: (v: number) => void;
  go?: (v: number) => void;
};

export function TiltCard({ children, className = "", intensity = 9, glare = true }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<QuickFns>({});

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    if (
      typeof window.matchMedia === "function" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    gsap.set(el, { transformPerspective: 900, transformStyle: "preserve-3d" });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.45, ease: "power3.out" });

    const glareEl = glareRef.current;
    let gx: ((v: number) => void) | undefined;
    let gy: ((v: number) => void) | undefined;
    let go: ((v: number) => void) | undefined;
    if (glareEl) {
      gsap.set(glareEl, { opacity: 0 });
      gx = gsap.quickTo(glareEl, "x", { duration: 0.4, ease: "power3.out" });
      gy = gsap.quickTo(glareEl, "y", { duration: 0.4, ease: "power3.out" });
      go = gsap.quickTo(glareEl, "opacity", { duration: 0.3, ease: "power2.out" });
    }

    quickRef.current = {
      rx: (v) => rx(v),
      ry: (v) => ry(v),
      gx: gx ? (v) => gx(v) : undefined,
      gy: gy ? (v) => gy(v) : undefined,
      go: go ? (v) => go(v) : undefined,
    };

    return () => {
      quickRef.current = {};
      gsap.killTweensOf(el);
      if (glareEl) gsap.killTweensOf(glareEl);
      gsap.set(el, { clearProps: "transform,transformPerspective,transformStyle" });
      if (glareEl) gsap.set(glareEl, { clearProps: "transform,opacity" });
    };
  }, [glare]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = cardRef.current;
    const q = quickRef.current;
    if (!el || !q.rx || !q.ry) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    q.ry(nx * intensity * 2);
    q.rx(-ny * intensity * 2);
    if (q.gx && q.gy && q.go) {
      q.gx(nx * rect.width * 0.6);
      q.gy(ny * rect.height * 0.6);
      q.go(1);
    }
  };

  const onPointerLeave = () => {
    const q = quickRef.current;
    q.rx?.(0);
    q.ry?.(0);
    q.go?.(0);
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card relative ${className}`}
      style={{ transformStyle: "preserve-3d" }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit] opacity-0"
        />
      )}
    </div>
  );
}
