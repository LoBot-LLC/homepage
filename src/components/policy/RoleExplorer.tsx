"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { useApp } from "../Providers";
import { ArrowLeft, ArrowRight } from "../Icons";
import { RoleLogo, type RoleLogoName } from "./RoleLogo";
import { HiringTimeline, type TimelineStage } from "./HiringTimeline";
import { RequirementMindmap, type MindmapBranch } from "./RequirementMindmap";
import { gsap } from "@/lib/gsap";
import { COMPANY_EMAIL } from "@/lib/site";
import type { RoleGuide } from "@/i18n/en";

/**
 * "For new applicants" role explorer.
 *
 * Shows every role LoBot offers as a card with its representative logo. Opening
 * a card reveals the role timeline chart and the requirement mind map — and the
 * requirements that are shared by every role stay on every single map.
 */
export function RoleExplorer({ menuId = "policy-menu" }: { menuId?: string }) {
  const { t } = useApp();
  const p = t.policy;
  const roles = t.careers.roles.items;
  const [activeId, setActiveId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const guides = p.roleGuides as Record<string, RoleGuide>;
  const activeRole = roles.find((role) => role.id === activeId) ?? null;
  const guide = activeRole ? guides[activeRole.id] : undefined;

  const stages = useMemo<TimelineStage[]>(
    () => [
      { key: "apply", title: p.roles.stages.apply, desc: p.roles.stages.applyDesc, shared: true },
      { key: "review", title: p.roles.stages.review, desc: p.roles.stages.reviewDesc, shared: true },
      { key: "evidence", title: p.roles.stages.evidence, desc: p.roles.stages.evidenceDesc, shared: false },
      { key: "interview", title: p.roles.stages.interview, desc: p.roles.stages.interviewDesc, shared: true },
      { key: "result", title: p.roles.stages.result, desc: p.roles.stages.resultDesc, shared: true },
    ],
    [p],
  );

  const branches = useMemo<MindmapBranch[]>(() => {
    if (!activeRole) return [];
    const roleGuide = guides[activeRole.id];
    return [
      {
        key: "shared",
        title: p.roles.sharedBranch,
        badge: p.roles.uniformBadge,
        shared: true,
        leaves: p.applicants.uniform.items,
      },
      {
        key: "role",
        title: p.roles.roleBranch,
        badge: p.roles.roleBadge,
        shared: false,
        leaves: roleGuide ? roleGuide.evidence : [],
      },
      {
        key: "second",
        title: p.roles.secondBranch,
        badge: p.roles.uniformBadge,
        shared: true,
        leaves: p.applicants.secondRound.items,
      },
    ];
  }, [activeRole, guides, p]);

  useGSAP(
    () => {
      if (!activeRole || !detailRef.current) return;
      gsap.fromTo(
        detailRef.current,
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" },
      );
    },
    { scope: detailRef, dependencies: [activeId] },
  );

  // Bring the freshly opened role map into view (below the sticky policy menu).
  useEffect(() => {
    if (!activeId) return;
    const node = detailRef.current;
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeId]);

  const returnToMenu = () => {
    setActiveId(null);
    const target = document.getElementById(menuId);
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (activeRole && guide) {
    const subject = encodeURIComponent(`Application: ${activeRole.title}`);
    return (
      <div ref={detailRef} className="scroll-mt-36 space-y-10">
        {/* Role header + actions */}
        <div className="flex flex-col gap-6 rounded-[2rem] border border-slate-200/80 bg-white/85 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur-md sm:p-7 lg:flex-row lg:items-center lg:justify-between dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-start gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-emerald-400 text-white shadow-[0_12px_28px_-10px_rgba(20,184,166,0.7)]">
              <RoleLogo name={activeRole.id as RoleLogoName} className="h-8 w-8" />
            </span>
            <div className="min-w-0">
              <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
                {activeRole.dept}
              </span>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {activeRole.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed font-medium text-brand-700 dark:text-brand-300">
                {guide.focus}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={returnToMenu}
              data-testid="policy-return-to-menu"
              className="btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
              {p.roles.returnToMenu}
            </button>
            <a
              href={`mailto:${COMPANY_EMAIL}?subject=${subject}`}
              className="btn-primary"
              data-testid="policy-apply-role"
            >
              {p.roles.applyNow}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">{p.roles.returnHint}</p>

        {/* Timeline chart */}
        <div>
          <h4 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <span className="h-2 w-2 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
            {p.roles.timelineTitle}
          </h4>
          <div className="mt-6 rounded-[2rem] border border-slate-200/80 bg-white/85 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.05)] backdrop-blur-md sm:p-8 dark:border-white/10 dark:bg-white/[0.04]">
            <HiringTimeline stages={stages} sharedBadge={p.roles.uniformBadge} roleBadge={p.roles.roleBadge} />
          </div>
        </div>

        {/* Requirement mind map */}
        <div>
          <h4 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <span className="h-2 w-2 rounded-full bg-indigo-500 dark:bg-indigo-300" aria-hidden="true" />
            {p.roles.mindmapTitle}
          </h4>
          <div className="mt-6 rounded-[2rem] border border-slate-200/80 bg-white/70 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.05)] backdrop-blur-md sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
            <RequirementMindmap
              rootLabel={activeRole.title}
              rootCaption={activeRole.dept}
              branches={branches}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Requirements shared by every role */}
      <div className="rounded-[1.75rem] border border-brand-200/90 bg-brand-50/80 p-6 backdrop-blur-md sm:p-7 dark:border-brand-400/30 dark:bg-brand-500/10">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-extrabold tracking-tight text-brand-900 dark:text-brand-100">
            {p.applicants.uniform.title}
          </h3>
          <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-700 uppercase dark:text-brand-300">
            {p.roles.uniformBadge}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-brand-800/85 dark:text-brand-200/85">
          {p.applicants.uniform.subtitle}
        </p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {p.applicants.uniform.items.map((item) => (
            <li
              key={item}
              className="flex gap-2.5 rounded-xl border border-brand-200/70 bg-white/85 px-3.5 py-3 text-sm leading-relaxed text-slate-700 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Role cards */}
      <div className="mt-10">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{p.roles.selectHint}</p>
        <div data-reveal-group className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              data-testid={`policy-role-${role.id}`}
              onClick={() => setActiveId(role.id)}
              className="card card-hover group flex h-full flex-col text-left"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-emerald-400 text-white shadow-[0_12px_26px_-12px_rgba(20,184,166,0.8)] transition-transform duration-300 group-hover:scale-105">
                  <RoleLogo name={role.id as RoleLogoName} className="h-7 w-7" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold tracking-widest text-slate-400 uppercase">
                    {role.dept}
                  </span>
                  <span className="mt-1 block text-lg font-bold text-slate-900 dark:text-white">{role.title}</span>
                </span>
              </div>
              <span className="mt-3.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {role.desc}
              </span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition group-hover:translate-x-0.5 dark:text-brand-300">
                {p.roles.openRole}
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
