/**
 * `<FlowPipeline>` — animated 3D-ish flow pipeline panel with GSAP ScrollTrigger scrub.
 *
 * Import: `import { FlowPipeline } from "@/components/motion/FlowPipeline";`
 *
 * Props:
 *  - `title`             Small uppercase heading above the steps.
 *  - `steps`             `{ title, desc }[]` (2–5 steps).
 *  - `poweredByLabel`    Label above the tech chips.
 *  - `poweredBy`         Chip labels (`data-testid="powered-by"` on the list).
 *  - `className?`        Extra classes on the panel.
 *
 * The progress rail scales on scroll (transform only) and step cards fade/slide in with a
 * stagger. Reduced motion renders the static finished state.
 */
"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "../Icons";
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
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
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
      className={`flow-panel relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-slate-900 via-[#0a2a30] to-slate-950 p-7 text-white shadow-2xl sm:p-10 dark:border-white/10 ${className}`}
    >
      <div className="flow-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 left-0 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />

      <h3 className="relative text-center text-xs font-bold tracking-widest text-brand-200 uppercase">
        {title}
      </h3>

      <div className="relative mt-9">
        <div
          className="pointer-events-none absolute top-[1.25rem] right-[12.5%] left-[12.5%] hidden h-[3px] overflow-hidden rounded-full bg-white/10 md:block"
          aria-hidden="true"
        >
          <span data-flow-progress className="flow-progress block h-full w-full rounded-full" />
        </div>

        <ol className="relative grid gap-6 md:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={index}
              data-flow-step
              className="flow-step relative z-10 flex flex-col items-center rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center backdrop-blur-sm"
            >
              <NumberBadge n={index + 1} />
              <p className="mt-3 font-bold">{step.title}</p>
              <p className="mt-1 text-sm text-slate-300">{step.desc}</p>
              {index < steps.length - 1 && (
                <ArrowRight className="absolute top-1/2 -right-5 hidden h-5 w-5 -translate-y-1/2 text-teal-300 md:block" />
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="relative mt-8 flex flex-col items-center gap-3 border-t border-white/10 pt-6">
        <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">{poweredByLabel}</p>
        <ul className="flex flex-wrap justify-center gap-2" data-testid="powered-by">
          {poweredBy.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
