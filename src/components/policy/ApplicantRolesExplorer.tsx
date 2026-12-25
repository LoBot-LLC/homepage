"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useApp } from "../Providers";
import { ArrowLeft, CheckIcon, ExternalIcon, MailIcon } from "../Icons";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import { ROLE_ACCENTS, ROLE_ORDER, RoleLogo, type RoleKey } from "./RoleLogos";
import { COMPANY_EMAIL } from "@/lib/site";

type RequirementNode = {
  id: string;
  phase: "round1" | "specific" | "round2";
  kind: "uniform" | "specific";
  stepLabel: string;
  title: string;
  detail: string;
  badge: string;
};

type ViewMode = "timeline" | "mindmap";

// Maps each role index in careers.roles.items (0..6) to its role-specific item inside policy.applicants.firstRound.items
const ROLE_PROOF_INDEX: Record<RoleKey, number> = {
  "software-engineer": 1,
  "devops-engineer": 1,
  "hr-specialist": 2,
  "external-relations": 2,
  "market-research": 3,
  "content-manager": 4,
  "graphic-designer": 5,
};

function shortTitle(text: string, maxLen = 48): string {
  const clean = text.replace(/^[A-Za-zÀ-ỹ\s/.]+:\s*/, "").trim();
  const firstSentence = clean.split(/[.!]\s/)[0] ?? clean;
  if (firstSentence.length <= maxLen) return firstSentence;
  return `${firstSentence.slice(0, maxLen).trimEnd()}…`;
}

