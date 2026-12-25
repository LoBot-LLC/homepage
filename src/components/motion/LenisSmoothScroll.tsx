"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Smooth cinema-grade Lenis momentum scroll wired to GSAP ticker + HUD depth gauge. */
export function LenisSmoothScroll() {
  const pathname = usePathname();
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setPct(Math.round(Math.min(Math.max(window.scrollY / max, 0), 1) * 100));
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  // Reset scroll readout smoothly when changing route
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setPct(Math.round(Math.min(Math.max(window.scrollY / max, 0), 1) * 100));
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
    >
      <span className="font-mono text-[9px] font-bold tracking-widest text-teal-700/80 dark:text-teal-300/80">
        {String(pct).padStart(3, "0")}%
      </span>
      <div className="relative h-28 w-[2px] overflow-hidden rounded-full bg-slate-300/50 dark:bg-white/15">
        <div
          className="absolute top-0 right-0 left-0 rounded-full bg-gradient-to-b from-teal-400 to-sky-400 shadow-[0_0_8px_#2dd4bf] transition-all duration-150"
          style={{ height: `${Math.max(6, pct)}%` }}
        />
      </div>
      <span className="font-mono text-[8px] font-bold tracking-widest text-slate-500/80 [writing-mode:vertical-rl] dark:text-slate-400/70">
        DEPTH
      </span>
    </div>
  );
}
