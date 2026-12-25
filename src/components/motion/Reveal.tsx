/**
 * `<Reveal>` — GSAP ScrollTrigger entrance wrapper with optional 3D depth.
 *
 * Import: `import { Reveal } from "@/components/motion/Reveal";`
 *
 * Props:
 *  - `children`      Content to reveal.
 *  - `className`     Class applied to the wrapper `<div>`.
 *  - `y`             Initial vertical offset in px (default 24).
 *  - `x`             Initial horizontal offset in px (default 0).
 *  - `z`             Initial depth offset in px (CSS 3D, default 0).
 *  - `rotateX`       Initial X rotation in deg (default 0).
 *  - `rotateY`       Initial Y rotation in deg (default 0).
 *  - `scale`         Initial scale (default 1).
 *  - `duration`      Tween duration in seconds (default 0.7).
 *  - `delay`         Delay in seconds (default 0).
 *  - `ease`          GSAP ease (default `"power3.out"`).
 *  - `start`         ScrollTrigger start (default `"top 85%"`).
 *  - `once`          Run once (default true).
 *  - `stagger`       Stagger in seconds when `selector` is used (default 0.08).
 *  - `selector`      When set, animates matching descendants with stagger instead of the
 *                    wrapper itself (e.g. `selector="[data-reveal]"`).
 *
 * Backward compatible with the previous `{ y, duration, delay, start, once, stagger, selector }`
 * API. Content is never pre-hidden with CSS: GSAP only hides elements at runtime right before
 * animating them, so reduced-motion and no-JS users always see readable content.
 */
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  y?: number;
  x?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  ease?: string;
  start?: string;
  once?: boolean;
  stagger?: number;
  selector?: string;
};

export function Reveal({
  children,
  className,
  y = 24,
  x = 0,
  z = 0,
  rotateX = 0,
  rotateY = 0,
  scale = 1,
  duration = 0.7,
  delay = 0,
  ease = "power3.out",
  start = "top 85%",
  once = true,
  stagger = 0.08,
  selector,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const configRef = useRef({ y, x, z, rotateX, rotateY, scale, duration, delay, ease, start, once, stagger, selector });

  useEffect(() => {
    configRef.current = { y, x, z, rotateX, rotateY, scale, duration, delay, ease, start, once, stagger, selector };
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
      const fromVars: gsap.TweenVars = {
        y: cfg.y,
        opacity: 0,
        duration: cfg.duration,
        delay: cfg.delay,
        stagger: cfg.selector ? cfg.stagger : 0,
        ease: cfg.ease,
      };
      if (cfg.x !== 0) fromVars.x = cfg.x;
      if (cfg.z !== 0) fromVars.z = cfg.z;
      if (cfg.rotateX !== 0) fromVars.rotateX = cfg.rotateX;
      if (cfg.rotateY !== 0) fromVars.rotateY = cfg.rotateY;
      if (cfg.scale !== 1) fromVars.scale = cfg.scale;
      if (cfg.z !== 0 || cfg.rotateX !== 0 || cfg.rotateY !== 0) fromVars.transformPerspective = 1000;
      g.from(targets, {
        ...fromVars,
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
