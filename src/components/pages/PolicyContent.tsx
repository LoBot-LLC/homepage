"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { Reveal } from "../Reveal";
import { useApp } from "../Providers";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import { ROLE_KEYS, RoleLogo } from "../policy/RoleLogo";
import { RequirementTimeline, type TimelineStep } from "../policy/RequirementTimeline";
import { RequirementMindmap, type MindmapBranch } from "../policy/RequirementMindmap";

const employeeIcons = ["🤝", "✅", "🚭", "🛡️", "🔒", "🤫", "🎉"];

type PolicyTab = "policy" | "applications";

const TAB_IDS: Record<PolicyTab, string> = {
  policy: "policy-tab-policy",
  applications: "policy-tab-applications",
};

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const [tab, setTab] = useState<PolicyTab>("policy");
  const [selectedRole, setSelectedRole] = useState(0);
  const [lastRole, setLastRole] = useState(0);

  // Keep the active view in sync with the URL hash so browser back/forward works.
  useEffect(() => {
    const syncFromHash = () => {
      setTab(window.location.hash === "#applications" ? "applications" : "policy");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  const selectTab = (next: PolicyTab) => {
    setTab(next);
    const hash = next === "applications" ? "#applications" : "#policy";
    if (typeof window !== "undefined" && window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next: PolicyTab = tab === "policy" ? "applications" : "policy";
    selectTab(next);
    document.getElementById(TAB_IDS[next])?.focus();
  };

  const roleItems = t.careers.roles.items;
  const roleData = roleItems[selectedRole] ?? roleItems[lastRole] ?? roleItems[0];
  const roleLogoKey = ROLE_KEYS[selectedRole] ?? ROLE_KEYS[lastRole] ?? ROLE_KEYS[0];
  const roleRequirements =
    p.applications.roles[selectedRole]?.requirements ?? p.applications.roles[lastRole]?.requirements ?? [];

  const firstRoundItems = p.applicants.firstRound.items;
  const secondRoundItems = p.applicants.secondRound.items;
  const uniformRequirements = [firstRoundItems[0], firstRoundItems[6], firstRoundItems[7]];

  const timelineSteps: TimelineStep[] = p.applications.timeline.steps.map((step, index) => {
    switch (index) {
      case 0:
        return { ...step, items: [firstRoundItems[0]] };
      case 1:
        return { ...step, items: roleRequirements, highlight: true };
      case 2:
        return { ...step, items: [firstRoundItems[6]] };
      case 3:
        return { ...step, items: [firstRoundItems[7]] };
      case 4:
        return { ...step, items: secondRoundItems.slice(0, 4) };
      default:
        return { ...step, items: [secondRoundItems[4]] };
    }
  });

  const mindmapBranches: MindmapBranch[] = [
    { key: "role", title: p.applications.mindmap.branches.role, items: roleRequirements },
    { key: "uniform", title: p.applications.mindmap.branches.uniform, items: uniformRequirements },
    { key: "second", title: p.applications.mindmap.branches.second, items: secondRoundItems },
  ];

  const pickRole = (index: number) => {
    setSelectedRole(index);
    setLastRole(index);
  };

  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <div className="border-b border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label={p.menu.label}
            onKeyDown={onTabKeyDown}
            className="flex flex-wrap items-center justify-center gap-2 py-4"
          >
            {(["policy", "applications"] as const).map((key) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  id={TAB_IDS[key]}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={key === "policy" ? "policy-panel" : "applications-panel"}
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectTab(key)}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    active
                      ? "border-transparent bg-gradient-to-r from-brand-500 to-emerald-500 text-white shadow-[0_10px_24px_-8px_rgba(20,184,166,0.5)]"
                      : "border-slate-200/90 bg-white/80 text-slate-700 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-brand-400/40 dark:hover:text-brand-300"
                  }`}
                >
                  {key === "policy" ? p.menu.policy : p.menu.applications}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div id="policy-panel" role="tabpanel" aria-labelledby={TAB_IDS.policy} hidden={tab !== "policy"}>
          <Section id="employees">
            <SectionHeader title={p.employees.title} subtitle={p.employees.subtitle} />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {p.employees.items.map((rule, i) => (
                <div key={rule.title} className="card card-hover">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                      {employeeIcons[i % employeeIcons.length]}
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-300 dark:text-white/20">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {i + 1}. {rule.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{rule.desc}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="applicants" className="bg-slate-50/75 dark:bg-white/[0.015]">
            <SectionHeader title={p.applicants.title} subtitle={p.applicants.subtitle} />
            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
              <div className="card p-7">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{p.applicants.firstRound.title}</h3>
                <ol className="mt-6 space-y-4">
                  {p.applicants.firstRound.items.map((item, i) => (
                    <li key={i} className="flex gap-3.5">
                      <NumberBadge n={i + 1} />
                      <p className="pt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{item}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="card p-7">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{p.applicants.secondRound.title}</h3>
                <ol className="mt-6 space-y-4">
                  {p.applicants.secondRound.items.map((item, i) => (
                    <li key={i} className="flex gap-3.5">
                      <NumberBadge n={i + 1} />
                      <p className="pt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{item}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Section>
      </div>

      <div
        id="applications-panel"
        role="tabpanel"
        aria-labelledby={TAB_IDS.applications}
        hidden={tab !== "applications"}
      >
          <Section id="applications">
            <div className="flex justify-center sm:justify-start">
              <button type="button" onClick={() => selectTab("policy")} className="btn-primary">
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M12.5 4.5 7 10l5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {p.menu.back}
              </button>
            </div>

            <div className="mt-10">
              <SectionHeader
                eyebrow={p.applications.eyebrow}
                title={p.applications.title}
                subtitle={p.applications.subtitle}
              />
            </div>

            <div className="mt-12">
              <div className="text-center">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {p.applications.rolesTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {p.applications.rolesSubtitle}
                </p>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {roleItems.map((role, index) => {
                  const selected = selectedRole === index;
                  const logoKey = ROLE_KEYS[index] ?? "swe";
                  return (
                    <button
                      key={role.title}
                      type="button"
                      aria-pressed={selected}
                      aria-expanded={selected}
                      aria-controls="role-requirements"
                      onClick={() => pickRole(index)}
                      className={`card card-hover group flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                        selected
                          ? "border-brand-400 ring-2 ring-brand-400/35 dark:border-brand-400/70 dark:ring-brand-400/25"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-brand-200/70 bg-gradient-to-br from-brand-50 to-emerald-50 text-brand-600 dark:border-brand-500/25 dark:from-brand-500/15 dark:to-emerald-500/10 dark:text-brand-300">
                          <RoleLogo role={logoKey} className="h-9 w-9" />
                        </span>
                        <span className="eyebrow">{role.dept}</span>
                      </div>
                      <h4 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{role.title}</h4>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {role.desc}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-300">
                        {selected ? p.applications.ctaActive : p.applications.cta}
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          aria-hidden="true"
                          className={`h-4 w-4 transition-transform duration-200 ${selected ? "rotate-90" : "group-hover:translate-x-0.5"}`}
                        >
                          <path
                            d="M7.5 4.5 13 10l-5.5 5.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="role-requirements" className="mt-12 scroll-mt-24">
              {roleData ? (
                <Reveal key={`${selectedRole}-${tab}`} y={16}>
                  <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-brand-200/70 bg-gradient-to-br from-brand-50 to-emerald-50 text-brand-600 dark:border-brand-500/25 dark:from-brand-500/15 dark:to-emerald-500/10 dark:text-brand-300">
                      <RoleLogo role={roleLogoKey} className="h-10 w-10" />
                    </span>
                    <div>
                      <span className="eyebrow">{roleData.dept}</span>
                      <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {roleData.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {roleData.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-6">
                    <RequirementTimeline
                      title={p.applications.timeline.title}
                      subtitle={p.applications.timeline.subtitle}
                      steps={timelineSteps}
                    />
                    <RequirementMindmap
                      title={p.applications.mindmap.title}
                      subtitle={p.applications.mindmap.subtitle}
                      centerLabel={p.applications.mindmap.centerLabel}
                      centerTitle={roleData.title}
                      branches={mindmapBranches}
                    />
                  </div>
                </Reveal>
              ) : (
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">{p.applications.selectHint}</p>
              )}
            </div>

            <div className="mt-12 flex justify-center">
              <button type="button" onClick={() => selectTab("policy")} className="btn-secondary">
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M12.5 4.5 7 10l5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {p.menu.back}
              </button>
            </div>
          </Section>
      </div>
    </>
  );
}
