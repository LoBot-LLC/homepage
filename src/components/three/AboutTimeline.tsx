/**
 * `<AboutTimeline>` — scroll-driven 3D milestone timeline.
 * GSAP ScrollTrigger scrubs a glowing progress line down the rail and scales each marker;
 * cards reveal with a staggered transform/opacity entrance and use `<TiltCard>` for pointer tilt.
 * Reduced-motion / no-JS keeps every card readable with the full static rail.
 */
"use client";

import { useEffect, useRef } from "react";
import { TiltCard } from "./TiltCard";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

export type AboutMilestone = {
  date: string;
  title: string;
  desc: string;
};

export function AboutTimeline({ items }: { items: ReadonlyArray<AboutMilestone> }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const g = registerGsap();
    const ctx = g.context(() => {
      const progress = root.querySelector<HTMLElement>("[data-milestone-progress]");
      const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-milestone-card]"));
      const markers = Array.from(root.querySelectorAll<HTMLElement>("[data-milestone-marker]"));

      if (progress) {
        g.fromTo(
          progress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 72%",
              end: "bottom 68%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (cards.length > 0) {
        g.from(cards, {
          y: 34,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            once: true,
            invalidateOnRefresh: true,
          },
        });
      }

      markers.forEach((marker) => {
        g.fromTo(
          marker,
          { scale: 0.55, opacity: 0.35 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: marker,
              start: "top 82%",
              end: "top 55%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="mx-auto mt-12 max-w-3xl [perspective:1200px]">
      <ol className="relative border-l-2 border-brand-200 pl-8 dark:border-brand-500/30">
        <span
          data-milestone-progress
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 -left-[2px] w-[2px] origin-top rounded-full bg-gradient-to-b from-brand-500 via-teal-400 to-sky-400 shadow-[0_0_16px_rgba(45,212,191,0.55)]"
        />
        {items.map((m, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={m.title} className="relative mb-10 last:mb-0">
              <span
                data-milestone-marker
                aria-hidden="true"
                className={`absolute top-6 -left-[41px] flex h-5 w-5 items-center justify-center rounded-full border-4 border-white dark:border-[#05070d] ${
                  isLast
                    ? "bg-teal-400 shadow-[0_0_0_4px_rgba(45,212,191,0.18),0_0_18px_rgba(45,212,191,0.8)]"
                    : "bg-brand-500 shadow-[0_0_0_4px_rgba(20,184,166,0.14)]"
                }`}
              >
                {isLast && (
                  <span className="h-full w-full animate-ping rounded-full bg-teal-300/60 motion-reduce:hidden" />
                )}
              </span>
              <div data-milestone-card>
                <TiltCard className="rounded-3xl" intensity={7}>
                  <div className="card card-hover relative overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-10 h-32 w-32 rounded-full bg-brand-400/10 blur-2xl"
                    />
                    <p className="relative text-xs font-bold tracking-wider text-brand-600 uppercase dark:text-brand-300">
                      {m.date}
                    </p>
                    <h3 className="relative mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                      {m.title}
                    </h3>
                    <p className="relative mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                      {m.desc}
                    </p>
                  </div>
                </TiltCard>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
