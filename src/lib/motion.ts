/**
 * Shared client-side motion utilities for the LoBot spatial 3D experience.
 *
 * Import from client components ("use client") only. Everything here is SSR-safe:
 * no `window` / `document` access happens at module evaluation time.
 *
 * Exports:
 *  - `registerGsap()`            Registers ScrollTrigger once and returns the gsap instance.
 *  - `prefersReducedMotion()`    True when the user asked for reduced motion (false on server).
 *  - `isFinePointer()`           True for mouse/trackpad devices that support hover.
 *  - `useReveal(options)`        Hook returning a ref; animates matching descendants into view
 *                                with GSAP `from()` + ScrollTrigger (`once: true`), so content
 *                                is never pre-hidden by CSS and stays readable without JS.
 *                                Supports 3D offsets: `rotateX`, `rotateY`, `scale`, `z`.
 *  - `useHorizontalScroll(opts)` Hook returning a ref for a pinned horizontal rail. Vertical
 *                                scroll drives horizontal x translation on desktop; falls back
 *                                to a vertical stack on mobile / reduced motion via `.h-scroll-*`
 *                                CSS classes (see markup contract below).
 *  - `gsap`, `ScrollTrigger`     Re-exported for advanced scene timelines.
 *
 * Horizontal rail markup contract:
 * ```tsx
 * const ref = useHorizontalScroll<HTMLElement>();
 * return (
 *   <section ref={ref} className="relative">
 *     <div data-h-viewport className="h-scroll-viewport">
 *       <div data-h-track className="h-scroll-track">...</div>
 *     </div>
 *   </section>
 * );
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

/** True when the device reports a fine hover pointer (mouse/trackpad). SSR-safe. */
export function isFinePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export type RevealOptions = {
  /** Descendant selector to animate. Defaults to `[data-reveal]`. */
  selector?: string;
  /** Initial vertical offset in px. Default 24. */
  y?: number;
  /** Initial horizontal offset in px. Default 0. */
  x?: number;
  /** Initial depth offset in px (CSS 3D). Default 0. */
  z?: number;
  /** Initial X-axis rotation in degrees (3D card-style entrance). Default 0. */
  rotateX?: number;
  /** Initial Y-axis rotation in degrees (3D card-style entrance). Default 0. */
  rotateY?: number;
  /** Initial scale. Default 1. */
  scale?: number;
  /** Tween duration in seconds. Default 0.7. */
  duration?: number;
  /** Stagger between targets in seconds. Default 0.08. */
  stagger?: number;
  /** Delay before the tween starts in seconds. Default 0. */
  delay?: number;
  /** Easing string. Default `"power3.out"`. */
  ease?: string;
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
      x = 0,
      z = 0,
      rotateX = 0,
      rotateY = 0,
      scale = 1,
      duration = 0.7,
      stagger = 0.08,
      delay = 0,
      ease = "power3.out",
      start = "top 85%",
      once = true,
    } = optionsRef.current;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    const g = registerGsap();
    const ctx = g.context(() => {
      const fromVars: gsap.TweenVars = { y, opacity: 0, duration, delay, stagger, ease };
      if (x !== 0) fromVars.x = x;
      if (z !== 0) fromVars.z = z;
      if (rotateX !== 0) fromVars.rotateX = rotateX;
      if (rotateY !== 0) fromVars.rotateY = rotateY;
      if (scale !== 1) fromVars.scale = scale;
      if (z !== 0 || rotateX !== 0 || rotateY !== 0) fromVars.transformPerspective = 1000;
      g.from(targets, {
        ...fromVars,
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

export type HorizontalScrollOptions = {
  /** Selector for the pinned viewport element inside the returned section ref. Default `[data-h-viewport]`. */
  viewportSelector?: string;
  /** Selector for the horizontally translated track. Default `[data-h-track]`. */
  trackSelector?: string;
  /** ScrollTrigger start. Default `"top top"`. */
  start?: string;
  /** Scrub smoothing (`true` or seconds). Default 1. */
  scrub?: number | boolean;
  /** Minimum viewport width (px) to enable the pinned horizontal rail. Default 1024. */
  minWidth?: number;
};

/**
 * Pinned horizontal scroll rail: vertical document scroll drives horizontal movement of the
 * track (`data-h-track`) inside the pinned viewport (`data-h-viewport`). Disabled below
 * `minWidth` and under reduced motion, where the `.h-scroll-*` classes fall back to a normal
 * vertical column so every card remains readable and reachable.
 */
export function useHorizontalScroll<T extends HTMLElement = HTMLDivElement>(
  options: HorizontalScrollOptions = {},
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const section = ref.current;
    if (!section || prefersReducedMotion()) return;

    const {
      viewportSelector = "[data-h-viewport]",
      trackSelector = "[data-h-track]",
      start = "top top",
      scrub = 1,
      minWidth = 1024,
    } = optionsRef.current;

    const g = registerGsap();
    const mm = g.matchMedia();

    mm.add(`(min-width: ${minWidth}px)`, () => {
      const viewport = section.matches(viewportSelector)
        ? section
        : section.querySelector<HTMLElement>(viewportSelector);
      const track = section.querySelector<HTMLElement>(trackSelector);
      if (!viewport || !track) return;

      const getDistance = () =>
        Math.max(0, track.scrollWidth - viewport.clientWidth + 32);

      const tween = g.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start,
          end: () => `+=${getDistance()}`,
          pin: viewport,
          pinSpacing: true,
          scrub,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return ref;
}

export { gsap, ScrollTrigger };
