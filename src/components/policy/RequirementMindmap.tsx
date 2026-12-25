"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

export type MindmapBranch = {
  key: string;
  title: string;
  badge: string;
  /** true = the branch is identical for every role */
  shared: boolean;
  leaves: string[];
};

/**
 * Requirement mind map.
 *
 * The role sits in the middle, every requirement branch hangs off it and the
 * shared branches are highlighted so it stays obvious which rules never change
 * from one role to another.
 */
export function RequirementMindmap({
  rootLabel,
  rootCaption,
  branches,
}: {
  rootLabel: string;
  rootCaption: string;
  branches: MindmapBranch[];
}) {
  const root = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const scope = root.current;
      const rootNode = scope?.querySelector<HTMLElement>("[data-mindmap-root]");
      const stems = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-mindmap-stem]")) : [];
      const branchNodes = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-mindmap-branch]")) : [];
      const leaves = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-mindmap-leaf]")) : [];

      gsap.set(rootNode ? [rootNode] : [], { autoAlpha: 0, scale: 0.92, y: -14 });
      gsap.set(stems, { scaleY: 0, transformOrigin: "center top" });
      gsap.set(branchNodes, { autoAlpha: 0, y: 20 });
      gsap.set(leaves, { autoAlpha: 0, x: -14 });

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .to(rootNode ? [rootNode] : [], { autoAlpha: 1, scale: 1, y: 0, duration: 0.5 }, 0)
        .to(stems, { scaleY: 1, duration: 0.45, stagger: 0.08 }, 0.18)
        .to(branchNodes, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12 }, 0.28)
        .to(leaves, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.05 }, 0.38);
    },
    { scope: root, dependencies: [branches, rootLabel] },
  );

  return (
    <div ref={root} className="relative">
      {/* Root node */}
      <div className="flex justify-center">
        <div
          data-mindmap-root
          className="rounded-2xl border border-brand-300/70 bg-gradient-to-br from-brand-500 to-emerald-500 px-6 py-3 text-center text-white shadow-[0_14px_34px_rgba(20,184,166,0.28)]"
        >
          <p className="text-[10px] font-bold tracking-[0.2em] text-white/75 uppercase">{rootCaption}</p>
          <p className="text-lg font-extrabold tracking-tight">{rootLabel}</p>
        </div>
      </div>

      {/* Stem from the root down to the branch row */}
      <span
        data-mindmap-stem
        aria-hidden="true"
        className="mx-auto block h-8 w-px bg-gradient-to-b from-brand-400 to-brand-200 dark:from-brand-500/70 dark:to-brand-300/40"
      />

      {/* Branches */}
      <div className="grid gap-8 lg:grid-cols-3">
        {branches.map((branch) => (
          <div key={branch.key} className="relative">
            <span
              data-mindmap-stem
              aria-hidden="true"
              className="mx-auto hidden h-8 w-px bg-brand-300/80 lg:block dark:bg-brand-400/40"
            />

            <div
              data-mindmap-branch
              className={`rounded-2xl border p-4 shadow-sm backdrop-blur-md ${
                branch.shared
                  ? "border-brand-300/80 bg-brand-50/80 dark:border-brand-400/35 dark:bg-brand-500/10"
                  : "border-indigo-300/80 bg-indigo-50/80 dark:border-indigo-400/35 dark:bg-indigo-500/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4
                  className={`text-sm font-extrabold ${
                    branch.shared
                      ? "text-brand-800 dark:text-brand-200"
                      : "text-indigo-800 dark:text-indigo-200"
                  }`}
                >
                  {branch.title}
                </h4>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                    branch.shared
                      ? "bg-brand-500/15 text-brand-700 dark:text-brand-300"
                      : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                  }`}
                >
                  {branch.badge}
                </span>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5">
              {branch.leaves.map((leaf, index) => (
                <li
                  key={`${branch.key}-${index}`}
                  data-mindmap-leaf
                  className="flex gap-2.5 rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      branch.shared ? "bg-brand-500 dark:bg-brand-300" : "bg-indigo-500 dark:bg-indigo-300"
                    }`}
                  />
                  <span>{leaf}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
