"use client";

import { Fragment, useState } from "react";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { NumberBadge, Section, SectionHeader } from "../ui";
import { Reveal } from "../Reveal";
import { CareersScene3D } from "../three/CareersScene3D";
import { COMPANY_EMAIL } from "@/lib/site";

const believeIcons = ["🤝", "🎯", "🌐", "🧭", "⚖️", "🤖"];
const operateIcons = ["🕊️", "🔍", "⚡", "☀️", "🏅"];

function mailto(subject: string) {
  return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

type RoleItem = {
  dept: string;
  title: string;
  desc: string;
  tracks: string[];
  levels?: string[];
};

type RoleCardProps = {
  role: RoleItem;
  t: {
    type: string;
    chooseLevel: string;
    chooseOne: string;
    apply: string;
  };
};

function RoleCard({ role, t }: RoleCardProps) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  const buildSubject = () => {
    const parts = [`Application: ${role.title}`];
    if (selectedLevel) parts.push(selectedLevel);
    if (selectedTrack) parts.push(selectedTrack);
    return parts.join(" · ");
  };

  const selectedCls =
    "rounded-xl border border-brand-400 text-brand-700 bg-brand-50 shadow-xs transition dark:border-brand-400 dark:text-brand-300 dark:bg-brand-900/25";
  const unselectedCls =
    "rounded-xl border border-slate-200 text-slate-700 bg-white/70 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-brand-400/40 dark:hover:text-brand-300";

  return (
    <div key={role.title} className="card card-hover flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
          {t.type}
        </span>
        <h3 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">{role.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{role.desc}</p>

        {role.levels && role.levels.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.chooseLevel}</span>
            {role.levels.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                className={`px-3 py-1 text-xs font-semibold ${selectedLevel === level ? selectedCls : unselectedCls}`}
              >
                {level}
              </button>
            ))}
          </div>
        )}

        {role.tracks.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.chooseOne}</span>
            {role.tracks.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setSelectedTrack(selectedTrack === tr ? null : tr)}
                className={`px-3 py-1 text-xs font-semibold ${selectedTrack === tr ? selectedCls : unselectedCls}`}
              >
                {tr}
              </button>
            ))}
          </div>
        )}
      </div>
      <a href={mailto(buildSubject())} className="btn-secondary shrink-0 px-6">
        {t.apply}
      </a>
    </div>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;

  return (
    <>
      <div className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-36 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/20" />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full opacity-35 md:w-[62%] md:opacity-100 lg:w-[58%]"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 34%)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 34%)",
          }}
        >
          <CareersScene3D className="h-full w-full" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
            {c.eyebrow}
          </span>
          <h1 className="animate-fade-up mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] dark:text-white">
            {c.title}
          </h1>
          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            {c.message}
          </p>
          <div className="mt-8 flex justify-center">
            <a href="#apply" className="btn-primary px-6 py-3.5">{c.cta.title}</a>
          </div>
        </div>
      </div>

      <Section id="believe">
        <Reveal>
          <SectionHeader title={c.believe.title} />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {c.believe.items.map((b, i) => (
            <Reveal key={b.title} delay={i * 0.06} className="h-full">
              <div className="card card-hover h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {believeIcons[i]}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{b.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="operate" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <Reveal>
          <SectionHeader title={c.operate.title} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {c.operate.items.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.05} className="h-full">
              <div className="card card-hover h-full text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {operateIcons[i]}
                </div>
                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{o.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{o.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="roles">
        <Reveal>
          <SectionHeader title={c.roles.title} subtitle={c.roles.subtitle} />
        </Reveal>
        <div className="mx-auto mt-12 max-w-4xl space-y-8">
          {Object.entries(
            c.roles.items.reduce<Record<string, RoleItem[]>>((acc, role) => {
              (acc[role.dept] ||= []).push(role);
              return acc;
            }, {})
          ).map(([dept, roles]) => (
            <Fragment key={dept}>
              <div>
                <Reveal>
                  <h3 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
                    <span className="h-2 w-2 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
                    {dept}
                  </h3>
                </Reveal>
                <div className="space-y-4">
                  {roles.map((r, i) => (
                    <Reveal key={r.title} delay={Math.min(i, 4) * 0.05}>
                      <RoleCard role={r} t={c.roles} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      </Section>

      <Section id="hiring" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <Reveal>
          <SectionHeader title={c.hiring.title} />
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {c.hiring.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06} className="h-full">
              <div className="card card-hover h-full">
                <NumberBadge n={i + 1} />
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="apply">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-cyan-700 px-6 py-16 text-center shadow-2xl sm:px-12">
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <h2 className="relative text-4xl font-extrabold tracking-tight text-white">{c.cta.title}</h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-lg text-brand-50">{c.cta.subtitle}</p>
            <div className="relative mx-auto mt-8 flex max-w-xl flex-col items-stretch gap-3 rounded-2xl bg-white p-2.5 shadow-xl sm:flex-row sm:items-center dark:bg-slate-900">
              <span data-testid="careers-email" className="flex flex-1 items-center gap-2 px-3 py-2 font-mono text-sm font-semibold text-slate-800 select-all dark:text-slate-100">
                <MailIcon className="h-5 w-5 text-brand-500" /> {COMPANY_EMAIL}
              </span>
              <CopyButton />
              <a href={mailto("Application: [Role]")} className="btn-primary">{c.cta.button}</a>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
