"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { world } from "@/lib/world";
import { registerLenis, scrollToId, scrollToTarget, scrollToTop } from "@/lib/scroll";
import { hashId } from "@/lib/navigation";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Lenis smooth scrolling wired into the GSAP ticker, plus global anchor
 * handling. Scroll events only ever write to the shared `world` state — the
 * render loop reads it, which keeps one render per frame.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => {
    world.reduced = reduced;

    // Reduced motion is a live preference, not just an initial mount check.
    // Tear down Lenis and use the browser's native, immediate scrollbar when it
    // changes while the visitor is already on the page.
    if (reduced) {
      registerLenis(null);
      const onScroll = () => {
        world.scrollY = window.scrollY;
        const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        world.docProgress = Math.min(Math.max(window.scrollY / max, 0), 1);
        ScrollTrigger.update();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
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

    const update = () => {
      ScrollTrigger.update();
      world.scrollY = lenis.scroll;
      world.docProgress = lenis.limit > 0 ? Math.min(Math.max(lenis.scroll / lenis.limit, 0), 1) : 0;
    };
    lenis.on("scroll", update);
    update();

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
  }, [reduced]);

  // New route → honour a deep link (e.g. "/#contact" from another page), else top.
  // The destination section mounts a frame or two after the route commits, and
  // the preloader may still hold the scroll lock, so `scrollToId` waits for it.
  useEffect(() => {
    const id = hashId(window.location.hash);
    let cancel = () => {};
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (id) cancel = scrollToId(id, { offset: -20 });
      else scrollToTop();
    });
    return () => {
      cancelAnimationFrame(raf);
      cancel();
    };
  }, [pathname]);

  // Smooth-scroll in-page anchors instead of jumping. Routed through the same
  // helper the navbar CTA uses, so Lenis stays the only owner of scroll position
  // and the header offset is identical for both.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      // The skip link must perform native fragment navigation and move focus;
      // it is not a decorative in-page CTA and must not be hijacked by Lenis.
      if (anchor.hasAttribute("data-skip-link")) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      event.preventDefault();
      scrollToTarget(hash, -20);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
