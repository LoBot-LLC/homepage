"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { Section, SectionHeader } from "../ui";
import { Reveal } from "../motion/Reveal";
import { FlowPipeline } from "../motion/FlowPipeline";
import { TiltCard } from "../three/TiltCard";
import { HeroScene } from "../three/HeroScene";
import { HorizonScene } from "../three/HorizonScene";
import { ForecastMiniScene } from "../three/ForecastMiniScene";

const problemIcons = ["📉", "🔒", "🗂️", "🐢"];
const solutionIcons = ["🔭", "🧠", "🎯", "🌍"];
const aiIcons = ["🔎", "🧩", "💡", "📈"];

const WAVE_BARS = [16, 28, 20, 38, 24, 44, 30, 50, 22, 40, 34, 48, 26, 36, 18, 42, 32, 46, 24, 34, 20, 28];

const TECH_MARKS = [
  {
    name: "Kilo Gateway",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12h8M12 8v8" />
      </svg>
    ),
  },
  {
    name: "TinyFish",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <path d="M3 12c3.5-5 8.5-5 13 0-4.5 5-9.5 5-13 0Zm13 0 5-3.5v7L16 12Z" />
      </svg>
    ),
  },
  {
    name: "Playwright MCP",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <rect x="3" y="4" width="18" height="14" rx="3" />
        <path d="m9 10 2 2-2 2m4 0h3" />
      </svg>
    ),
  },
  {
    name: "DuckDuckGo",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
  {
    name: "Next.js",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M9 16V8l7 9" />
      </svg>
    ),
  },
];

const POWERED_BY = [
  "Kilo Gateway",
  "TinyFish",
  "Playwright MCP",
  "DuckDuckGo HTTP Search",
  "Next.js route handlers",
];

