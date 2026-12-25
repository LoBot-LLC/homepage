"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { world } from "@/lib/world";
import { registerLenis, scrollToTop } from "@/lib/scroll";

/**
 * Lenis smooth scrolling wired into the GSAP ticker, plus global anchor
 * handling. Scroll events only ever write to the shared `world` state — the
 * render loop reads it, which keeps one render per frame.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (world.reduced) {
      const onScroll = () => {
        world.scrollY = window.scrollY;
        const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        world.docProgress = Math.min(Math.max(window.scrollY / max, 0), 1);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.7,
      syncTouch: false,
    });
    registerLenis(lenis);

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      world.scrollY = lenis.scroll;
      world.docProgress = lenis.limit > 0 ? Math.min(Math.max(lenis.scroll / lenis.limit, 0), 1) : 0;
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshLater = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", refreshLater);
    const timer = window.setTimeout(refreshLater, 600);

    return () => {
      window.removeEventListener("load", refreshLater);
      window.clearTimeout(timer);
      gsap.ticker.remove(tick);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  // New route → back to the top, then re-measure every trigger.
  useEffect(() => {
    scrollToTop();
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  // Smooth-scroll in-page anchors instead of jumping.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      event.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
