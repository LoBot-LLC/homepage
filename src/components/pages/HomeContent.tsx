"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { NumberBadge, Section, SectionHeader } from "../ui";
import { Forecast3DChart } from "../three/Forecast3DChart";
import { Emblem3D, type EmblemKind } from "../ui/Emblem3D";
import { Tilt3DCard } from "../motion/Tilt3DCard";

const problemEmblems: EmblemKind[] = ["volatility", "lock", "layers", "clock"];
const solutionEmblems: EmblemKind[] = ["radar", "brain", "target", "globe"];
const aiEmblems: EmblemKind[] = ["search", "nodes", "spark", "trend"];

const TECH_MARKS = [
  "Kilo Gateway",
  "TinyFish",
  "Playwright MCP",
  "DuckDuckGo",
  "Next.js",
  "Three.js",
  "GSAP",
];

export function HomeContent() {
  const { t } = useApp();
  const h = t.home;
  const sc = h.showcase;

  return (
    <>
      {/* ─── CH.00: CINEMATIC FULL-BLEED 3D WORLD HERO ────────────────────────── */}
      <div className="hero-canvas relative flex min-h-[calc(100vh-88px)] flex-col justify-between overflow-hidden pt-10 pb-8 sm:pt-14">
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
          {/* LEFT: Monumental display typography floating over the live 3D energy world */}
          <div className="animate-fade-up">
            <span className="eyebrow">
              <span className="h-2 w-2 animate-pulse rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]" aria-hidden="true" />
              {h.hero.badge}
            </span>

            <h1 className="mt-7 text-[clamp(2.65rem,6vw,5.1rem)] font-black tracking-tight text-slate-900 leading-[0.98] dark:text-white">
              {h.hero.title1}
              <span className="text-gradient mt-2 block">{h.hero.title2}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-teal-50/80">
              {h.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/products/tecnoindicator" className="btn-primary px-7 py-4 text-sm sm:text-base">
                {h.hero.primary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#contact" className="btn-secondary px-7 py-4 text-sm sm:text-base">
                {h.hero.secondary}
              </a>
            </div>
          </div>

          {/* RIGHT: Interactive 3D Forecast Stage (WebGL extruded 3D bars + glowing ribbons + slider!) */}
          <div className="relative" data-gsap="scale-in">
            <Forecast3DChart />
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { k: "10Y", v: h.hero.stat1 },
                { k: "8×", v: h.hero.stat2 },
                { k: "MIT", v: h.hero.stat3 },
              ].map((st) => (
                <div key={st.k} className="monolith px-4 py-3 text-center">
                  <p className="text-gradient font-mono text-2xl font-black">{st.k}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-teal-100/70">{st.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom HUD Telemetry Marquee Bar */}
        <div className="relative z-10 mx-auto mt-12 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="monolith hud-corners flex flex-col items-center justify-between gap-4 px-6 py-4 lg:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm">
              <span className="rounded bg-teal-500/18 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-teal-800 uppercase dark:bg-teal-400/20 dark:text-teal-200">
                {sc.bannerLead}
              </span>
              <span className="text-slate-700 dark:text-teal-50/80">{sc.bannerText}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-teal-200/70">
              {TECH_MARKS.map((m) => (
                <span key={m} className="transition hover:text-teal-500 dark:hover:text-teal-300">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── CH.01: ASYMMETRIC BENTO PROBLEM MATRIX ───────────────────────────── */}
      <Section id="problem">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              center={false}
              eyebrow={`CH.01 // ${h.problem.eyebrow}`}
              title={h.problem.title}
              subtitle={h.problem.subtitle}
            />
            <div className="mt-8 hidden lg:block">
              <p className="font-mono text-[11px] tracking-[0.2em] text-teal-700/80 uppercase dark:text-teal-300/75">
                ↓ Scroll to fly through volatility monoliths
              </p>
              <div className="mt-3 h-px w-48 bg-gradient-to-r from-teal-400 to-transparent" />
            </div>
          </div>

          {/* Asymmetric Bento Grid (NOT 4 equal boxes!) */}
          <div className="grid gap-5 sm:grid-cols-2" data-gsap="stagger">
            {h.problem.items.map((it, i) => (
              <Tilt3DCard
                key={it.title}
                intensity={7}
                className={`rounded-[1.5rem] ${i === 0 ? "sm:col-span-2" : ""} ${i === 3 ? "sm:col-span-2" : ""}`}
              >
                <div className="monolith monolith-hover hud-corners group flex h-full flex-col justify-between p-7 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <Emblem3D kind={problemEmblems[i]} tone={i === 0 ? "rose" : "teal"} size={i === 0 ? "lg" : "md"} />
                    <span className="font-mono text-xs font-black tracking-widest text-teal-600/70 dark:text-teal-300/60">
                      ERR // {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="mt-7">
                    <h3 className={`font-black text-slate-900 dark:text-white ${i === 0 ? "text-2xl sm:text-3xl" : "text-xl"}`}>
                      {it.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-teal-50/75">
                      {it.desc}
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </Section>

      {/* ─── CH.02: SPATIAL SPLIT SOLUTION RAILS ──────────────────────────────── */}
      <Section id="solution">
        <SectionHeader
          eyebrow={`CH.02 // ${h.solution.eyebrow}`}
          title={h.solution.title}
          subtitle={h.solution.subtitle}
        />

        <div className="mt-16 space-y-5" data-gsap="stagger">
          {h.solution.items.map((it, i) => (
            <Tilt3DCard key={it.title} intensity={4} className="rounded-[1.5rem]">
              <div
                className={`monolith monolith-hover group grid items-center gap-6 p-7 sm:grid-cols-[auto_1fr_auto] sm:p-9 ${
                  i % 2 === 1 ? "lg:ml-14" : "lg:mr-14"
                }`}
              >
                <Emblem3D kind={solutionEmblems[i]} tone={i % 2 === 0 ? "teal" : "emerald"} size="lg" />
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-teal-700 uppercase dark:text-teal-300">
                    MODULE 0{i + 1}
                  </span>
                  <h3 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
                    {it.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base dark:text-teal-50/75">
                    {it.desc}
                  </p>
                </div>
                <span className="text-gradient hidden font-mono text-6xl font-black opacity-25 transition group-hover:opacity-65 sm:block">
                  0{i + 1}
                </span>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      {/* ─── CH.03: MONUMENTAL ECOSYSTEM SHOWCASE DECK ────────────────────────── */}
      <Section id="ecosystem">
        <SectionHeader
          eyebrow={`CH.03 // ${h.ecosystem.eyebrow}`}
          title={h.ecosystem.title}
          subtitle={h.ecosystem.subtitle}
        />
        <div className="mt-14 space-y-8" data-gsap="scale-in">
          {h.ecosystem.products.map((p) => (
            <Tilt3DCard key={p.name} intensity={4} className="rounded-[1.75rem]">
              <Link
                href="/products/tecnoindicator"
                data-testid="ecosystem-tecnoindicator"
                className="monolith monolith-hover hud-corners group grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div className="emblem-3d rounded-2xl border border-teal-400/50 bg-[#0a2a30] p-2.5 shadow-[0_14px_30px_-6px_rgba(45,212,191,0.5)]">
                      <TecnoLogo className="h-12 w-12" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded bg-emerald-400/20 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                        {t.common.live}
                      </span>
                      <p className="mt-1 font-mono text-xs font-bold tracking-wider text-teal-700 uppercase dark:text-teal-300">
                        {p.tag}
                      </p>
                    </div>
                  </div>
                  <h3 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                    {p.name}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 dark:text-teal-50/80">
                    {p.desc}
                  </p>
                  <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-500/15 px-5 py-3 text-sm font-bold text-teal-800 transition group-hover:bg-teal-500 group-hover:text-white dark:bg-teal-400/15 dark:text-teal-200 dark:group-hover:bg-teal-400 dark:group-hover:text-slate-950">
                    {t.common.learnMore} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </div>

                {/* Volumetric stacked layer preview cards */}
                <div className="relative flex flex-col gap-3">
                  {[
                    { tag: "10Y HORIZON", title: sc.nodeOil, sub: sc.nodeOilSub, tone: "teal" as const, icon: "trend" as EmblemKind },
                    { tag: "GLOBAL KWH", title: sc.nodePower, sub: sc.nodePowerSub, tone: "emerald" as const, icon: "bolt" as EmblemKind },
                    { tag: "GLOBAL M³", title: sc.nodeWater, sub: sc.nodeWaterSub, tone: "sky" as const, icon: "globe" as EmblemKind },
                  ].map((row, idx) => (
                    <div
                      key={row.title}
                      className="flex items-center justify-between rounded-2xl border border-teal-900/12 bg-white/75 p-4 shadow-md backdrop-blur-md transition duration-300 group-hover:translate-x-1 dark:border-teal-300/20 dark:bg-[#05121d]/80"
                      style={{ marginLeft: `${idx * 1.1}rem` }}
                    >
                      <div className="flex items-center gap-3">
                        <Emblem3D kind={row.icon} tone={row.tone} size="sm" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{row.title}</p>
                          <p className="text-xs text-slate-500 dark:text-teal-100/65">{row.sub}</p>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] font-bold tracking-widest text-teal-600 dark:text-teal-300">
                        {row.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </Link>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      {/* ─── CH.04: 4-GATE NEURAL AI CORE PIPELINE ────────────────────────────── */}
      <Section id="ai-core">
        <SectionHeader
          eyebrow={`CH.04 // ${h.ai.eyebrow}`}
          title={h.ai.title}
          subtitle={h.ai.subtitle}
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-gsap="stagger">
          {h.ai.features.map((f, i) => (
            <Tilt3DCard key={f.title} intensity={7} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover group flex h-full flex-col justify-between p-7">
                <div>
                  <Emblem3D kind={aiEmblems[i]} tone={i % 2 === 0 ? "teal" : "sky"} size="md" />
                  <h3 className="mt-6 text-xl font-black text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{f.desc}</p>
                </div>
                <span className="mt-6 font-mono text-[10px] font-bold tracking-[0.2em] text-teal-600/80 uppercase dark:text-teal-300/75">
                  NODE // 0{i + 1}
                </span>
              </div>
            </Tilt3DCard>
          ))}
        </div>

        {/* 4-Gate Neural Tunnel Flow Deck */}
        <div data-gsap="scale-in" className="monolith hud-corners mt-10 overflow-hidden bg-gradient-to-br from-[#061822]/90 via-[#08222d]/88 to-[#05141e]/92 p-8 text-white sm:p-12">
          <p className="text-center font-mono text-[11px] font-bold tracking-[0.28em] text-teal-300 uppercase">
            {h.ai.flowTitle}
          </p>
          <ol className="relative mt-10 grid gap-6 md:grid-cols-4">
            {h.ai.steps.map((s, i) => (
              <li
                key={s.title}
                className="relative flex flex-col items-center rounded-2xl border border-teal-300/25 bg-white/[0.04] p-6 text-center backdrop-blur-md transition hover:-translate-y-1 hover:border-teal-300/60"
              >
                <NumberBadge n={i + 1} />
                <p className="mt-4 text-lg font-black">{s.title}</p>
                <p className="mt-1.5 text-sm text-teal-100/75">{s.desc}</p>
                {i < h.ai.steps.length - 1 && (
                  <ArrowRight className="absolute top-1/2 -right-5 hidden h-5 w-5 -translate-y-1/2 text-teal-300 md:block" />
                )}
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col items-center gap-3 border-t border-teal-300/20 pt-7">
            <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-teal-300/80 uppercase">
              {h.ai.poweredBy}
            </p>
            <ul className="flex flex-wrap justify-center gap-2" data-testid="powered-by">
              {[
                "Kilo Gateway",
                "TinyFish",
                "Playwright MCP",
                "DuckDuckGo HTTP Search",
                "Next.js route handlers",
                "Three.js + GSAP",
              ].map((tech) => (
                <li
                  key={tech}
                  className="rounded-lg border border-teal-300/25 bg-teal-400/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-teal-100"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* ─── CH.05: SPATIAL PORTAL CONTACT CTA ────────────────────────────────── */}
      <Section id="contact" className="pt-4">
        <div
          data-gsap="scale-in"
          className="monolith hud-corners relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-600 px-6 py-20 text-center text-white shadow-[0_30px_80px_-20px_rgba(20,184,166,0.55)] sm:px-14"
        >
          <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-teal-100 uppercase">
            CH.05 // TRANSMISSION
          </p>
          <h2 className="relative mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            {h.cta.title}
          </h2>
          <p className="relative mx-auto mt-5 max-w-2xl text-base text-teal-50/90 sm:text-lg">
            {h.cta.subtitle}
          </p>
          <p className="relative mt-9 font-mono text-[11px] font-bold tracking-[0.2em] text-teal-100/80 uppercase">
            {h.cta.contact}
          </p>
          <div className="relative mt-3 flex justify-center">
            <EmailCopyChip />
          </div>
          <p className="relative mt-3 text-xs text-teal-100/75">{h.cta.hint}</p>
        </div>
      </Section>
    </>
  );
}
