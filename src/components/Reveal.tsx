"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds applied once the element enters the viewport. */
  delay?: number;
  /** Vertical offset in pixels the element travels from. */
  y?: number;
};

/**
 * Scroll-triggered entrance wrapper. Animates opacity + translateY once when
 * scrolled into view using transform/opacity only. Skips animation entirely
 * for users who prefer reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export default Reveal;
