"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { hashId } from "@/lib/navigation";
import { registerLenis, scrollToId, scrollToTarget, scrollToTop } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Native scrolling remains the fallback whenever reduced motion is requested. */
export function SmoothScroll() {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      registerLenis(null);
      return;
    }
    const lenis = new Lenis({ duration: 1.1, lerp: 0.1, smoothWheel: true, touchMultiplier: 1.4 });
    registerLenis(lenis);
    const update = () => ScrollTrigger.update();
    lenis.on("scroll", update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const timer = window.setTimeout(refresh, 500);
    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(timer);
      gsap.ticker.remove(tick);
      registerLenis(null);
      lenis.destroy();
    };
  }, [reduced]);

  useEffect(() => {
    const id = hashId(window.location.hash);
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (id) scrollToId(id, { offset: -88 });
      else scrollToTop();
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor || anchor.hasAttribute("data-skip-link")) return;
      const id = hashId(anchor.getAttribute("href"));
      if (!id) return;
      const element = document.getElementById(id);
      if (!element) return;
      event.preventDefault();
      scrollToTarget(element, -88);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