export function HomeContent() {
  const { t } = useApp();
  const h = t.home;
  const sc = h.showcase;

  return (
    <>
      {/* HERO — immersive 3D scene behind readable HTML content */}
      <div
        id="hero"
        className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <HeroScene className="opacity-95" />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/85 via-white/45 to-transparent dark:from-[#05070d]/85 dark:via-[#05070d]/40 dark:to-transparent"
          aria-hidden="true"
        />
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[62rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/20 via-sky-300/15 to-teal-300/20 blur-3xl dark:from-brand-600/20 dark:via-indigo-500/10 dark:to-teal-500/15" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1.15fr] lg:gap-10 lg:px-8 lg:pt-16 lg:pb-20">
          {/* LEFT COLUMN */}
          <Reveal className="relative z-10">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
              {h.hero.badge}
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-white">
              {h.hero.title1} <span className="text-gradient">{h.hero.title2}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
              {h.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/products/tecnoindicator" className="btn-primary px-6 py-3.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                {h.hero.primary}
              </Link>
              <a href="#contact" className="btn-secondary px-6 py-3.5">
                {h.hero.secondary}
              </a>
            </div>
            <dl className="mt-8 grid max-w-xl grid-cols-1 gap-3 border-t border-slate-200/70 pt-6 sm:grid-cols-3 sm:gap-5 dark:border-white/10">
              {[
                ["10Y", h.hero.stat1],
                ["8×", h.hero.stat2],
                ["MIT", h.hero.stat3],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
                  <div>
                    <dt className="text-base font-extrabold text-slate-900 dark:text-white">{k}</dt>
                    <dd className="text-xs leading-snug text-slate-500 dark:text-slate-400">{v}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* RIGHT COLUMN — CENTERPIECE INTERFACE SHOWCASE */}
          <div className="relative z-10 mx-auto w-full max-w-[540px] py-4 sm:py-6">
            {/* Subtle curved connector + glowing node */}
            <svg
              viewBox="0 0 540 420"
              fill="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
              aria-hidden="true"
            >
              <path
                d="M95 140 C 115 215, 165 255, 225 255"
                stroke="#14b8a6"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M445 140 C 425 215, 375 255, 315 255"
                stroke="#2dd4bf"
                strokeOpacity="0.3"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            </svg>

            {/* Top-left floating node: Brent Oil */}
            <div className="absolute top-12 left-0 z-10 hidden w-32 rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-lg backdrop-blur-md sm:block dark:border-white/15 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-sm dark:bg-brand-500/15">🛢️</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{sc.nodeOil}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.nodeOilSub}</p>
                </div>
              </div>
              <svg viewBox="0 0 90 22" className="mt-2 w-full" aria-hidden="true">
                <path d="M2 18 L20 14 L38 16 L58 8 L74 11 L88 4" fill="none" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Bottom-left floating node: Electricity */}
            <div className="absolute bottom-14 left-2 z-10 hidden w-32 rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-lg backdrop-blur-md sm:block dark:border-white/15 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-sm dark:bg-emerald-500/15">⚡</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{sc.nodePower}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.nodePowerSub}</p>
                </div>
              </div>
              <svg viewBox="0 0 90 22" className="mt-2 w-full" aria-hidden="true">
                <path d="M2 16 L24 12 L44 15 L64 7 L88 5" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Top-right floating node: Water */}
            <div className="absolute top-24 right-0 z-10 hidden w-32 rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-lg backdrop-blur-md sm:block dark:border-white/15 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sm dark:bg-sky-500/15">💧</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{sc.nodeWater}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.nodeWaterSub}</p>
                </div>
              </div>
              <svg viewBox="0 0 90 22" className="mt-2 w-full" aria-hidden="true">
                <path d="M2 14 L26 13 L48 10 L68 9 L88 6" fill="none" stroke="#5e97ec" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Bottom-right floating node: AI Core */}
            <div className="absolute right-2 bottom-14 z-10 hidden w-32 rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-lg backdrop-blur-md sm:block dark:border-white/15 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-sm dark:bg-brand-500/15">🧠</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{sc.nodeAi}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.nodeAiSub}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1">
                <span className="h-1.5 flex-1 rounded-full bg-brand-500" />
                <span className="h-1.5 w-5 rounded-full bg-emerald-400" />
                <span className="h-1.5 w-3 rounded-full bg-brand-200 dark:bg-white/20" />
              </div>
            </div>

            {/* Sparkle connector dot */}
            <div className="pointer-events-none absolute top-[210px] left-[92px] z-20 hidden h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-emerald-400 text-xs text-white shadow-md sm:flex" aria-hidden="true">
              ✦
            </div>

            {/* Central Showcase Device Card */}
            <div className="relative mx-auto w-full max-w-[295px]">
              {/* Top-Right Overlapping MIT Open Source Pill */}
              <div className="absolute -top-4 right-2 z-30 flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-2 shadow-lg sm:-right-10 dark:border-white/15 dark:bg-slate-900">
                <TecnoLogo className="h-7 w-7 shrink-0" />
                <div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-brand-600 dark:text-brand-300">
                    <span>★★★★★</span>
                    <span className="text-slate-900 dark:text-white">{sc.badgeTitle}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.badgeSub}</p>
                </div>
              </div>

              <TiltCard className="rounded-[1.85rem]" intensity={6}>
                <div className="rounded-[1.85rem] border border-slate-200/90 bg-white/95 shadow-[0_24px_64px_rgba(15,23,42,0.12)] dark:border-white/15 dark:bg-slate-900/90">
                  {/* Dark Header Waveform Panel */}
                  <div className="rounded-t-[1.85rem] bg-gradient-to-br from-slate-900 via-[#0a2a30] to-[#0f2a33] px-5 pt-5 pb-4 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                        <p className="text-xs font-semibold tracking-tight text-white">{sc.cardTitle}</p>
                      </div>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-[10px] text-slate-300">
                        •••
                      </span>
                    </div>

                    {/* Waveform bars + Dual scenario SVG overlay */}
                    <div className="relative mt-4 flex h-16 items-end justify-between gap-1 px-1">
                      {WAVE_BARS.map((height, idx) => (
                        <span
                          key={idx}
                          className="w-1 rounded-full bg-white/25"
                          style={{ height: `${height}%`, opacity: idx === 11 ? 1 : 0.45 }}
                        />
                      ))}
                      <svg viewBox="0 0 240 60" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                        <path
                          d="M0 46 L35 38 L70 43 L110 26 L145 30 L185 16 L240 10"
                          fill="none"
                          stroke="#2dd4bf"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M0 52 L35 48 L70 51 L110 40 L145 45 L185 34 L240 28"
                          fill="none"
                          stroke="#5e97ec"
                          strokeWidth="1.8"
                          strokeDasharray="4 4"
                        />
                      </svg>
                    </div>

                    <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-[9px] font-medium text-slate-400">
                      <span>1Y</span>
                      <span>3Y</span>
                      <span className="font-bold text-teal-300">5Y</span>
                      <span>8Y</span>
                      <span>10Y</span>
                    </div>
                  </div>

                  {/* Status Bar */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 text-[11px] dark:border-white/10">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {sc.horizon}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-300">
                      ✦ {sc.analysing}
                    </span>
                  </div>

                  {/* Overlapping Elevated AI Insight Card */}
                  <div className="relative z-20 -mx-3 my-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_14px_34px_rgba(15,23,42,0.1)] sm:-mx-5 dark:border-white/15 dark:bg-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 p-1 dark:bg-slate-950">
                        <LoBotMark className="h-full w-full text-white" />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-slate-900">
                          LoBot AI
                        </span>
                        <span className="rounded-md bg-gradient-to-r from-brand-500 to-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          {sc.insightTag}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed font-medium text-slate-700 dark:text-slate-200">
                      {sc.insightText}
                    </p>
                  </div>

                  {/* Feed Rows + Circular Action Trigger */}
                  <div className="space-y-2.5 px-4 pt-1 pb-5">
                    <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
                      <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{sc.row1Title}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.row1Desc}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
                      <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{sc.row2Title}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.row2Desc}</p>
                    </div>
                    <div className="flex justify-center pt-1">
                      <Link
                        href="/products/tecnoindicator"
                        aria-label={h.hero.primary}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition hover:scale-105 hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>

        {/* BOTTOM ANNOUNCEMENT BAR + 5-LOGO TECH STRIP */}
        <div className="relative border-t border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-[#05070d]/70">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-2 text-center text-xs sm:text-sm">
              <span className="font-bold text-slate-900 dark:text-white">{sc.bannerLead}</span>
              <span className="text-slate-600 dark:text-slate-400">{sc.bannerText}</span>
              <Link
                href="/products/tecnoindicator"
                className="inline-flex items-center gap-1.5 font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-brand-300 bg-brand-50 dark:border-brand-500/40 dark:bg-brand-500/15">
                  <ArrowRight className="h-3 w-3" />
                </span>
                {h.hero.primary}
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 items-center justify-items-center gap-6 border-t border-slate-100 pt-6 sm:grid-cols-3 lg:grid-cols-5 dark:border-white/5">
              {TECH_MARKS.map((mark) => (
                <div
                  key={mark.name}
                  className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-slate-700 opacity-85 transition hover:opacity-100 dark:text-slate-300"
                >
                  {mark.icon}
                  <span>{mark.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PROBLEM */}
      <Section id="problem" className="bg-slate-50/45 dark:bg-white/[0.015]">
        <SectionHeader
          eyebrow={h.problem.eyebrow}
          title={h.problem.title}
          subtitle={h.problem.subtitle}
        />
        <Reveal
          className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          selector="[data-reveal]"
          stagger={0.09}
        >
          {h.problem.items.map((it, i) => (
            <div key={it.title} data-reveal className="h-full">
              <TiltCard className="h-full rounded-3xl" intensity={7}>
                <div className="card card-hover relative flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-2xl dark:bg-rose-500/10">
                        {problemIcons[i]}
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-300 dark:text-white/20">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                      {it.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {it.desc}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* SOLUTION */}
      <Section id="solution">
        <SectionHeader
          eyebrow={h.solution.eyebrow}
          title={h.solution.title}
          subtitle={h.solution.subtitle}
        />
        <Reveal className="mt-14 grid gap-6 md:grid-cols-2" selector="[data-reveal]" stagger={0.1}>
          {h.solution.items.map((it, i) => (
            <div key={it.title} data-reveal className="h-full">
              <TiltCard className="h-full rounded-3xl" intensity={6}>
                <div className="card card-hover flex h-full gap-5 p-7">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                    {solutionIcons[i]}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {it.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {it.desc}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </Reveal>
      </Section>

      {/* ECOSYSTEM */}
      <Section id="ecosystem" className="bg-slate-50/45 dark:bg-white/[0.015]">
        <SectionHeader
          eyebrow={h.ecosystem.eyebrow}
          title={h.ecosystem.title}
          subtitle={h.ecosystem.subtitle}
        />
        <div className="mx-auto mt-14 max-w-5xl space-y-6">
          {h.ecosystem.products.map((p) => (
            <Reveal key={p.name}>
              <TiltCard className="rounded-[1.85rem]" intensity={4} glare={false}>
                <Link
                  href="/products/tecnoindicator"
                  data-testid="ecosystem-tecnoindicator"
                  className="card card-hover group grid gap-8 overflow-hidden ring-1 ring-teal-400/35 sm:p-9 lg:grid-cols-[1.35fr_1fr] lg:items-center"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3.5">
                      <TecnoLogo className="h-14 w-14 shrink-0 drop-shadow-[0_0_18px_rgba(45,212,191,0.35)]" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                            {p.name}
                          </h3>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                            {t.common.live}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold tracking-wide text-brand-600 uppercase dark:text-brand-300">
                          {p.tag}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                      {p.desc}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition group-hover:translate-x-0.5 dark:text-brand-300">
                      {t.common.learnMore} <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 to-[#0a2a30] p-5 text-white shadow-inner dark:border-white/10">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span className="font-semibold text-teal-300">{sc.horizon}</span>
                      <span>1–10Y</span>
                    </div>
                    <div className="relative mt-2 h-44 w-full" aria-hidden="true">
                      <ForecastMiniScene />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[sc.nodeOil, sc.nodePower, sc.nodeWater].map((item) => (
                        <span key={item} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* AI CORE — immersive scroll-scrubbed 3D backdrop */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="sticky top-0 h-screen w-full">
            <HorizonScene className="opacity-80 dark:opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/45 to-white/80 dark:from-[#05070d]/70 dark:via-[#05070d]/50 dark:to-[#05070d]/80" />
          </div>
        </div>

        <Section id="ai-core" className="relative">
          <SectionHeader
            eyebrow={h.ai.eyebrow}
            title={h.ai.title}
            subtitle={h.ai.subtitle}
          />
          <Reveal className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" selector="[data-reveal]" stagger={0.09}>
            {h.ai.features.map((f, i) => (
              <div key={f.title} data-reveal className="h-full">
                <TiltCard className="h-full rounded-3xl" intensity={7}>
                  <div className="card card-hover h-full">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-2xl dark:bg-teal-400/10">
                      {aiIcons[i]}
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {f.desc}
                    </p>
                  </div>
                </TiltCard>
              </div>
            ))}
          </Reveal>

          <Reveal className="mt-12">
            <FlowPipeline
              title={h.ai.flowTitle}
              steps={h.ai.steps}
              poweredByLabel={h.ai.poweredBy}
              poweredBy={POWERED_BY}
            />
          </Reveal>
        </Section>
      </div>

      {/* CTA */}
      <Section id="contact" className="pt-0">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-cyan-700 px-6 py-16 text-center shadow-2xl sm:px-12"
            style={{ perspective: "900px" }}
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <span className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <span className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-300/15 blur-2xl" />
              <span
                className="absolute top-1/2 left-1/2 h-[30rem] w-[30rem] rounded-full border border-white/10"
                style={{ transform: "translate(-50%, -50%) rotateX(70deg) rotateZ(12deg)" }}
              />
              <span
                className="absolute top-1/2 left-1/2 h-[22rem] w-[22rem] rounded-full border border-teal-200/15"
                style={{ transform: "translate(-50%, -50%) rotateX(62deg) rotateZ(-18deg)" }}
              />
            </div>
            <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {h.cta.title}
            </h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-lg text-brand-50">
              {h.cta.subtitle}
            </p>
            <p className="relative mt-8 text-xs font-bold tracking-widest text-white/80 uppercase">
              {h.cta.contact}
            </p>
            <div className="relative mt-3 flex justify-center">
              <EmailCopyChip />
            </div>
            <p className="relative mt-3 text-xs text-white/75">{h.cta.hint}</p>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
