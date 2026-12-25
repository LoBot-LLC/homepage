"use client";

import { useCallback, useState, type ReactElement } from "react";
import { useApp } from "../Providers";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import {
  ArrowLeft,
  ArrowRight,
  CodeIcon,
  GlobeHandshakeIcon,
  PaletteIcon,
  PeopleIcon,
  PenIcon,
  SearchChartIcon,
  ServerStackIcon,
} from "../Icons";

const employeeIcons = ["🤝", "✅", "🚭", "🛡️", "🔒", "🤫", "🎉"];

/** English role titles, in the exact order of t.careers.roles.items — stable keys for icons + requirements across all languages. */
const ROLE_KEYS = [
  "Software Engineer",
  "DevOps Engineer",
  "HR Specialist",
  "External Relations Coordinator",
  "Market Research Analyst",
  "Content Manager",
  "Graphic Designer",
] as const;

type RoleKey = (typeof ROLE_KEYS)[number];
type IconComponent = (props: { className?: string }) => ReactElement;

const ROLE_ICONS: Record<RoleKey, IconComponent> = {
  "Software Engineer": CodeIcon,
  "DevOps Engineer": ServerStackIcon,
  "HR Specialist": PeopleIcon,
  "External Relations Coordinator": GlobeHandshakeIcon,
  "Market Research Analyst": SearchChartIcon,
  "Content Manager": PenIcon,
  "Graphic Designer": PaletteIcon,
};

function roleIcon(key: RoleKey): IconComponent {
  return ROLE_ICONS[key] ?? CodeIcon;
}

type StageKind = "role" | "uniform";

