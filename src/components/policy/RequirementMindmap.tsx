"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RoleLogo, type RoleAccent, type RoleId } from "../RoleLogos";

type Branch = {
  key: string;
  title: string;
  items: string[];
  color: string;
};

export function RequirementMindmap({
  roleId,
  roleTitle,
  roleItems,
  uniformItems,
  processItems,
  labels,
  accent,
}: {
  roleId: RoleId;
  roleTitle: string;
  roleItems: string[];
  uniformItems: string[];
  processItems: string[];
  labels: {
    center: string;
    roleBranch: string;
    uniformBranch: string;
    processBranch: string;
  };
  accent: RoleAccent;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const trigger = { trigger: root, start: "top 72%", once: true } as const;

      gsap.from(".mind-central", {
        opacity: 0,
        y: 16,
        scale: 0.94,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: trigger,
      });

      gsap.fromTo(
        ".mind-connector",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: "power2.out",
          scrollTrigger: trigger,
        },
      );

      gsap.from(".mind-branch", {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: trigger,
      });

      gsap.from(".mind-item", {
        opacity: 0,
        y: 10,
        duration: 0.45,
        stagger: 0.035,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 60%", once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [roleId]);

  const branches: Branch[] = [
    { key: "role", title: labels.roleBranch, items: roleItems, color: accent.hex },
    { key: "uniform", title: labels.uniformBranch, items: uniformItems, color: "#14b8a6" },
    { key: "process", title: labels.processBranch, items: processItems, color: "#0ea5e9" },
  ];

  return (
    <div
      ref={rootRef}
      className="relative mt-10 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50/70 to-brand-50/40 p-4 shadow-[0_10px_40px_rgba(15,23,42,0.04)] sm:p-8 dark:border-white/10 dark:from-white/[0.04] dark:via-white/[0.02] dark:to-brand-500/[0.06] dark:shadow-none"
      style={{ "--role-accent": accent.hex } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: `radial-gradient(circle, ${accent.hex}, transparent 70%)` }}
      />

      <div className="relative flex flex-col items-center">
        <div className="mind-central relative z-10 flex items-center gap-4 rounded-3xl border border-slate-200/90 bg-white/95 px-5 py-4 shadow-[0_12px_30px_rgba(15,23,42,0.08)] dark:border-white/15 dark:bg-[#0a111c]/90 dark:shadow-none">
          <RoleLogo roleId={roleId} className="h-14 w-14 shrink-0" />
          <div>
            <p
              className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase"
              style={{ color: accent.hex }}
            >
              {labels.center}
            </p>
            <p className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              {roleTitle}
            </p>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-8 w-px bg-gradient-to-b from-slate-300 to-brand-400 lg:hidden dark:from-white/20"
        />

        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="hidden h-20 w-full lg:block"
          aria-hidden="true"
        >
          <path
            className="mind-connector"
            d="M500 0 C500 58 166 40 166 100"
            pathLength={1}
            strokeDasharray={1}
            fill="none"
            stroke={accent.hex}
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="mind-connector"
            d="M500 0 L500 100"
            pathLength={1}
            strokeDasharray={1}
            fill="none"
            stroke="#14b8a6"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="mind-connector"
            d="M500 0 C500 58 834 40 834 100"
            pathLength={1}
            strokeDasharray={1}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="grid w-full gap-5 lg:grid-cols-3">
          {branches.map((branch) => (
            <section
              key={branch.key}
              tabIndex={0}
              aria-label={branch.title}
              className="mind-branch group relative flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] transition-transform duration-300 ease-out outline-none hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-brand-400 motion-reduce:transition-none motion-reduce:transform-none dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none"
              style={{ borderTop: `3px solid ${branch.color}` }}
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${branch.color}22`, color: branch.color }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: branch.color }} />
                  </span>
                  {branch.title}
                </h4>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                  {String(branch.items.length).padStart(2, "0")}
                </span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {branch.items.map((item, i) => (
                  <li
                    key={i}
                    className="mind-item flex gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: branch.color }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
