"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RoleAccent } from "../RoleLogos";

export type RequirementTimelineStage = {
  title: string;
  desc: string;
  roleItems: string[];
  uniformItems: string[];
};

export function RequirementTimeline({
  stages,
  labels,
  accent,
}: {
  stages: RequirementTimelineStage[];
  labels: { roleTag: string; uniformTag: string };
  accent: RoleAccent;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".timeline-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 70%",
            end: "bottom 75%",
            scrub: 1,
          },
        },
      );

      gsap.from(".timeline-stage", {
        opacity: 0,
        y: 34,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 78%",
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [stages]);

  return (
    <div
      ref={rootRef}
      className="relative mt-10"
      style={{ "--role-accent": accent.hex } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-5 w-px -translate-x-1/2 bg-slate-200 md:left-1/2 dark:bg-white/10"
      />
      <div
        aria-hidden="true"
        className="timeline-progress absolute top-3 bottom-3 left-5 w-[3px] origin-top -translate-x-1/2 rounded-full md:left-1/2"
        style={{ background: `linear-gradient(180deg, ${accent.from}, ${accent.to})` }}
      />

      <ol className="relative space-y-8 md:space-y-10">
        {stages.map((stage, index) => {
          const onLeft = index % 2 === 0;
          return (
            <li
              key={`${index}-${stage.title}`}
              className={`timeline-stage relative pl-14 md:w-1/2 md:pl-0 ${
                onLeft ? "md:pr-14" : "md:ml-auto md:pl-14"
              }`}
            >
              <span
                aria-hidden="true"
                className={`timeline-marker absolute top-6 left-5 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg ring-4 ring-white dark:ring-[#0b1220] ${
                  onLeft
                    ? "md:right-0 md:left-auto md:translate-x-1/2"
                    : "md:left-0 md:-translate-x-1/2"
                }`}
                style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <div
                className={`card p-5 transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:[transform:none] md:p-6 md:[transform:perspective(1100px)_rotateY(${
                  onLeft ? "4deg" : "-4deg"
                })] md:hover:[transform:perspective(1100px)_rotateY(0deg)_translateZ(8px)]`}
              >
                <p className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase" style={{ color: accent.hex }}>
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h4 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">{stage.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{stage.desc}</p>

                {stage.roleItems.length > 0 && (
                  <div className="mt-4">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${accent.hex}1f`,
                        color: accent.hex,
                      }}
                    >
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent.hex }} />
                      {labels.roleTag}
                    </span>
                    <ul className="mt-2.5 space-y-2">
                      {stage.roleItems.map((item, i) => (
                        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: accent.hex }}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {stage.uniformItems.length > 0 && (
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" />
                      {labels.uniformTag}
                    </span>
                    <ul className="mt-2.5 space-y-2">
                      {stage.uniformItems.map((item, i) => (
                        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500 dark:bg-brand-300" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