interface Stage {
  title: string;
  bullets: string[];
  kind: StageKind;
}

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const ex = p.applicants.explorer;
  const roles = t.careers.roles.items;
  const [selectedKey, setSelectedKey] = useState<RoleKey | null>(null);

  const returnToMenu = useCallback(() => {
    setSelectedKey(null);
    const reduce =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      document.getElementById("applicants")?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  const selected = selectedKey === null ? null : roles.find((_, i) => ROLE_KEYS[i] === selectedKey) ?? null;
  const selectedIndex = selectedKey === null ? -1 : ROLE_KEYS.indexOf(selectedKey);
  const roleReqs: string[] = selectedKey === null ? [] : ex.requirements[selectedKey];

  // Timeline stages: role-specific proof interleaved with the uniform requirements shared by every role.
  const stages: Stage[] = selectedKey
    ? [
        { title: ex.stages[0], bullets: [p.applicants.firstRound.items[0]], kind: "uniform" },
        { title: ex.stages[1], bullets: roleReqs, kind: "role" },
        { title: ex.stages[2], bullets: [p.applicants.firstRound.items[6]], kind: "uniform" },
        { title: ex.stages[3], bullets: [p.applicants.firstRound.items[7]], kind: "uniform" },
        { title: ex.stages[4], bullets: [p.applicants.secondRound.items[0]], kind: "uniform" },
        {
          title: ex.stages[5],
          bullets: [p.applicants.secondRound.items[1], p.applicants.secondRound.items[2], p.applicants.secondRound.items[3]],
          kind: "uniform",
        },
        { title: ex.stages[6], bullets: [p.applicants.secondRound.items[4]], kind: "uniform" },
      ]
    : [];

  const uniformRound1 = selectedKey
    ? [p.applicants.firstRound.items[0], p.applicants.firstRound.items[6], p.applicants.firstRound.items[7]]
    : [];

  const kindBadge = (kind: StageKind) => (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        kind === "role"
          ? "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
          : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
      }`}
    >
      {kind === "role" ? ex.roleSpecific : ex.uniform}
    </span>
  );

  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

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

        {/* ---- Role explorer: menu view ---- */}
        {selectedKey === null && (
          <div className="mt-12">
            <div className="mx-auto max-w-2xl text-center">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{ex.menuTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{ex.menuSubtitle}</p>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {roles.map((role, i) => {
                const key = ROLE_KEYS[i];
                if (!key) return null;
                const Icon = roleIcon(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedKey(key)}
                    className="card card-hover group flex flex-col items-start p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                    aria-label={`${role.title} — ${ex.viewRequirements}`}
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-colors duration-200 group-hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:group-hover:bg-brand-500/20">
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {role.dept}
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-bold leading-snug text-slate-900 dark:text-white">{role.title}</h4>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-transform duration-200 group-hover:translate-x-0.5 dark:text-brand-300">
                      {ex.viewRequirements}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---- Role explorer: detail view ---- */}
        {selectedKey !== null && selected && selectedIndex >= 0 && (
          <div className="mt-12">
            <button
              type="button"
              onClick={returnToMenu}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-brand-500/40 dark:hover:text-brand-300"
            >
              <ArrowLeft className="h-4 w-4" />
              {ex.backToMenu}
            </button>

            {/* Role header */}
            <div className="card mt-6 flex flex-col items-start gap-4 p-7 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                {(() => {
                  const Icon = roleIcon(selectedKey);
                  return <Icon className="h-8 w-8" />;
                })()}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selected.title}</h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {selected.dept}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{selected.desc}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {/* (a) Timeline chart */}
              <div className="card p-7">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{ex.timelineTitle}</h4>
                <ol className="relative mt-7 space-y-7 border-l-2 border-brand-200 pl-8 dark:border-brand-500/25">
                  {stages.map((stage, i) => (
                    <li key={i} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[2.65rem] flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                          stage.kind === "role"
                            ? "border-brand-500 bg-brand-500 text-white"
                            : "border-brand-300 bg-white text-brand-700 dark:border-brand-500/50 dark:bg-slate-900 dark:text-brand-300"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white">{stage.title}</h5>
                        {kindBadge(stage.kind)}
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {stage.bullets.map((bullet, j) => (
                          <li key={j} className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </div>

              {/* (b) Mindmap */}
              <div className="card p-7">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{ex.mindmapTitle}</h4>
                <div className="mt-7 flex flex-col items-center">
                  {/* central node */}
                  <div className="flex items-center gap-3 rounded-2xl border-2 border-brand-300 bg-brand-50 px-5 py-3 dark:border-brand-500/40 dark:bg-brand-500/10">
                    {(() => {
                      const Icon = roleIcon(selectedKey);
                      return <Icon className="h-6 w-6 text-brand-600 dark:text-brand-300" />;
                    })()}
                    <span className="text-sm font-bold text-brand-700 dark:text-brand-200">{selected.title}</span>
                  </div>

                  {/* connectors: one stub per branch */}
                  <div className="mt-0 grid w-full max-w-2xl grid-cols-1 sm:grid-cols-3" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex justify-center">
                        <span className="h-7 w-px bg-brand-300 dark:bg-brand-500/40" />
                      </div>
                    ))}
                  </div>

                  <div className="grid w-full gap-4 sm:grid-cols-3">
                    {[
                      { label: ex.groups[0], bullets: roleReqs, kind: "role" as StageKind },
                      { label: ex.groups[1], bullets: uniformRound1, kind: "uniform" as StageKind },
                      { label: ex.groups[2], bullets: p.applicants.secondRound.items, kind: "uniform" as StageKind },
                    ].map((group, i) => (
                      <div key={i} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-slate-900 dark:text-white">{group.label}</span>
                          {kindBadge(group.kind)}
                        </div>
                        <ul className="mt-3 space-y-2">
                          {group.bullets.map((bullet, j) => (
                            <li key={j} className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Way back to the Policy tab content */}
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={returnToMenu}
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-md transition-colors duration-200 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400"
              >
                <ArrowLeft className="h-4 w-4" />
                {ex.backToMenu}
              </button>
            </div>
          </div>
        )}

        {/* ---- Original round cards (unchanged content, kept below the explorer) ---- */}
        <div className={`mx-auto max-w-5xl gap-6 md:grid-cols-2 md:grid ${selectedKey === null ? "mt-16" : "mt-20"}`}>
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
    </>
  );
}