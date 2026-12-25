/**
 * `<FlowPipeline>` — reimagined as a 3D beam rail: a dark perspective stage where the four
 * pipeline steps sit as holographic node slabs along a glowing scroll-scrubbed beam.
 *
 * Import: `import { FlowPipeline } from "@/components/motion/FlowPipeline";`
 *
 * Props (unchanged):
 *  - `title`             Small uppercase heading above the steps.
 *  - `steps`             `{ title, desc }[]` (2–5 steps).
 *  - `poweredByLabel`    Label above the tech chips.
 *  - `poweredBy`         Chip labels (`data-testid="powered-by"` on the list).
 *  - `className?`        Extra classes on the panel.
 *
 * The beam progress scales on scroll (transform only, `data-flow-progress`) and steps rise in
 * 3D with a stagger. Reduced motion renders the static finished state.
 */
"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { NumberBadge } from "../ui";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

export type FlowStep = { title: string; desc: string };

export type FlowPipelineProps = {
  title: string;
  steps: FlowStep[];
  poweredByLabel: string;
  poweredBy: string[];
  className?: string;
};

export function FlowPipeline({ title, steps, poweredByLabel, poweredBy, className = "" }: FlowPipelineProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const g = registerGsap();
    const progress = root.querySelector<HTMLElement>("[data-flow-progress]");
    const stepEls = Array.from(root.querySelectorAll<HTMLElement>("[data-flow-step]"));

    const ctx = g.context(() => {
      g.from(stepEls, {
        y: 36,
        z: -60,
        rotateX: -24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        transformPerspective: 900,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: root, start: "top 80%", once: true },
      });
      if (progress) {
        g.fromTo(
          progress,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top 80%", end: "bottom 70%", scrub: 1 },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className={`flow-panel stage-fullbleed relative overflow-hidden rounded-[2rem] border border-brand-400/20 p-6 text-white shadow-2xl sm:p-9 lg:p-10 ${className}`}
    >
      {/* perspective grid floor + glow accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="flow-grid absolute inset-0 opacity-70" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/60 to-transparent" />
        <div className="absolute -top-24 right-0 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="absolute -bottom-28 left-0 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
      </div>

      <div className="relative flex items-center justify-between gap-4">
        <h3 className="kicker kicker--light">{title}</h3>
        <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-200/60">
          {String(steps.length).padStart(2, "0")}
        </span>
      </div>

      <div className="relative mt-10" style={{ perspective: "1200px" }}>
        {/* 3D beam rail */}
        <div
          className="pointer-events-none absolute top-[1.4rem] right-[8%] left-[8%] hidden h-[4px] overflow-visible rounded-full bg-white/10 md:block"
          aria-hidden="true"
        >
          <span
            data-flow-progress
            className="flow-progress block h-full w-full rounded-full"
            style={{ boxShadow: "0 0 18px rgba(45,212,191,0.7)" }}
          />
        </div>

        <ol
          className="flow-steps relative grid gap-5 md:gap-4"
          style={{ "--flow-cols": Math.min(steps.length, 5) } as CSSProperties}
        >
          {steps.map((step, index) => (
            <li
              key={index}
              data-flow-step
              className="flow-step group relative z-10 flex flex-col items-start rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(5,7,13,0.35))] p-5 backdrop-blur-md md:items-center md:text-center"
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(153,246,228,0.14), 0 10px 0 -4px rgba(20,184,166,0.18), 0 24px 40px -24px rgba(0,0,0,0.7)",
                transformStyle: "preserve-3d",
              }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-[1.4rem] left-1/2 hidden h-3 w-3 -translate-x-1/2 rotate-45 border border-brand-300/70 bg-[#07141a] md:block"
              />
              <NumberBadge n={index + 1} />
              <p className="mt-3.5 text-base font-bold text-white">{step.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300/85">{step.desc}</p>
              <span
                aria-hidden="true"
                className="mt-4 h-1 w-8 rounded-full bg-gradient-to-r from-brand-400 to-sky-400 opacity-70 transition-[width] duration-200 ease-out group-hover:w-12"
              />
            </li>
          ))}
        </ol>
      </div>

      <div className="relative mt-9 flex flex-col items-center gap-3 border-t border-white/10 pt-6">
        <p className="text-[0.65rem] font-bold tracking-[0.28em] text-slate-400 uppercase">
          {poweredByLabel}
        </p>
        <ul className="flex flex-wrap justify-center gap-2" data-testid="powered-by">
          {poweredBy.map((tech) => (
            <li
              key={tech}
              className="rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_0_-2px_rgba(20,184,166,0.2)]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