export function ApplicantRolesExplorer({ onReturnToMenu }: { onReturnToMenu: () => void }) {
  const { t } = useApp();
  const p = t.policy;
  const ex = p.explorer;
  const rolesData = t.careers.roles.items;

  const [selectedRoleKey, setSelectedRoleKey] = useState<RoleKey | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [activeMindNode, setActiveMindNode] = useState<string>("specific-proof");

  const detailRef = useRef<HTMLDivElement>(null);
  const viewBodyRef = useRef<HTMLDivElement>(null);

  const selectedIndex = selectedRoleKey ? ROLE_ORDER.indexOf(selectedRoleKey) : -1;
  const selectedRole = selectedIndex >= 0 ? rolesData[selectedIndex] : null;

  // Build full requirement list preserving ALL uniform rules verbatim for every specific role.
  const requirements = useMemo<RequirementNode[]>(() => {
    if (!selectedRoleKey) return [];
    const r1 = p.applicants.firstRound.items;
    const r2 = p.applicants.secondRound.items;
    const proofText = r1[ROLE_PROOF_INDEX[selectedRoleKey]] ?? r1[1];

    return [
      {
        id: "r1-cv",
        phase: "round1",
        kind: "uniform",
        stepLabel: "R1 · 01",
        title: shortTitle(r1[0]),
        detail: r1[0],
        badge: ex.uniformBadge,
      },
      {
        id: "specific-proof",
        phase: "specific",
        kind: "specific",
        stepLabel: "R1 · 02",
        title: ex.proofOfWorkTitle,
        detail: proofText,
        badge: ex.roleSpecificBadge,
      },
      {
        id: "r1-respect",
        phase: "round1",
        kind: "uniform",
        stepLabel: "R1 · 03",
        title: shortTitle(r1[6]),
        detail: r1[6],
        badge: ex.uniformBadge,
      },
      {
        id: "r1-wait",
        phase: "round1",
        kind: "uniform",
        stepLabel: "R1 · 04",
        title: shortTitle(r1[7]),
        detail: r1[7],
        badge: ex.uniformBadge,
      },
      ...r2.map((text, idx) => ({
        id: `r2-${idx}`,
        phase: "round2" as const,
        kind: "uniform" as const,
        stepLabel: `R2 · 0${idx + 1}`,
        title: shortTitle(text),
        detail: text,
        badge: ex.uniformBadge,
      })),
    ];
  }, [selectedRoleKey, p, ex]);

  const handleSelectRole = (roleKey: RoleKey) => {
    setSelectedRoleKey(roleKey);
    setActiveMindNode("specific-proof");
    setExpandedIds({ "specific-proof": true, "r1-cv": true });
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // GSAP entrance when opening a role detail panel.
  useEffect(() => {
    if (!selectedRoleKey || !detailRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        detailRef.current,
        { opacity: 0, y: 24, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" }
      );
    }, detailRef);
    return () => ctx.revert();
  }, [selectedRoleKey]);

  // GSAP fluid cross-fade when switching between Timeline and Mindmap views.
  useEffect(() => {
    if (!viewBodyRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        viewBodyRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.42, ease: "power2.out", clearProps: "transform" }
      );
    }, viewBodyRef);
    return () => ctx.revert();
  }, [viewMode, selectedRoleKey]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    requirements.forEach((r) => {
      next[r.id] = true;
    });
    setExpandedIds(next);
  };

  const collapseAll = () => {
    setExpandedIds({ "specific-proof": true });
  };

  const accent = selectedRoleKey ? ROLE_ACCENTS[selectedRoleKey] : null;
  const activeNodeObj =
    requirements.find((r) => r.id === activeMindNode) ?? requirements[1] ?? requirements[0];

  const r1UniformNodes = requirements.filter((r) => r.phase === "round1");
  const specificNodes = requirements.filter((r) => r.phase === "specific");
  const r2Nodes = requirements.filter((r) => r.phase === "round2");

  return (
    <div className="space-y-10">
      {/* Top contextual bar with Return to menu button */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/75 px-5 py-3.5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
        <button
          type="button"
          onClick={onReturnToMenu}
          data-testid="return-to-policy-menu"
          className="inline-flex items-center gap-2 rounded-xl border border-brand-300/80 bg-brand-50/80 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:-translate-x-0.5 hover:bg-brand-100 dark:border-brand-400/40 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
        >
          <ArrowLeft className="h-4 w-4" />
          {ex.returnToMenu}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-white/10">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            {rolesData.length} {ex.rolesCountLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {ex.uniformBadge}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {ex.roleSpecificBadge}
          </span>
        </div>
      </div>

      {/* Role Cards Grid (ALL 7 LoBot Roles with bespoke representative SVG logos) */}
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{ex.selectRoleTitle}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{ex.clickHint}</p>
          </div>
          {selectedRoleKey && (
            <button
              type="button"
              onClick={() => setSelectedRoleKey(null)}
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              {ex.clearSelection}
            </button>
          )}
        </div>

        <div
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          data-gsap="stagger"
          role="list"
          aria-label={ex.selectRoleTitle}
        >
          {rolesData.map((role, idx) => {
            const roleKey = ROLE_ORDER[idx] ?? "software-engineer";
            const style = ROLE_ACCENTS[roleKey];
            const isSelected = selectedRoleKey === roleKey;

            return (
              <div key={role.title} role="listitem">
                <Tilt3DCard intensity={6} className="h-full rounded-3xl">
                  <button
                    type="button"
                    onClick={() => handleSelectRole(roleKey)}
                    aria-pressed={isSelected}
                    data-testid={`policy-role-card-${roleKey}`}
                    className={`group flex h-full w-full flex-col justify-between rounded-3xl border p-6 text-left transition-all duration-300 backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                      isSelected
                        ? "border-brand-500 bg-brand-50/80 shadow-[0_18px_40px_rgba(20,184,166,0.22)] ring-2 ring-brand-400/50 dark:border-brand-400 dark:bg-brand-500/15"
                        : "border-slate-200/80 bg-white/80 shadow-[0_6px_28px_rgba(15,23,42,0.04)] hover:border-brand-300 hover:shadow-[0_18px_40px_rgba(20,184,166,0.14)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-400/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-2xl border bg-gradient-to-br transition-transform duration-300 group-hover:scale-105 ${style.bg} ${style.ring} ${style.text}`}
                        >
                          <RoleLogo role={roleKey} className="h-8 w-8" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold tracking-wide text-slate-600 uppercase dark:bg-white/10 dark:text-slate-300">
                          {role.dept}
                        </span>
                      </div>

                      <h4 className="mt-5 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
                        {role.title}
                      </h4>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {role.desc}
                      </p>

                      {(role.tracks.length > 0 || (role.levels && role.levels.length > 0)) && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {role.levels?.map((lv) => (
                            <span
                              key={lv}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300"
                            >
                              {lv}
                            </span>
                          ))}
                          {role.tracks.map((tr) => (
                            <span
                              key={tr}
                              className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                            >
                              {tr}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs font-semibold dark:border-white/10">
                      <span className="text-slate-500 dark:text-slate-400">{ex.requirementsCount}</span>
                      <span
                        className={`inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5 ${
                          isSelected ? "text-brand-700 dark:text-brand-300" : style.text
                        }`}
                      >
                        {isSelected ? ex.viewing : ex.viewRequirements} →
                      </span>
                    </div>
                  </button>
                </Tilt3DCard>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Role Requirements Explorer (Timeline + Mindmap Views) */}
      {selectedRole && selectedRoleKey && accent && (
        <div
          ref={detailRef}
          data-testid="role-requirements-panel"
          className="scroll-mt-24 rounded-[2rem] border border-brand-200/80 bg-white/85 p-6 shadow-[0_24px_64px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8 lg:p-10 dark:border-brand-400/25 dark:bg-[#08121a]/88"
        >
          {/* Role Header & View Mode Controls */}
          <div className="flex flex-col gap-6 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br shadow-sm ${accent.bg} ${accent.ring} ${accent.text}`}
              >
                <RoleLogo role={selectedRoleKey} className="h-9 w-9" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-300">
                    {selectedRole.dept}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {t.careers.roles.type}
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {selectedRole.title}
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                  {selectedRole.desc}
                </p>
              </div>
            </div>

            {/* Segmented Toggle: Timeline | Mindmap */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label={ex.viewSwitchLabel}
                className="inline-flex rounded-2xl border border-slate-200/90 bg-slate-100/90 p-1 dark:border-white/10 dark:bg-white/[0.06]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "timeline"}
                  data-testid="view-mode-timeline"
                  onClick={() => setViewMode("timeline")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    viewMode === "timeline"
                      ? "bg-white text-brand-700 shadow-sm dark:bg-brand-500 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4" aria-hidden="true">
                    <path d="M4 4v12M4 6h5m-5 4h9m-9 4h7" strokeLinecap="round" />
                    <circle cx="4" cy="6" r="1.5" fill="currentColor" />
                    <circle cx="4" cy="10" r="1.5" fill="currentColor" />
                    <circle cx="4" cy="14" r="1.5" fill="currentColor" />
                  </svg>
                  {ex.viewTimeline}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "mindmap"}
                  data-testid="view-mode-mindmap"
                  onClick={() => setViewMode("mindmap")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    viewMode === "mindmap"
                      ? "bg-white text-brand-700 shadow-sm dark:bg-brand-500 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4" aria-hidden="true">
                    <circle cx="10" cy="10" r="2.6" fill="currentColor" />
                    <circle cx="3.5" cy="4.5" r="1.6" />
                    <circle cx="16.5" cy="4.5" r="1.6" />
                    <circle cx="3.5" cy="15.5" r="1.6" />
                    <circle cx="16.5" cy="15.5" r="1.6" />
                    <path d="M8 8.3 4.8 5.6m7.2 2.7 3.2-2.7M8 11.7l-3.2 2.7m7.2-2.7 3.2 2.7" strokeLinecap="round" />
                  </svg>
                  {ex.viewMindmap}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Role Switcher Chips */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              {ex.switchRole}:
            </span>
            {rolesData.map((r, i) => {
              const rk = ROLE_ORDER[i] ?? "software-engineer";
              const active = rk === selectedRoleKey;
              return (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => handleSelectRole(rk)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                      : "border border-slate-200/80 bg-white/70 text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  }`}
                >
                  <RoleLogo role={rk} className="h-3.5 w-3.5" />
                  <span>{r.title}</span>
                </button>
              );
            })}
          </div>

          {/* View Body */}
          <div ref={viewBodyRef} className="mt-8">
            {viewMode === "timeline" ? (
              <div data-testid="requirements-timeline">
                {/* Timeline controls & legend */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
                      {p.applicants.firstRound.title}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      {ex.roleSpecificBadge}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                      {p.applicants.secondRound.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={expandAll}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-brand-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                    >
                      {ex.expandAll}
                    </button>
                    <button
                      type="button"
                      onClick={collapseAll}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-brand-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                    >
                      {ex.collapseAll}
                    </button>
                  </div>
                </div>

                {/* Semantic Ordered List Timeline */}
                <ol className="relative space-y-4 border-l-2 border-brand-200 pl-7 sm:pl-9 dark:border-brand-500/35">
                  {requirements.map((item) => {
                    const isOpen = !!expandedIds[item.id];
                    const isSpecific = item.kind === "specific";
                    const dotColor = isSpecific
                      ? "bg-amber-500 ring-amber-200/70 dark:ring-amber-500/25"
                      : item.phase === "round2"
                        ? "bg-sky-500 ring-sky-200/70 dark:ring-sky-500/25"
                        : "bg-brand-500 ring-brand-200/70 dark:ring-brand-500/25";

                    return (
                      <li key={item.id} className="relative">
                        <span
                          className={`absolute top-5 -left-[37px] flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white ring-4 sm:-left-[45px] dark:border-[#08121a] ${dotColor}`}
                          aria-hidden="true"
                        />

                        <div
                          className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                            isSpecific
                              ? "border-amber-300/80 bg-amber-50/50 dark:border-amber-400/35 dark:bg-amber-500/[0.08]"
                              : item.phase === "round2"
                                ? "border-sky-200/80 bg-sky-50/30 dark:border-sky-400/20 dark:bg-sky-500/[0.05]"
                                : "border-slate-200/80 bg-white/80 dark:border-white/10 dark:bg-white/[0.03]"
                          }`}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleExpand(item.id)}
                            className="flex w-full items-start justify-between gap-4 p-4 text-left sm:p-5"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                  {item.stepLabel}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                    isSpecific
                                      ? "bg-amber-200/70 text-amber-900 dark:bg-amber-400/25 dark:text-amber-200"
                                      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200"
                                  }`}
                                >
                                  {item.badge}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                                  {item.phase === "round2" ? ex.round2Short : ex.round1Short}
                                </span>
                              </div>
                              <h4 className="mt-1.5 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                                {item.title}
                              </h4>
                            </div>

                            <span
                              className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-xs font-bold text-slate-500 transition-transform duration-200 dark:border-white/15 dark:bg-white/10 dark:text-slate-300 ${
                                isOpen ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            >
                              ▾
                            </span>
                          </button>

                          {isOpen && (
                            <div className="border-t border-slate-200/60 px-4 pt-3 pb-4 text-sm leading-relaxed text-slate-700 sm:px-5 sm:pb-5 dark:border-white/10 dark:text-slate-200">
                              <p>{item.detail}</p>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <div data-testid="requirements-mindmap" className="space-y-6">
                <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                  {ex.mindmapHint}
                </p>

                {/* Desktop Interactive Mindmap Graph */}
                <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-teal-50/40 p-6 lg:p-8 dark:border-white/10 dark:from-[#060f16] dark:via-[#07131c] dark:to-[#081a21]">
                  {/* Subtle curved SVG connector background on lg+ */}
                  <svg
                    viewBox="0 0 1000 420"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
                    aria-hidden="true"
                  >
                    {/* Left branch connectors (Round 1 uniform) */}
                    <path d="M500 210 C 370 210, 340 85, 210 85" stroke="#14b8a6" strokeWidth="2.5" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 370 210, 340 210, 210 210" stroke="#14b8a6" strokeWidth="2.5" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 370 210, 340 335, 210 335" stroke="#14b8a6" strokeWidth="2.5" strokeOpacity="0.45" fill="none" />

                    {/* Top center branch (Role-Specific Proof of Work) */}
                    <path d="M500 210 C 500 130, 500 110, 500 68" stroke="#f59e0b" strokeWidth="3.2" strokeOpacity="0.7" fill="none" strokeDasharray="6 4" className="pulse-line" />

                    {/* Right branch connectors (Round 2 Executive Board Meeting) */}
                    <path d="M500 210 C 630 210, 660 65, 790 65" stroke="#0ea5e9" strokeWidth="2.2" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 630 210, 660 138, 790 138" stroke="#0ea5e9" strokeWidth="2.2" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 630 210, 660 210, 790 210" stroke="#0ea5e9" strokeWidth="2.2" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 630 210, 660 282, 790 282" stroke="#0ea5e9" strokeWidth="2.2" strokeOpacity="0.45" fill="none" />
                    <path d="M500 210 C 630 210, 660 355, 790 355" stroke="#0ea5e9" strokeWidth="2.2" strokeOpacity="0.45" fill="none" />
                  </svg>

                  <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[1fr_1.15fr_1fr]">
                    {/* LEFT: Uniform Round 1 Branch */}
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold tracking-wider text-brand-600 uppercase dark:text-brand-300">
                        {p.applicants.firstRound.title} ({ex.uniformBadge})
                      </p>
                      {r1UniformNodes.map((node) => {
                        const active = activeMindNode === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => setActiveMindNode(node.id)}
                            className={`w-full rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                              active
                                ? "scale-[1.02] border-brand-500 bg-brand-50 shadow-md dark:border-brand-400 dark:bg-brand-500/20"
                                : "border-teal-200/80 bg-white/90 hover:border-brand-400 dark:border-teal-500/25 dark:bg-slate-900/80"
                            }`}
                          >
                            <span className="font-mono text-[10px] font-bold text-brand-600 dark:text-brand-300">
                              {node.stepLabel}
                            </span>
                            <p className="mt-0.5 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                              {node.title}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* CENTER: Role-Specific Proof + Selected Role Hub */}
                    <div className="flex flex-col items-center gap-5">
                      {specificNodes.map((node) => {
                        const active = activeMindNode === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => setActiveMindNode(node.id)}
                            className={`w-full max-w-xs rounded-2xl border-2 p-4 text-center transition-all duration-200 ${
                              active
                                ? "scale-[1.03] border-amber-500 bg-amber-50 shadow-lg dark:border-amber-400 dark:bg-amber-500/20"
                                : "border-amber-300/80 bg-amber-50/70 hover:border-amber-500 dark:border-amber-400/40 dark:bg-amber-500/10"
                            }`}
                          >
                            <span className="inline-flex rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-900 uppercase dark:bg-amber-400/25 dark:text-amber-200">
                              ★ {node.badge}
                            </span>
                            <p className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                              {node.title}
                            </p>
                          </button>
                        );
                      })}

                      {/* Central Role Hub */}
                      <div className="flex flex-col items-center rounded-[2rem] border-2 border-brand-400/60 bg-gradient-to-br from-slate-900 via-[#0a2a30] to-[#0f2a33] px-7 py-6 text-center text-white shadow-[0_18px_46px_rgba(13,148,136,0.3)]">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-300/40 bg-white/10 text-teal-300">
                          <RoleLogo role={selectedRoleKey} className="h-8 w-8" />
                        </div>
                        <p className="mt-3 text-[10px] font-bold tracking-widest text-teal-300 uppercase">
                          {selectedRole.dept}
                        </p>
                        <h4 className="mt-1 text-lg font-extrabold leading-tight">
                          {selectedRole.title}
                        </h4>
                        <p className="mt-1 text-[11px] text-slate-300">
                          {requirements.length} {ex.nodesLabel}
                        </p>
                      </div>
                    </div>

                    {/* RIGHT: Uniform Round 2 Branch */}
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-bold tracking-wider text-sky-600 uppercase dark:text-sky-300">
                        {p.applicants.secondRound.title} ({ex.uniformBadge})
                      </p>
                      {r2Nodes.map((node) => {
                        const active = activeMindNode === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => setActiveMindNode(node.id)}
                            className={`w-full rounded-2xl border p-3 text-left transition-all duration-200 ${
                              active
                                ? "scale-[1.02] border-sky-500 bg-sky-50 shadow-md dark:border-sky-400 dark:bg-sky-500/20"
                                : "border-sky-200/80 bg-white/90 hover:border-sky-400 dark:border-sky-500/25 dark:bg-slate-900/80"
                            }`}
                          >
                            <span className="font-mono text-[10px] font-bold text-sky-600 dark:text-sky-300">
                              {node.stepLabel}
                            </span>
                            <p className="mt-0.5 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                              {node.title}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Focused Mindmap Node Detail Card */}
                {activeNodeObj && (
                  <div
                    className={`rounded-2xl border p-5 shadow-sm transition sm:p-6 ${
                      activeNodeObj.kind === "specific"
                        ? "border-amber-300 bg-amber-50/75 dark:border-amber-400/40 dark:bg-amber-500/10"
                        : activeNodeObj.phase === "round2"
                          ? "border-sky-300 bg-sky-50/70 dark:border-sky-400/35 dark:bg-sky-500/10"
                          : "border-brand-300 bg-brand-50/70 dark:border-brand-400/35 dark:bg-brand-500/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                        {activeNodeObj.stepLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          activeNodeObj.kind === "specific"
                            ? "bg-amber-200 text-amber-900 dark:bg-amber-400/30 dark:text-amber-100"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/25 dark:text-emerald-100"
                        }`}
                      >
                        <CheckIcon className="h-3 w-3" />
                        {activeNodeObj.badge}
                      </span>
                    </div>
                    <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                      {activeNodeObj.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeNodeObj.detail}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Action Bar: Return to menu + Back to all roles + Apply via Email */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onReturnToMenu}
                className="btn-secondary px-5 py-2.5 text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                {ex.returnToMenu}
              </button>
              <button
                type="button"
                onClick={() => setSelectedRoleKey(null)}
                className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {ex.backToRoles}
              </button>
            </div>

            <a
              href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Application: ${selectedRole.title}`)}`}
              className="btn-primary px-6 py-2.5 text-sm"
            >
              <MailIcon className="h-4 w-4" />
              {ex.applyForRole}
              <ExternalIcon className="h-3.5 w-3.5 opacity-80" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
