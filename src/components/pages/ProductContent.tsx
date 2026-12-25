"use client";

import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { Section, SectionHeader } from "../ui";
import { Reveal } from "../Reveal";
import { EnergyScene3D } from "../three/EnergyScene3D";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";

const audienceIcons = ["🚚", "📦", "💼", "🏭", "📊", "🚀"];

function ActionButtons({ center = false }: { center?: boolean }) {
  const { t } = useApp();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
      <a href={TECNO_URL} target="_blank" rel="noopener noreferrer" className="btn-primary px-6 py-3.5" data-testid="try-now">
        {t.common.tryNow} <ExternalIcon className="h-4 w-4" />
      </a>
      <a
        href={TECNO_GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.common.viewGithub}
        title={t.common.viewGithub}
        data-testid="tecno-github"
        className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-white/95 text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-brand-400/40 dark:hover:bg-white/10"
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
      {/* HERO */}
      <div className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/15" />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full opacity-40 md:w-[64%] md:opacity-100 lg:w-[60%]"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 36%)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 36%)",
          }}
        >
          <EnergyScene3D className="h-full w-full" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <div className="animate-fade-up flex justify-center">
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-3 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <TecnoLogo className="h-16 w-16 drop-shadow-[0_0_24px_rgba(45,212,191,0.45)]" />
            </div>
          </div>
          <span className="eyebrow mt-6">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
            {t.nav.flagship} · LoBot LLC
          </span>
          <h1 className="animate-fade-up mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            TecnoIndicator
          </h1>
          <p className="text-gradient mt-4 text-xl font-bold">{p.tagline}</p>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">{p.intro}</p>
          <div className="mt-8">
            <ActionButtons center />
          </div>
        </div>
      </div>

      {/* PROBLEM */}
      <Section id="problem">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <Reveal>
            <SectionHeader center={false} eyebrow="01" title={p.problem.title} subtitle={p.problem.lead} />
          </Reveal>
          <ul className="space-y-4">
            {p.problem.items.map((it, i) => (
              <li key={i}>
                <Reveal delay={i * 0.06}>
                  <div className="card card-hover flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-sm font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">{it}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* FEATURES */}
      <Section id="features" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <Reveal>
          <SectionHeader eyebrow="02" title={p.features.title} />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {p.features.items.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.06} className="h-full">
              <div className="card card-hover h-full">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-400/10">
                  <CheckIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* WHY BETTER */}
      <Section id="why">
        <Reveal>
          <SectionHeader eyebrow="03" title={p.better.title} subtitle={p.better.lead} />
        </Reveal>
        <Reveal delay={0.08} className="mt-12">
          <div className="overflow-x-auto rounded-3xl border border-slate-200/80 bg-white/85 shadow-[0_6px_28px_rgba(15,23,42,0.04)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/90 dark:border-white/10 dark:bg-white/[0.03]">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">{p.better.headers.capability}</th>
                  <th className="bg-brand-50/60 px-6 py-4 font-bold text-teal-700 dark:bg-brand-500/10 dark:text-teal-300">
                    <span className="inline-flex items-center gap-2"><TecnoLogo className="h-5 w-5" />{p.better.headers.us}</span>
                  </th>
                  <th className="px-6 py-4 font-bold text-slate-500 dark:text-slate-400">{p.better.headers.them}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {p.better.rows.map((r) => (
                  <tr key={r.label} className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{r.label}</td>
                    <td className="bg-brand-50/30 px-6 py-4 text-slate-700 dark:bg-brand-500/[0.04] dark:text-slate-200">
                      <span className="inline-flex items-start gap-2"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{r.us}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-start gap-2"><CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />{r.them}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </Section>

      {/* AUDIENCE */}
      <Section id="audience" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <Reveal>
          <SectionHeader eyebrow="04" title={p.audience.title} />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {p.audience.items.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.06} className="h-full">
              <div className="card card-hover flex h-full gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {audienceIcons[i]}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{a.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-teal-400/30 bg-gradient-to-br from-[#0a1a22] to-[#0f2a33] px-6 py-16 text-center shadow-2xl">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
            <TecnoLogo className="relative mx-auto h-14 w-14" />
            <h2 className="relative mt-5 text-3xl font-extrabold text-white">{p.cta.title}</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-slate-300">{p.cta.subtitle}</p>
            <div className="relative mt-8">
              <ActionButtons center />
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
