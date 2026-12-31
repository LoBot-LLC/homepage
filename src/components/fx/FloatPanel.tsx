"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { gsap } from "@/lib/gsap";
import { world } from "@/lib/world";

/**
 * FloatPanel — an interactive CSS-3D instrument panel.
 *
 * The DOM copy stays real, selectable text, but reads as a physical plate
 * floating in the same universe as the WebGL stage: pointer position drives a
 * subtle rotateX/rotateY tilt plus a translateZ lift, all via GSAP `quickTo`
 * writing CSS custom properties straight to the surface (no per-move React
 * state). The root carries `data-no-world-drag` so dragging inside a panel
 * selects text instead of orbiting the world.
 *
 * Tilt is fine-pointer only and disabled under reduced motion; touch and
 * reduced-motion visitors keep the static floating surface with a lightweight
 * CSS hover/focus-within lift.
 */
type FloatPanelProps = Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "style"> & {
  children: ReactNode;
  /** Surface classes (padding, radius, surface colour, border…). */
  className?: string;
  /** Wrapper classes (layout, grid column, margins, sticky positioning…). */
  wrapperClassName?: string;
  /** Maximum tilt in degrees on each axis. */
  max?: number;
  /** Hover / focus-within lift along the Z axis in pixels. */
  lift?: number;
  as?: ElementType;
  /** Decorative tether light streak along the top edge. */
  tether?: boolean;
  tone?: "teal" | "rose";
  style?: CSSProperties;
  surfaceStyle?: CSSProperties;
};

export function FloatPanel({
  children,
  className = "",
  wrapperClassName = "",
  max = 6,
  lift = 18,
  as: Tag = "div",
  tether = false,
  tone = "teal",
  style,
  surfaceStyle,
  ...rest
}: FloatPanelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;

    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canTilt = () => fineMq.matches && !reduceMq.matches && !world.reduced;

    const state = { rx: 0, ry: 0, z: 0 };
    const write = () => {
      surface.style.setProperty("--fp-rx", `${state.rx.toFixed(3)}deg`);
      surface.style.setProperty("--fp-ry", `${state.ry.toFixed(3)}deg`);
      surface.style.setProperty("--fp-z", `${state.z.toFixed(2)}px`);
    };

    const qx = gsap.quickTo(state, "rx", { duration: 0.5, ease: "power3.out", onUpdate: write });
    const qy = gsap.quickTo(state, "ry", { duration: 0.5, ease: "power3.out", onUpdate: write });
    const qz = gsap.quickTo(state, "z", { duration: 0.45, ease: "power3.out", onUpdate: write });

    const onMove = (event: PointerEvent) => {
      if (!canTilt()) return;
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      qx((0.5 - py) * max * 2);
      qy((px - 0.5) * max * 2);
      surface.style.setProperty("--fp-mx", `${(px * 100).toFixed(1)}%`);
      surface.style.setProperty("--fp-my", `${(py * 100).toFixed(1)}%`);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !canTilt()) return;
      qz(lift);
    };

    const onLeave = () => {
      qx(0);
      qy(0);
      qz(0);
    };

    const onFocusIn = () => {
      if (!canTilt()) return;
      qz(lift);
    };

    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && root.contains(next)) return;
      if (!root.matches(":hover")) qz(0);
    };

    const syncPointerMode = () => {
      root.dataset.fpPointer = fineMq.matches ? "fine" : "coarse";
      if (!canTilt()) {
        qx(0);
        qy(0);
        qz(0);
      }
    };

    syncPointerMode();
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    fineMq.addEventListener?.("change", syncPointerMode);
    reduceMq.addEventListener?.("change", syncPointerMode);

    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      fineMq.removeEventListener?.("change", syncPointerMode);
      reduceMq.removeEventListener?.("change", syncPointerMode);
      gsap.killTweensOf(state);
      surface.style.removeProperty("--fp-rx");
      surface.style.removeProperty("--fp-ry");
      surface.style.removeProperty("--fp-z");
      surface.style.removeProperty("--fp-mx");
      surface.style.removeProperty("--fp-my");
    };
  }, [max, lift]);

  const tetherVia = tone === "rose" ? "via-rose-400/70" : "via-teal-300/70";
  const tetherDot = tone === "rose" ? "bg-rose-400/80" : "bg-teal-300/80";

  return (
    <Tag
      ref={rootRef}
      data-no-world-drag
      data-fp-panel="true"
      className={`group ${wrapperClassName}`}
      style={{ perspective: "1400px", transformStyle: "preserve-3d", ...style }}
      {...rest}
    >
      <div
        ref={surfaceRef}
        data-fp-surface="true"
        className={`relative isolate w-full transition-[transform,box-shadow,border-color] duration-300 ease-out will-change-transform group-hover:-translate-y-0.5 group-focus-within:-translate-y-0.5 group-hover:shadow-[0_30px_90px_-48px_rgba(45,212,191,0.55)] group-focus-within:shadow-[0_30px_90px_-48px_rgba(45,212,191,0.55)] group-hover:border-teal-400/30 group-focus-within:border-teal-400/30 ${className}`}
        style={{
          transform:
            "translate3d(0, 0, var(--fp-z, 0px)) rotateX(var(--fp-rx, 0deg)) rotateY(var(--fp-ry, 0deg))",
          transformStyle: "preserve-3d",
          ...surfaceStyle,
        }}
      >
        {tether && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-6 z-10 h-px w-28 bg-gradient-to-r from-transparent ${tetherVia} to-transparent opacity-80`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-[calc(1.5rem+7rem)] z-10 h-1 w-1 -translate-y-1/2 rounded-full ${tetherDot}`}
            />
          </>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
          style={{
            background:
              "radial-gradient(420px circle at var(--fp-mx, 50%) var(--fp-my, 50%), rgba(94, 234, 212, 0.14), transparent 65%)",
          }}
        />
        {children}
      </div>
    </Tag>
  );
}
