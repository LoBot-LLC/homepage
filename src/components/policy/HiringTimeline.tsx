"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

export type TimelineStage = {
  key: string;
  title: string;
  desc: string;
  /** true = requirement shared by every role, false = specific to this role */
  shared: boolean;
};

/**
 * Application timeline chart.
 *
 * The rail and the milestones are drawn with GSAP: the rail grows from left to
 * right while the milestones pop in one after the other, so the applicant can
 * read the hiring process as a chart instead of a list.
 */
export function HiringTimeline({
  stages,
  sharedBadge,
  roleBadge,
}: {
  stages: TimelineStage[];
  sharedBadge: string;
  roleBadge: string;
}) {
  const root = useRef<HTMLOListElement | null>(null);

  useGSAP(
    () => {
      const scope = root.current;
      const nodes = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-timeline-node]")) : [];
      const rails = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-timeline-rail]")) : [];
      const verticals = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-timeline-rail-v]")) : [];

      gsap.set(nodes, { autoAlpha: 0, scale: 0.65, y: -10 });
      gsap.set(rails, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(verticals, { scaleY: 0, transformOrigin: "center top" });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(nodes, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.12 }, 0)
        .to(rails, { scaleX: 1, duration: 0.75, stagger: 0.12 }, 0.12)
        .to(verticals, { scaleY: 1, duration: 0.75, stagger: 0.12 }, 0.12);
    },
    { scope: root, dependencies: [stages] },
  );

  return (
    <ol ref={root} className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
      {stages.map((stage, index) => (
        <li key={stage.key} className="relative flex flex-col lg:items-center lg:text-center">
          {/* Milestone */}
          <div className="relative flex items-center">
            <span
              data-timeline-node
              className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-lg ${
                stage.shared
                  ? "bg-gradient-to-br from-brand-500 to-emerald-400"
                  : "bg-gradient-to-br from-indigo-500 to-sky-400"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            {/* Horizontal rail towards the next milestone (desktop) */}
            {index < stages.length - 1 && (
              <span
                data-timeline-rail
                aria-hidden="true"
                className="absolute top-1/2 left-12 right-[-1.5rem] hidden h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-brand-400 via-brand-300 to-brand-200 lg:block dark:from-brand-500/70 dark:via-brand-400/50 dark:to-brand-300/30"
              />
            )}

            {/* Vertical rail towards the next milestone (mobile) */}
            {index < stages.length - 1 && (
              <span
                data-timeline-rail-v
                aria-hidden="true"
                className="absolute top-12 bottom-[-2.5rem] left-1/2 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-400 to-brand-200 lg:hidden dark:from-brand-500/70 dark:to-brand-300/30"
              />
            )}
          </div>

          {/* Caption */}
          <div className="mt-4 lg:mt-5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                stage.shared
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                  : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
              }`}
            >
              {stage.shared ? sharedBadge : roleBadge}
            </span>
            <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{stage.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{stage.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
