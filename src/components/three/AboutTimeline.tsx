/**
 * `<AboutTimeline>` — pinned horizontal 3D milestone rail.
 *
 * Desktop (>=1024px, fine motion): vertical document scroll drives horizontal movement of the
 * milestone track via `useHorizontalScroll` (GSAP ScrollTrigger pin + scrub), while a progress
 * beam fills underneath and each milestone sits on a tilted holographic slab.
 * Mobile / reduced motion: the `.h-scroll-*` classes collapse the rail into a vertical,
 * fully readable list with no pinning or transforms. No content is CSS-hidden and there is no
 * horizontal overflow on small screens.
 */
"use client";

import { useEffect, useRef } from "react";
import { HoloPanel } from "../spatial/HoloPanel";
import { gsap, prefersReducedMotion, registerGsap, useHorizontalScroll } from "@/lib/motion";

export type AboutMilestone = {
  date: string;
  title: string;
  desc: string;
};

export function AboutTimeline({ items }: { items: ReadonlyArray<AboutMilestone> }) {
  const railRef = useHorizontalScroll<HTMLDivElement>({ scrub: 0.8, minWidth: 1024 });
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const g = registerGsap();
    const mm = g.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const progress = root.querySelector<HTMLElement>("[data-rail-progress]");
      const viewport = root.querySelector<HTMLElement>("[data-h-viewport]");
      const track = root.querySelector<HTMLElement>("[data-h-track]");
      if (!progress || !viewport || !track) return;

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth + 32);

      const tween = g.fromTo(
        progress,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${Math.max(1, getDistance())}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        },
      );

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <div ref={railRef} className="relative w-full">
        <div
          data-h-viewport
          className="h-scroll-viewport relative lg:flex lg:h-[calc(100svh-var(--strip-h))] lg:min-h-[34rem] lg:items-center lg:overflow-hidden"
        >
          {/* Background rail line + progress beam (desktop only) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 lg:block"
            aria-hidden="true"
          >
            <span className="block h-px w-full bg-gradient-to-r from-transparent via-brand-400/25 to-transparent dark:via-brand-300/20" />
            <span className="absolute inset-x-0 top-0 h-px overflow-hidden">
              <span
                data-rail-progress
                className="block h-px w-full origin-left bg-gradient-to-r from-brand-500 via-teal-300 to-sky-400 shadow-[0_0_16px_rgba(45,212,191,0.7)]"
              />
            </span>
          </div>

          <ol
            data-h-track
            className="h-scroll-track relative list-none px-4 sm:px-6 lg:px-0 lg:pt-0 lg:pb-0"
          >
            <li aria-hidden="true" className="hidden shrink-0 lg:block lg:w-[clamp(1rem,4vw,3rem)]" />
            {items.map((m, i) => {
              const isLast = i === items.length - 1;
              return (
                <li
                  key={m.title}
                  data-milestone-card
                  className="w-full shrink-0 lg:w-[23rem] xl:w-[26rem] lg:odd:-rotate-1 lg:even:translate-y-10 lg:even:rotate-1"
                >
                  <HoloPanel
                    as="article"
                    variant={isLast ? "prism" : "glass"}
                    intensity={7}
                    className="h-full overflow-hidden"
                    innerClassName="flex h-full flex-col p-6 sm:p-7"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`font-mono text-xs font-bold tracking-widest ${
                          isLast
                            ? "text-teal-700 dark:text-teal-300"
                            : "text-slate-400 dark:text-white/35"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-[0.65rem] font-extrabold tracking-wider ${
                          isLast
                            ? "bg-teal-400/20 text-teal-700 shadow-[0_0_22px_rgba(45,212,191,0.45)] dark:text-teal-200"
                            : "bg-brand-500/10 text-brand-700 dark:text-brand-300"
                        }`}
                      >
                        {isLast ? "●" : "◆"}
                      </span>
                    </div>

                    <p className="mt-6 text-xs font-bold tracking-[0.2em] text-brand-700 uppercase dark:text-brand-300">
                      {m.date}
                    </p>
                    <h3 className="mt-2 text-xl leading-snug font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                      {m.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                      {m.desc}
                    </p>

                    <span
                      aria-hidden="true"
                      className="mt-6 block h-1 w-16 rounded-full bg-gradient-to-r from-brand-500 via-teal-400 to-sky-400"
                    />
                  </HoloPanel>
                </li>
              );
            })}
            <li aria-hidden="true" className="hidden shrink-0 lg:block lg:w-24" />
          </ol>
        </div>
      </div>
    </div>
  );
}
