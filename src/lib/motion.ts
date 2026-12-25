/**
 * Shared client-side motion utilities for the LoBot 3D experience.
 *
 * Import from client components ("use client") only. Everything here is SSR-safe:
 * no `window` / `document` access happens at module evaluation time.
 *
 * Exports:
 *  - `registerGsap()`          Registers ScrollTrigger once and returns the gsap instance.
 *  - `prefersReducedMotion()`  True when the user asked for reduced motion (false on server).
 *  - `useReveal(options)`      Hook returning a ref; animates matching descendants into view
 *                              with GSAP `from()` + ScrollTrigger (`once: true`), so content
 *                              is never pre-hidden by CSS and stays readable without JS.
 *  - `gsap`, `ScrollTrigger`   Re-exported for advanced scene timelines.
 *
 * Usage example:
 * ```tsx
 * const ref = useReveal<HTMLDivElement>();
 * return <div ref={ref}><div data-reveal>...</div></div>;
 * ```
 */
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/** Registers ScrollTrigger exactly once on the client and returns gsap. */
export function registerGsap(): typeof gsap {
  if (typeof window === "undefined") return gsap;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return gsap;
}

/** Respects `prefers-reduced-motion: reduce`. Returns false during SSR. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type RevealOptions = {
  /** Descendant selector to animate. Defaults to `[data-reveal]`. */
  selector?: string;
  /** Initial vertical offset in px. Default 24. */
  y?: number;
  /** Tween duration in seconds. Default 0.7. */
  duration?: number;
  /** Stagger between targets in seconds. Default 0.08. */
  stagger?: number;
  /** Delay before the tween starts in seconds. Default 0. */
  delay?: number;
  /** ScrollTrigger start. Default `"top 85%"`. */
  start?: string;
  /** Run once and then release. Default true. */
  once?: boolean;
};

/**
 * Animates `[data-reveal]` descendants of the returned ref when they scroll into view.
 * No CSS pre-hiding is used: content is visible by default, hidden only by GSAP at runtime,
 * and reduced-motion / no-JS users simply see the static content.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  options: RevealOptions = {},
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const {
      selector = "[data-reveal]",
      y = 24,
      duration = 0.7,
      stagger = 0.08,
      delay = 0,
      start = "top 85%",
      once = true,
    } = optionsRef.current;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    const g = registerGsap();
    const ctx = g.context(() => {
      g.from(targets, {
        y,
        opacity: 0,
        duration,
        delay,
        stagger,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start,
          once,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return ref;
}

export { gsap, ScrollTrigger };
