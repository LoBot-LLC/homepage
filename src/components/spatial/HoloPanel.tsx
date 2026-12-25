/**
 * `<HoloPanel>` — CSS-3D holographic prism/slab surface with optional pointer tilt + glare.
 *
 * Import: `import { HoloPanel } from "@/components/spatial/HoloPanel";`
 *
 * Props:
 *  - `children`       Panel content (links/buttons inside remain fully clickable).
 *  - `variant?`       `"glass" | "solid" | "prism"` surface treatment (default `"prism"`).
 *  - `intensity?`     Max pointer tilt in degrees (default 8; total range is 2×).
 *  - `glare?`         Show moving glare highlight (default true).
 *  - `as?`            Root semantic tag: `"div" | "article" | "li" | "section"`.
 *  - `className?`     Classes on the `.holo-panel` surface (radius/padding/colour overrides).
 *  - `innerClassName?` Classes on the `.holo-panel-inner` content wrapper.
 *  - `id?`, `style?`, `data-testid?` forwarded to the surface element.
 *
 * Tilt uses GSAP `quickTo` on rotationX/rotationY and is automatically disabled for touch
 * pointers, coarse-pointer devices and `prefers-reduced-motion: reduce`.
 */
"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from "react";
import { gsap, isFinePointer, prefersReducedMotion } from "@/lib/motion";

export type HoloPanelVariant = "glass" | "solid" | "prism";

export type HoloPanelProps = {
  children: ReactNode;
  className?: string;
  stageClassName?: string;
  innerClassName?: string;
  variant?: HoloPanelVariant;
  intensity?: number;
  glare?: boolean;
  as?: "div" | "article" | "li" | "section";
  id?: string;
  style?: CSSProperties;
  "data-testid"?: string;
};

type QuickFns = {
  rx?: (v: number) => void;
  ry?: (v: number) => void;
  gx?: (v: number) => void;
  gy?: (v: number) => void;
  go?: (v: number) => void;
};

export function HoloPanel({
  children,
  className = "",
  stageClassName = "",
  innerClassName = "",
  variant = "prism",
  intensity = 8,
  glare = true,
  as = "div",
  id,
  style,
  "data-testid": dataTestId,
}: HoloPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);
  const quickRef = useRef<QuickFns>({});

  useEffect(() => {
    const el = panelRef.current;
    if (!el || prefersReducedMotion() || !isFinePointer()) return;

    gsap.set(el, { transformStyle: "preserve-3d" });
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
      go = gsap.quickTo(glareEl, "opacity", { duration: 0.25, ease: "power2.out" });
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
      gsap.set(el, { clearProps: "transform,transformStyle" });
      if (glareEl) gsap.set(glareEl, { clearProps: "transform,opacity" });
    };
  }, [glare]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = panelRef.current;
    const q = quickRef.current;
    if (!el || !q.rx || !q.ry) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    q.ry(nx * intensity * 2);
    q.rx(-ny * intensity * 2);
    if (q.gx && q.gy && q.go) {
      q.gx(nx * rect.width * 0.7);
      q.gy(ny * rect.height * 0.7);
      q.go(1);
    }
  };

  const onPointerLeave = () => {
    const q = quickRef.current;
    q.rx?.(0);
    q.ry?.(0);
    q.go?.(0);
  };

  const Tag = as as "div";

  return (
    <div
      className={`holo-panel-stage ${stageClassName}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <Tag
        ref={panelRef as Ref<HTMLDivElement>}
        id={id}
        style={style}
        data-testid={dataTestId}
        className={`holo-panel holo-panel--${variant} ${className}`}
      >
        <div className={`holo-panel-inner ${innerClassName}`}>{children}</div>
        {glare && <span ref={glareRef} aria-hidden="true" className="holo-glare" />}
      </Tag>
    </div>
  );
}

export default HoloPanel;
