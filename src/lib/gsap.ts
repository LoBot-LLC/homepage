"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Single place where GSAP plugins are registered.
 *
 * Registering twice is harmless, but keeping it in one module guarantees that
 * every consumer (site-wide scroll reveals, the policy timeline chart and the
 * requirement mind map) uses the same plugin instance.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
