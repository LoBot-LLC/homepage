"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { world } from "@/lib/world";
import { getWorldState } from "@/lib/world-mode";

let alreadyShown = false;

/**
 * A short curtain that hides the first WebGL shader compile and gives the site
 * a deliberate entrance. Runs once per session, never on route changes.
 */
export function Preloader() {
  const [visible, setVisible] = useState(!alreadyShown);
  const [count, setCount] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    alreadyShown = true;

    const html = document.documentElement;

    // Nothing to hide: with reduced motion, or when the browser cannot create a
    // WebGL context (hardware acceleration off), the CSS world is already
    // painted — a curtain would only be in the way.
    if (world.reduced || getWorldState().mode === "dom") {
      html.classList.remove("no-scroll");
      // Deferred out of the synchronous effect body (avoids a cascading render).
      const hide = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(hide);
    }

    html.classList.add("no-scroll");

    let finished = false;
    let failsafe = 0;
    let tl: gsap.core.Timeline | null = null;

    function cleanup() {
      window.clearTimeout(failsafe);
      tl?.kill();
      window.removeEventListener("keydown", finish);
      root.current?.removeEventListener("pointerdown", finish);
      html.classList.remove("no-scroll");
    }

    function finish() {
      if (finished) return;
      finished = true;
      cleanup();
      setVisible(false);
    }

    // Skippable while visible: any key or a tap/click clears the curtain at once.
    window.addEventListener("keydown", finish);
    root.current?.addEventListener("pointerdown", finish);

    // Hard failsafe: whatever happens below (a thrown animation, a stalled
    // ticker, a background tab), the curtain and the scroll lock always clear.
    failsafe = window.setTimeout(finish, 2200);

    try {
      const counter = { v: 0 };
      tl = gsap.timeline({ onComplete: finish });

      // Counter 0.65s, exit 0.55s starting at 0.62s → ~1.17s total, under 1.5s.
      tl.to(counter, {
        v: 100,
        duration: 0.65,
        ease: "power2.inOut",
        onUpdate: () => setCount(Math.round(counter.v)),
      })
        .to(bar.current, { scaleX: 1, duration: 0.2, ease: "none" }, 0)
        .to(root.current, { yPercent: -100, duration: 0.55, ease: "power4.inOut" }, 0.62);
    } catch (error) {
      console.warn("[preloader] falling back to an instant reveal", error);
      finish();
    }

    return () => {
      cleanup();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={root}
      className="preloader-failsafe fixed inset-0 z-[80] flex flex-col justify-between bg-[#04060b] px-6 py-8 text-white sm:px-10"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.3em] text-teal-300/80 uppercase">
        <span>LoBot LLC</span>
        <span>Immersive build</span>
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6">
        <p className="font-display text-center text-[13vw] leading-none text-white/95 sm:text-[9vw]">
          <span data-testid="preloader-count">{String(count).padStart(2, "0")}</span>
          <span className="text-teal-400">%</span>
        </p>
        <div className="h-px w-full overflow-hidden bg-white/10">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-teal-300 to-emerald-400" />
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.24em] text-white/40 uppercase">
        <span>Preparing the world · press any key or tap to skip</span>
        <span>{String(count).padStart(3, "0")} / 100</span>
      </div>
    </div>
  );
}
