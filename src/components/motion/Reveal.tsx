/**
 * `<Reveal>` — GSAP ScrollTrigger entrance wrapper.
 *
 * Import: `import { Reveal } from "@/components/motion/Reveal";`
 *
 * Props:
 *  - `children`      Content to reveal.
 *  - `className`     Class applied to the wrapper `<div>`.
 *  - `y`             Initial vertical offset in px (default 24).
 *  - `duration`      Tween duration in seconds (default 0.7).
 *  - `delay`         Delay in seconds (default 0).
 *  - `start`         ScrollTrigger start (default `"top 85%"`).
 *  - `once`          Run once (default true).
 *  - `stagger`       Stagger in seconds when `selector` is used (default 0.08).
 *  - `selector`      When set, animates matching descendants with stagger instead of the
 *                    wrapper itself (e.g. `selector="[data-reveal]"`).
 *
 * Content is never pre-hidden with CSS: GSAP only hides elements at runtime right before
 * animating them, so reduced-motion and no-JS users always see readable content.
 */
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
  delay?: number;
  start?: string;
  once?: boolean;
  stagger?: number;
  selector?: string;
};

export function Reveal({
  children,
  className,
  y = 24,
  duration = 0.7,
  delay = 0,
  start = "top 85%",
  once = true,
  stagger = 0.08,
  selector,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const configRef = useRef({ y, duration, delay, start, once, stagger, selector });

  useEffect(() => {
    configRef.current = { y, duration, delay, start, once, stagger, selector };
  });

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const cfg = configRef.current;
    const targets = cfg.selector
      ? Array.from(root.querySelectorAll<HTMLElement>(cfg.selector))
      : [root];
    if (targets.length === 0) return;

    const g = registerGsap();
    const ctx = g.context(() => {
      g.from(targets, {
        y: cfg.y,
        opacity: 0,
        duration: cfg.duration,
        delay: cfg.delay,
        stagger: cfg.selector ? cfg.stagger : 0,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: cfg.start,
          once: cfg.once,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
