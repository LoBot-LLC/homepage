"use client";

import { useEffect, useRef } from "react";
import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { Section, SectionHeader } from "../ui";
import { Reveal } from "../motion/Reveal";
import { TiltCard } from "../three/TiltCard";
import { ProductScene } from "../three/ProductScene";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";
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
        className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-white/95 text-slate-800 shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-brand-400/40 dark:hover:bg-white/10"
      >
        <GithubIcon className="h-5 w-5" />
      </a>
    </div>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const inner = heroInnerRef.current;
    if (!hero || !inner || prefersReducedMotion()) return;

    const g = registerGsap();
    const ctx = g.context(() => {
      g.to(inner, {
        yPercent: 10,
        opacity: 0.3,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* HERO */}
      <div ref={heroRef} className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
        <ProductScene className="pointer-events-none absolute inset-0 z-0" />
        <div className="bg-grid pointer-events-none absolute inset-0 z-0 opacity-70" />
        <div className="pointer-events-none absolute -top-40 left-1/2 z-0 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/15" />
        <div ref={heroInnerRef} className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <div className="animate-fade-up flex justify-center [perspective:900px]">
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-3 shadow-lg backdrop-blur-md transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-2 dark:border-white/10 dark:bg-white/5">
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
          <div>
            <SectionHeader center={false} eyebrow="01" title={p.problem.title} subtitle={p.problem.lead} />
          </div>
          <Reveal selector="[data-reveal-card]" stagger={0.07} y={24}>
            <ul className="space-y-4">
              {p.problem.items.map((it, i) => (
                <li key={i} data-reveal-card>
                  <TiltCard className="rounded-3xl" intensity={6}>
                    <div className="card card-hover relative flex gap-4 overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-12 -right-10 h-24 w-24 rounded-full bg-rose-400/10 blur-2xl"
                      />
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-sm font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <p className="relative text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">{it}</p>
                    </div>
                  </TiltCard>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* FEATURES */}
      <Section id="features" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <SectionHeader eyebrow="02" title={p.features.title} />
        <Reveal
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          selector="[data-reveal-card]"
          stagger={0.08}
          y={26}
        >
          {p.features.items.map((f) => (
            <div key={f.title} data-reveal-card className="h-full">
              <TiltCard className="h-full rounded-3xl">
                <div className="card card-hover relative flex h-full flex-col overflow-hidden">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-10 h-28 w-28 rounded-full bg-teal-400/10 blur-2xl"
                  />
                  <div className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-400/10">
                    <CheckIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <h3 className="relative mt-4 text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
                </div>
              </TiltCard>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* WHY BETTER */}
      <Section id="why">
        <SectionHeader eyebrow="03" title={p.better.title} subtitle={p.better.lead} />
        <Reveal className="mt-12 [perspective:1400px]" y={24}>
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 shadow-[0_6px_28px_rgba(15,23,42,0.04)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
            />
            <div className="overflow-x-auto">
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
                <tbody className="divide-y divide-slate-200/70 [&>tr]:transition-colors [&>tr]:duration-200 [&>tr]:ease-out [&>tr:hover]:bg-slate-50/70 dark:divide-white/10 dark:[&>tr:hover]:bg-white/[0.02]">
                  {p.better.rows.map((r) => (
                    <tr key={r.label}>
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
          </div>
        </Reveal>
      </Section>

      {/* AUDIENCE */}
      <Section id="audience" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <SectionHeader eyebrow="04" title={p.audience.title} />
        <Reveal
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          selector="[data-reveal-card]"
          stagger={0.08}
          y={26}
        >
          {p.audience.items.map((a, i) => (
            <div key={a.title} data-reveal-card className="h-full">
              <TiltCard className="h-full rounded-3xl">
                <div className="card card-hover relative flex h-full gap-4 overflow-hidden">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-10 h-28 w-28 rounded-full bg-brand-400/10 blur-2xl"
                  />
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                    {audienceIcons[i]}
                  </div>
                  <div className="relative">
                    <h3 className="font-bold text-slate-900 dark:text-white">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a.desc}</p>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* CTA */}
      <Section>
        <Reveal y={28}>
          <div className="relative overflow-hidden rounded-[2rem] border border-teal-400/30 bg-gradient-to-br from-[#0a1a22] to-[#0f2a33] px-6 py-16 text-center shadow-2xl">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-400/20 sm:h-96 sm:w-96"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-300/10 sm:h-[30rem] sm:w-[30rem]"
            />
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
