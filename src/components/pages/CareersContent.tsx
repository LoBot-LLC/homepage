"use client";

import { useState } from "react";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import { Emblem3D, type EmblemKind } from "../ui/Emblem3D";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import { COMPANY_EMAIL } from "@/lib/site";

const believeEmblems: EmblemKind[] = ["shield", "target", "globe", "compass", "scale", "nodes"];
const operateEmblems: EmblemKind[] = ["flame", "search", "bolt", "spark", "award"];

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

function RoleRow({
  role,
  t,
}: {
  role: RoleItem;
  t: { type: string; chooseLevel: string; chooseOne: string; apply: string };
}) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  const buildSubject = () => {
    const parts = [`Application: ${role.title}`];
    if (selectedLevel) parts.push(selectedLevel);
    if (selectedTrack) parts.push(selectedTrack);
    return parts.join(" · ");
  };

  const selectedCls =
    "rounded-lg border border-teal-400 bg-teal-500/20 text-teal-800 shadow-xs dark:text-teal-100";
  const unselectedCls =
    "rounded-lg border border-teal-900/15 bg-white/60 text-slate-700 hover:border-teal-400 dark:border-teal-300/20 dark:bg-white/[0.04] dark:text-teal-100/80";

  return (
    <Tilt3DCard intensity={4} className="rounded-[1.5rem]">
      <div className="monolith monolith-hover flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-teal-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-teal-800 uppercase dark:bg-teal-400/18 dark:text-teal-200">
              {role.dept}
            </span>
            <span className="rounded bg-slate-200/70 px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 uppercase dark:bg-white/10 dark:text-slate-300">
              {t.type}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-black text-slate-900 dark:text-white">{role.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{role.desc}</p>

          {role.levels && role.levels.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-teal-200/65">{t.chooseLevel}</span>
              {role.levels.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                  className={`px-3 py-1 font-mono text-xs font-bold transition ${selectedLevel === level ? selectedCls : unselectedCls}`}
                >
                  {level}
                </button>
              ))}
            </div>
          )}

          {role.tracks.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-teal-200/65">{t.chooseOne}</span>
              {role.tracks.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => setSelectedTrack(selectedTrack === tr ? null : tr)}
                  className={`px-3 py-1 font-mono text-xs font-bold transition ${selectedTrack === tr ? selectedCls : unselectedCls}`}
                >
                  {tr}
                </button>
              ))}
            </div>
          )}
        </div>
        <a href={mailto(buildSubject())} className="btn-primary shrink-0 px-7">
          {t.apply}
        </a>
      </div>
    </Tilt3DCard>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;
  const [activeDept, setActiveDept] = useState<string>("ALL");

  const depts = Array.from(new Set(c.roles.items.map((r) => r.dept)));
  const visibleRoles =
    activeDept === "ALL" ? c.roles.items : c.roles.items.filter((r) => r.dept === activeDept);

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} subtitle={c.message}>
        <a href="#apply" className="btn-primary px-7 py-4">{c.cta.title}</a>
      </PageHero>

      <Section id="believe">
        <SectionHeader eyebrow="01 // PRINCIPLES" title={c.believe.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
          {c.believe.items.map((b, i) => (
            <Tilt3DCard key={b.title} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover group h-full p-7">
                <Emblem3D kind={believeEmblems[i]} tone={i % 2 === 0 ? "teal" : "emerald"} size="md" />
                <h3 className="mt-5 text-lg font-black text-slate-900 dark:text-white">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{b.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="operate">
        <SectionHeader eyebrow="02 // OPERATING SYSTEM" title={c.operate.title} />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-gsap="stagger">
          {c.operate.items.map((o, i) => (
            <Tilt3DCard key={o.title} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover group flex h-full flex-col items-center p-6 text-center">
                <Emblem3D kind={operateEmblems[i]} tone={i % 2 === 0 ? "sky" : "teal"} size="md" />
                <h3 className="mt-4 font-black text-slate-900 dark:text-white">{o.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-teal-50/75">{o.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="roles">
        <SectionHeader eyebrow="03 // OPEN ROLES" title={c.roles.title} subtitle={c.roles.subtitle} />

        {/* Department Filter Deck */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {["ALL", ...depts].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setActiveDept(d)}
              className={`rounded-xl border px-4 py-2 font-mono text-xs font-bold tracking-wider uppercase transition ${
                activeDept === d
                  ? "border-teal-400 bg-brand-600 text-white shadow-md dark:bg-teal-400 dark:text-slate-950"
                  : "border-teal-900/15 bg-white/60 text-slate-700 hover:border-teal-400 dark:border-teal-300/20 dark:bg-white/[0.05] dark:text-teal-100"
              }`}
            >
              {d === "ALL" ? `All (${c.roles.items.length})` : d}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-4xl space-y-4">
          {visibleRoles.map((r) => (
            <RoleRow key={r.title} role={r} t={c.roles} />
          ))}
        </div>
      </Section>

      <Section id="hiring">
        <SectionHeader eyebrow="04 // PROCESS" title={c.hiring.title} />
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2" data-gsap="stagger">
          {c.hiring.steps.map((s, i) => (
            <Tilt3DCard key={s.title} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover hud-corners h-full p-8">
                <NumberBadge n={i + 1} />
                <h3 className="mt-5 text-xl font-black text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{s.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      <Section id="apply">
        <div
          data-gsap="scale-in"
          className="monolith hud-corners relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-600 px-6 py-20 text-center text-white shadow-[0_30px_80px_-20px_rgba(20,184,166,0.55)] sm:px-12"
        >
          <h2 className="relative text-4xl font-black tracking-tight sm:text-5xl">{c.cta.title}</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-lg text-teal-50/90">{c.cta.subtitle}</p>
          <div className="relative mx-auto mt-9 flex max-w-xl flex-col items-stretch gap-3 rounded-2xl bg-white/95 p-2.5 shadow-2xl sm:flex-row sm:items-center dark:bg-[#051019]">
            <span data-testid="careers-email" className="flex flex-1 items-center gap-2 px-3 py-2 font-mono text-sm font-bold text-slate-900 select-all dark:text-teal-100">
              <MailIcon className="h-5 w-5 text-teal-500" /> {COMPANY_EMAIL}
            </span>
            <CopyButton />
            <a href={mailto("Application: [Role]")} className="btn-primary">{c.cta.button}</a>
          </div>
        </div>
      </Section>
    </>
  );
}
