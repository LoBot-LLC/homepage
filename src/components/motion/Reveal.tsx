"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Scroll-reveal wrapper.
 *
 * Marks-up children with `[data-reveal]` and fades/slides them in when they
 * enter the viewport (top 85%), once. Content is never pre-hidden in CSS —
 * `gsap.from` only applies styles when JS runs, so everything stays visible
 * without JS/ScrollTrigger. Entirely skipped under `prefers-reduced-motion`.
 */
export function Reveal({
  children,
  className,
  stagger = 0.08,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from("[data-reveal]", {
        y: 40,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out", // entrance => ease-out family
        stagger,
        scrollTrigger: {
          trigger: scope.current,
          start: "top 85%",
          once: true,
        },
      });
    },
    { scope },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}