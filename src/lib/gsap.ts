"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Registering once, client-side only, keeps SSR safe and avoids duplicate plugins
// across Fast Refresh / route changes.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, useGSAP };

/** Split a string into words for masked line reveals without extra plugins. */
export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}
