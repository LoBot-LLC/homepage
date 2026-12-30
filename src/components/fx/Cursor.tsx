"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Custom cursor: a precision dot with a lagging ring that reacts to targets. */
export function Cursor() {
  const layer = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (reduced || !window.matchMedia("(pointer: fine)").matches) {
      root.classList.remove("has-cursor");
      return;
    }

    root.classList.add("has-cursor");
    const layerElement = layer.current;

    const dotX = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3.out" });
    const dotY = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3.out" });
    const ringX = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3.out" });
    const ringY = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
      if (layer.current) layer.current.style.opacity = "1";
    };
    const onOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest("a, button, [data-cursor='hover']");
      gsap.to(ring.current, {
        width: target ? 74 : 46,
        height: target ? 74 : 46,
        borderColor: target ? "rgba(94,234,212,0.95)" : "rgba(234,255,251,0.7)",
        duration: 0.35,
        ease: "power3.out",
      });
    };
    const onLeave = () => {
      if (layer.current) layer.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      root.classList.remove("has-cursor");
      if (layerElement) layerElement.style.opacity = "0";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return (
    <div ref={layer} className="cursor-layer" style={{ opacity: 0 }} aria-hidden="true">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
