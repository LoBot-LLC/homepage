"use client";

import { useApp } from "../Providers";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import { PolicyMenu } from "../policy/PolicyMenu";
import { RoleExplorer } from "../policy/RoleExplorer";

const employeeIcons = ["🤝", "✅", "🚭", "🛡️", "🔒", "🤫", "🎉"];

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;

  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <PolicyMenu />

      <Section id="employees" scrollMargin="scroll-mt-36">
        <SectionHeader title={p.employees.title} subtitle={p.employees.subtitle} />
        <div data-reveal-group className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

      <Section id="applicants" scrollMargin="scroll-mt-36" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <SectionHeader title={p.applicants.title} subtitle={p.applicants.subtitle} />
        <div data-reveal-group className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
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

        {/* ROLE EXPLORER — every role LoBot offers, with its requirements */}
        <div id="roles" className="mt-20 scroll-mt-36">
          <SectionHeader eyebrow={p.roles.eyebrow} title={p.roles.title} subtitle={p.roles.subtitle} />
          <div className="mt-12">
            <RoleExplorer menuId="policy-menu" />
          </div>
        </div>
      </Section>
    </>
  );
}
