"use client";

import { Fragment, useState } from "react";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import { Tilt3DCard } from "../motion/Tilt3DCard";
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
    <Tilt3DCard intensity={5} className="rounded-3xl">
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
    </Tilt3DCard>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} subtitle={c.message} sceneVariant="careers">
        <div className="mt-8 flex justify-center">
          <a href="#apply" className="btn-primary px-6 py-3.5">{c.cta.title}</a>
        </div>
      </PageHero>

      <Section id="believe">
        <SectionHeader title={c.believe.title} />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
          {c.believe.items.map((b, i) => (
            <Tilt3DCard key={b.title} className="rounded-3xl">
              <div className="card card-hover h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {believeIcons[i]}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{b.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="operate" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <SectionHeader title={c.operate.title} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5" data-gsap="stagger">
          {c.operate.items.map((o, i) => (
            <Tilt3DCard key={o.title} className="rounded-3xl">
              <div className="card card-hover h-full text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {operateIcons[i]}
                </div>
                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{o.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{o.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="roles">
        <SectionHeader title={c.roles.title} subtitle={c.roles.subtitle} />
        <div className="mx-auto mt-12 max-w-4xl space-y-8">
          {Object.entries(
            c.roles.items.reduce<Record<string, RoleItem[]>>((acc, role) => {
              (acc[role.dept] ||= []).push(role);
              return acc;
            }, {})
          ).map(([dept, roles]) => (
            <Fragment key={dept}>
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
                  <span className="h-2 w-2 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
                  {dept}
                </h3>
                <div className="space-y-4">
                  {roles.map((r) => (
                    <RoleCard key={r.title} role={r} t={c.roles} />
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      </Section>

      <Section id="hiring" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <SectionHeader title={c.hiring.title} />
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2" data-gsap="stagger">
          {c.hiring.steps.map((s, i) => (
            <Tilt3DCard key={s.title} className="rounded-3xl">
              <div className="card card-hover h-full">
                <NumberBadge n={i + 1} />
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="apply">
        <div data-gsap="scale-in" className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-cyan-700 px-6 py-16 text-center shadow-2xl sm:px-12">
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
      </Section>
    </>
  );
}
