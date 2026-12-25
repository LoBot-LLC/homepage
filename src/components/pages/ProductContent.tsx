"use client";

import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { Section, SectionHeader } from "../ui";
import { Forecast3DChart } from "../three/Forecast3DChart";
import { Emblem3D, type EmblemKind } from "../ui/Emblem3D";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";

const audienceEmblems: EmblemKind[] = ["truck", "box", "briefcase", "factory", "chart", "rocket"];

function ActionButtons({ center = false }: { center?: boolean }) {
  const { t } = useApp();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
      <a href={TECNO_URL} target="_blank" rel="noopener noreferrer" className="btn-primary px-7 py-4" data-testid="try-now">
        {t.common.tryNow} <ExternalIcon className="h-4 w-4" />
      </a>
      <a
        href={TECNO_GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.common.viewGithub}
        title={t.common.viewGithub}
        data-testid="tecno-github"
        className="emblem-3d inline-flex h-[52px] w-[52px] items-center justify-center rounded-xl border border-teal-900/18 bg-white/70 text-slate-900 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-teal-400 dark:border-teal-300/25 dark:bg-[#071624]/75 dark:text-white"
      >
        <GithubIcon className="h-5 w-5" />
      </a>
    </div>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;

  return (
    <>
      {/* SPATIAL PRODUCT COMMAND HERO */}
      <div className="hero-canvas relative overflow-hidden pt-16 pb-20 sm:pt-20 sm:pb-24">
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <div className="animate-fade-up">
            <div className="flex items-center gap-3.5">
              <div className="emblem-3d rounded-2xl border border-teal-400/50 bg-[#0a2a30] p-2.5 shadow-[0_14px_30px_-6px_rgba(45,212,191,0.5)]">
                <TecnoLogo className="h-12 w-12" />
              </div>
              <span className="eyebrow">
                <span className="h-2 w-2 animate-pulse rounded-full bg-teal-400" />
                {t.nav.flagship} · LoBot LLC
              </span>
            </div>
            <h1 className="mt-6 text-5xl font-black tracking-tight text-slate-900 sm:text-7xl dark:text-white">
              TecnoIndicator
            </h1>
            <p className="text-gradient mt-4 text-xl font-extrabold sm:text-2xl">{p.tagline}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-teal-50/80">
              {p.intro}
            </p>
            <div className="mt-8">
              <ActionButtons />
            </div>
          </div>

          {/* Real Interactive 3D Forecast Stage */}
          <div data-gsap="scale-in">
            <Forecast3DChart />
          </div>
        </div>
      </div>

      {/* PROBLEM */}
      <Section id="problem">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader center={false} eyebrow="01 // PROBLEM" title={p.problem.title} subtitle={p.problem.lead} />
          </div>
          <ul className="space-y-4" data-gsap="stagger">
            {p.problem.items.map((it, i) => (
              <li key={i} className="monolith monolith-hover flex items-start gap-5 p-6">
                <span className="emblem-3d flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/50 bg-rose-500/18 font-mono text-sm font-black text-rose-700 dark:text-rose-200">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-slate-800 sm:text-base dark:text-teal-50/85">{it}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* FEATURES — ASYMMETRIC BENTO */}
      <Section id="features">
        <SectionHeader eyebrow="02 // CAPABILITIES" title={p.features.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-gsap="stagger">
          {p.features.items.map((f, i) => (
            <Tilt3DCard
              key={f.title}
              intensity={6}
              className={`rounded-[1.5rem] ${i === 0 || i === 7 ? "lg:col-span-2" : ""}`}
            >
              <div className="monolith monolith-hover group flex h-full flex-col justify-between p-7">
                <div className="flex items-center justify-between">
                  <Emblem3D kind={i % 2 === 0 ? "check" : "spark"} tone={i % 3 === 0 ? "emerald" : "teal"} size="sm" />
                  <span className="font-mono text-[10px] font-bold tracking-widest text-teal-600/75 dark:text-teal-300/65">
                    FEAT // {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-6">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{f.desc}</p>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      {/* WHY BETTER — HOLOGRAPHIC MATRIX */}
      <Section id="why">
        <SectionHeader eyebrow="03 // BENCHMARK" title={p.better.title} subtitle={p.better.lead} />
        <div data-gsap="scale-in" className="monolith hud-corners mt-14 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-teal-500/20 bg-teal-500/8 dark:bg-teal-400/8">
              <tr>
                <th className="px-6 py-5 font-mono text-xs font-bold tracking-widest text-slate-700 uppercase dark:text-teal-200">{p.better.headers.capability}</th>
                <th className="bg-teal-500/12 px-6 py-5 font-bold text-teal-800 dark:bg-teal-400/15 dark:text-teal-200">
                  <span className="inline-flex items-center gap-2"><TecnoLogo className="h-5 w-5" />{p.better.headers.us}</span>
                </th>
                <th className="px-6 py-5 font-mono text-xs font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">{p.better.headers.them}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-900/10 dark:divide-teal-300/12">
              {p.better.rows.map((r) => (
                <tr key={r.label} className="transition hover:bg-teal-500/6 dark:hover:bg-teal-400/6">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{r.label}</td>
                  <td className="bg-teal-500/6 px-6 py-4 text-slate-800 dark:bg-teal-400/6 dark:text-teal-50">
                    <span className="inline-flex items-start gap-2"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{r.us}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-start gap-2"><CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />{r.them}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* AUDIENCE — 3D EMBLEM BENTO */}
      <Section id="audience">
        <SectionHeader eyebrow="04 // OPERATORS" title={p.audience.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
          {p.audience.items.map((a, i) => (
            <Tilt3DCard key={a.title} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover group flex h-full items-start gap-4 p-7">
                <Emblem3D kind={audienceEmblems[i]} tone={i % 2 === 0 ? "teal" : "sky"} size="md" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{a.desc}</p>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section>
        <div data-gsap="scale-in" className="monolith hud-corners relative overflow-hidden bg-gradient-to-br from-[#061822]/92 via-[#092834]/90 to-[#061620]/94 px-6 py-20 text-center text-white">
          <TecnoLogo className="relative mx-auto h-16 w-16 drop-shadow-[0_0_24px_rgba(45,212,191,0.55)]" />
          <h2 className="relative mt-6 text-4xl font-black tracking-tight">{p.cta.title}</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-teal-50/80">{p.cta.subtitle}</p>
          <div className="relative mt-9">
            <ActionButtons center />
          </div>
        </div>
      </Section>
    </>
  );
}
