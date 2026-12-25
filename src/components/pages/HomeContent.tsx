"use client";

/**
 * `<HomeContent>` — spatial 3D homepage showcase.
 *
 * Chapters (left chapter markers 01–05):
 *  01 `#problem`   pinned 3D fault-line sequence (sticky ProblemScene + scrubbed shard arc)
 *  02 `#solution`  3D stepped signal staircase (asymmetric bento slabs)
 *  03 `#ecosystem` full-bleed 3D portal showcase (ForecastMiniScene + `ecosystem-tecnoindicator`)
 *  04 `#ai-core`   sticky HorizonScene world + feature modules + 3D beam FlowPipeline (`powered-by`)
 *  05 `#contact`   3D portal CTA with EmailCopyChip
 *
 * Hero: full-viewport 3D world (HeroScene), masked display-type reveal, holographic Tecno forecast
 * deck, floating commodity nodes, stats, tech marquee and banner strip.
 *
 * All i18n copy, links, section ids and test ids are preserved. Reduced motion disables all
 * GSAP reveals/scrub (content remains in normal flow, pins collapse via CSS).
 */

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { SpatialSection } from "../ui";
import { Reveal } from "../motion/Reveal";
import { FlowPipeline } from "../motion/FlowPipeline";
import { HoloPanel } from "../spatial/HoloPanel";
import { Icon3D, type Icon3DName, type Icon3DTone } from "../spatial/Icon3D";
import { HeroScene } from "../three/HeroScene";
import { ProblemScene } from "../three/ProblemScene";
import { HorizonScene } from "../three/HorizonScene";
import { ForecastMiniScene } from "../three/ForecastMiniScene";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

const problemIcons: Icon3DName[] = ["chart-down", "lock", "database", "turtle"];
const solutionIcons: Icon3DName[] = ["telescope", "brain", "target", "globe"];
const aiIcons: Icon3DName[] = ["search", "puzzle", "bulb", "trend"];
const solutionStair = ["lg:ml-0", "lg:ml-8", "lg:ml-16", "lg:ml-20"];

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

function ringStyle(size: string, left: string, top: string): CSSProperties {
  return { "--ring-size": size, left, top } as CSSProperties;
}

export function HomeContent() {
  const { t } = useApp();
  const h = t.home;
  const sc = h.showcase;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const g = registerGsap();
    const mm = g.matchMedia();

    const ctx = g.context(() => {
      // Hero masked-line display reveal (runtime only — content is visible without JS).
      g.from("[data-hero-line-inner]", {
        yPercent: 118,
        rotateX: -34,
        opacity: 0,
        duration: 1,
        stagger: 0.09,
        ease: "power4.out",
        transformPerspective: 900,
        clearProps: "transform,opacity",
      });
      g.from("[data-hero-fade]", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        delay: 0.28,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, root);

    // Desktop-only pinned scrub chapter: the problem shard cluster rotates through a 3D arc.
    mm.add("(min-width: 1024px)", () => {
      const scene = root.querySelector<HTMLElement>("[data-problem-scene]");
      const cluster = root.querySelector<HTMLElement>("[data-problem-cluster]");
      const shards = Array.from(root.querySelectorAll<HTMLElement>("[data-problem-shard]"));
      if (!scene || !cluster) return;

      const tween = g.fromTo(
        cluster,
        { rotateY: -16, rotateX: 7, z: -30 },
        {
          rotateY: 16,
          rotateX: -3,
          z: 0,
          ease: "none",
          transformPerspective: 1400,
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );

      const shardTweens = shards.map((el, i) =>
        g.fromTo(
          el,
          { y: 70 + i * 16, rotateZ: i % 2 === 0 ? -2.5 : 2.5 },
          {
            y: -26 - (3 - i) * 14,
            rotateZ: i % 2 === 0 ? 1.2 : -1.2,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          },
        ),
      );

      return () => {
        tween.kill();
        shardTweens.forEach((tw) => tw.kill());
      };
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const renderShowcaseNode = (
    label: string,
    sub: string,
    icon: Icon3DName,
    tone: Icon3DTone,
    extra?: "bars" | "spark",
  ) => (
    <div className="flex items-center gap-2.5">
      <Icon3D name={icon} tone={tone} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{label}</p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">{sub}</p>
      </div>
      {extra === "bars" && (
        <div className="ml-auto flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-4 rounded-full bg-brand-500" />
          <span className="h-1.5 w-3 rounded-full bg-emerald-400" />
          <span className="h-1.5 w-2 rounded-full bg-brand-200 dark:bg-white/20" />
        </div>
      )}
      {extra === "spark" && (
        <span className="ml-auto text-brand-500 dark:text-brand-300" aria-hidden="true">
          ✦
        </span>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className="relative">
      {/* ============================================================
          HERO — full-viewport 3D world + masked display type + holo deck
          ============================================================ */}
      <section id="hero" className="hero-viewport relative isolate flex flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <HeroScene />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/92 via-white/55 to-transparent dark:from-[#05070d]/88 dark:via-[#05070d]/45 dark:to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-white/15 dark:from-[#05070d]/80 dark:via-transparent dark:to-[#05070d]/15"
          aria-hidden="true"
        />

        {/* vertical chapter/meta rail */}
        <div
          className="pointer-events-none absolute top-1/2 left-3 z-10 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex"
          aria-hidden="true"
        >
          <span className="font-mono text-[0.6rem] font-bold tracking-[0.35em] text-brand-700/70 uppercase dark:text-brand-300/70" style={{ writingMode: "vertical-rl" }}>
            LoBot LLC · MIT
          </span>
          <span className="h-16 w-px bg-gradient-to-b from-transparent via-brand-500/60 to-transparent" />
        </div>

        <div className="spatial-container relative z-10 flex flex-1 flex-col justify-center py-14 lg:py-16">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            {/* LEFT — display typography */}
            <div className="relative z-10 lg:col-span-7">
              <span data-hero-fade className="kicker">
                {h.hero.badge}
              </span>
              <h1 className="display-xl mt-6 text-slate-950 dark:text-white">
                <span className="hero-line-mask">
                  <span data-hero-line-inner className="hero-line-inner">
                    {h.hero.title1}
                  </span>
                </span>
                <span className="hero-line-mask">
                  <span data-hero-line-inner className="hero-line-inner text-gradient">
                    {h.hero.title2}
                  </span>
                </span>
              </h1>
              <p
                data-hero-fade
                className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300/90"
              >
                {h.hero.subtitle}
              </p>
              <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-3.5">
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
              <dl
                data-hero-fade
                className="mt-9 grid max-w-xl grid-cols-3 gap-3 border-t border-slate-300/50 pt-6 sm:gap-5 dark:border-white/10"
              >
                {[
                  ["10Y", h.hero.stat1],
                  ["8×", h.hero.stat2],
                  ["MIT", h.hero.stat3],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-1">
                    <dt className="bg-gradient-to-br from-brand-700 to-sky-500 bg-clip-text font-mono text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl dark:from-brand-200 dark:to-sky-300">
                      {k}
                    </dt>
                    <dd className="text-xs leading-snug text-slate-600 dark:text-slate-400">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* RIGHT — holographic Tecno forecast deck */}
            <div data-hero-fade className="relative z-10 lg:col-span-5">
              <div className="relative mx-auto w-full max-w-[430px] pt-5 lg:ml-auto lg:mr-0 lg:max-w-[460px]">
                {/* Floating commodity nodes (desktop) */}
                <div className="pointer-events-none absolute -top-2 -left-12 z-20 hidden w-40 lg:block">
                  <HoloPanel variant="glass" className="h-full" innerClassName="p-3">
                    {renderShowcaseNode(sc.nodeOil, sc.nodeOilSub, "database", "amber", "spark")}
                  </HoloPanel>
                </div>
                <div className="pointer-events-none absolute bottom-24 -left-10 z-20 hidden w-40 lg:block">
                  <HoloPanel variant="glass" className="h-full" innerClassName="p-3">
                    {renderShowcaseNode(sc.nodePower, sc.nodePowerSub, "bolt", "emerald", "spark")}
                  </HoloPanel>
                </div>
                <div className="pointer-events-none absolute top-24 -right-8 z-20 hidden w-40 lg:block">
                  <HoloPanel variant="glass" className="h-full" innerClassName="p-3">
                    {renderShowcaseNode(sc.nodeWater, sc.nodeWaterSub, "cloud", "sky", "spark")}
                  </HoloPanel>
                </div>
                <div className="pointer-events-none absolute -right-6 bottom-10 z-20 hidden w-44 lg:block">
                  <HoloPanel variant="glass" className="h-full" innerClassName="p-3">
                    {renderShowcaseNode(sc.nodeAi, sc.nodeAiSub, "brain", "teal", "bars")}
                  </HoloPanel>
                </div>

                {/* MIT open-source badge */}
                <div className="absolute top-0 right-4 z-30 flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.5)] backdrop-blur-md dark:border-white/15 dark:bg-slate-900/95">
                  <TecnoLogo className="h-7 w-7 shrink-0" />
                  <div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-brand-600 dark:text-brand-300">
                      <span aria-hidden="true">★★★★★</span>
                      <span className="text-slate-900 dark:text-white">{sc.badgeTitle}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{sc.badgeSub}</p>
                  </div>
                </div>

                <HoloPanel variant="prism" intensity={5} className="overflow-hidden" innerClassName="h-full">
                  <div className="rounded-t-[1.7rem] bg-gradient-to-br from-slate-900 via-[#0a2a30] to-[#0f2a33] px-5 pt-5 pb-4 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                        <p className="text-xs font-semibold tracking-tight text-white">{sc.cardTitle}</p>
                      </div>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-[10px] text-slate-300" aria-hidden="true">
                        •••
                      </span>
                    </div>

                    <div className="relative mt-4 flex h-16 items-end justify-between gap-1 px-1">
                      {WAVE_BARS.map((height, idx) => (
                        <span
                          key={idx}
                          className="w-1 rounded-full bg-white/25"
                          style={{ height: `${height}%`, opacity: idx === 11 ? 1 : 0.45 }}
                        />
                      ))}
                      <svg viewBox="0 0 240 60" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                        <path d="M0 46 L35 38 L70 43 L110 26 L145 30 L185 16 L240 10" fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M0 52 L35 48 L70 51 L110 40 L145 45 L185 34 L240 28" fill="none" stroke="#5e97ec" strokeWidth="1.8" strokeDasharray="4 4" />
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

                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 text-[11px] dark:border-white/10">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {sc.horizon}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-300">
                      <span aria-hidden="true">✦</span> {sc.analysing}
                    </span>
                  </div>

                  <div className="relative z-20 -mx-2 my-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.5)] sm:-mx-3 dark:border-white/15 dark:bg-slate-800">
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
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-[background-color,transform] duration-200 ease-out hover:bg-brand-600 active:scale-[0.97] dark:bg-brand-500 dark:hover:bg-brand-400"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </HoloPanel>

                {/* Mobile commodity nodes (all copy stays visible) */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 lg:hidden">
                  {[
                    renderShowcaseNode(sc.nodeOil, sc.nodeOilSub, "database", "amber"),
                    renderShowcaseNode(sc.nodePower, sc.nodePowerSub, "bolt", "emerald"),
                    renderShowcaseNode(sc.nodeWater, sc.nodeWaterSub, "cloud", "sky"),
                    renderShowcaseNode(sc.nodeAi, sc.nodeAiSub, "brain", "teal", "bars"),
                  ].map((node, i) => (
                    <HoloPanel key={i} variant="glass" innerClassName="p-3">
                      {node}
                    </HoloPanel>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* scroll cue */}
        <div
          className="pointer-events-none absolute right-6 bottom-5 z-10 hidden flex-col items-center gap-2 lg:flex"
          aria-hidden="true"
        >
          <span className="font-mono text-[0.6rem] font-bold tracking-[0.3em] text-slate-500/80 dark:text-slate-400/70">
            01 / 05
          </span>
          <span className="h-12 w-px bg-gradient-to-b from-brand-500/70 to-transparent dark:from-brand-300/70" />
          <span className="block h-2 w-2 rotate-45 border-r border-b border-brand-500/70 dark:border-brand-300/70" />
        </div>
      </section>

      {/* ============================================================
          BANNER + TECH MARQUEE STRIP
          ============================================================ */}
      <div className="relative z-10 border-y border-slate-200/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-[#05070d]/55">
        <div className="spatial-container py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span className="font-bold text-slate-900 dark:text-white">{sc.bannerLead}</span>
              <span className="text-slate-600 dark:text-slate-400">{sc.bannerText}</span>
              <Link
                href="/products/tecnoindicator"
                className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition-colors duration-200 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-brand-300 bg-brand-50 dark:border-brand-500/40 dark:bg-brand-500/15">
                  <ArrowRight className="h-3 w-3" />
                </span>
                {h.hero.primary}
              </Link>
            </div>
            <div className="marquee min-w-0 flex-1 xl:border-l xl:border-slate-200/70 xl:pl-8 dark:xl:border-white/10">
              <div className="marquee-track items-center">
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    className="flex shrink-0 items-center gap-8 pr-8"
                    aria-hidden={copy === 1 ? true : undefined}
                  >
                    {TECH_MARKS.map((mark) => (
                      <div
                        key={mark.name}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-slate-700 opacity-85 dark:text-slate-300"
                      >
                        {mark.icon}
                        <span>{mark.name}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          01 PROBLEM — pinned 3D fault-line chapter (sticky + scrub)
          ============================================================ */}
      <section id="problem" className="relative scroll-mt-24">
        <div data-problem-scene className="pin-scene">
          <div className="pin-viewport">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <ProblemScene />
            </div>
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/88 via-white/45 to-transparent dark:from-[#05070d]/90 dark:via-[#05070d]/45 dark:to-transparent"
              aria-hidden="true"
            />

            <div className="spatial-container relative z-10 flex h-full w-full items-center py-16 lg:py-8">
              <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
                <div className="lg:col-span-5">
                  <Reveal y={26} rotateX={6}>
                    <span className="kicker kicker--rose">{h.problem.eyebrow}</span>
                    <div className="mt-3">
                      <span className="chapter-num chapter-num--solid">01</span>
                    </div>
                    <h2 className="display-lg mt-3 text-slate-950 dark:text-white">{h.problem.title}</h2>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300/85">
                      {h.problem.subtitle}
                    </p>
                    <div className="mt-6 hidden items-center gap-3 lg:flex" aria-hidden="true">
                      <span className="beam-line w-28" />
                      <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-rose-500/80 dark:text-rose-300/70">
                        01 / 05
                      </span>
                    </div>
                  </Reveal>
                </div>

                <div
                  data-problem-cluster
                  className="lg:col-span-7 lg:[transform-style:preserve-3d]"
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:gap-4">
                    {h.problem.items.map((it, i) => (
                      <div
                        key={it.title}
                        data-problem-shard
                        className={`h-full ${i % 2 === 1 ? "lg:mt-10" : ""}`}
                      >
                        <HoloPanel
                          variant={i % 2 === 0 ? "glass" : "solid"}
                          intensity={5}
                          className="h-full"
                          innerClassName="p-5 sm:p-5 lg:p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <Icon3D name={problemIcons[i]} tone="rose" size="md" />
                            <span className="font-mono text-2xl font-black text-rose-300/80 dark:text-rose-400/45" aria-hidden="true">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <h3 className="mt-4 text-base font-bold text-slate-950 sm:text-lg dark:text-white">
                            {it.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 lg:text-[0.82rem] lg:leading-relaxed dark:text-slate-300/85">
                            {it.desc}
                          </p>
                        </HoloPanel>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          02 SOLUTION — 3D stepped signal staircase
          ============================================================ */}
      <SpatialSection id="solution" className="relative overflow-hidden">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="chapter-rail">
              <span className="chapter-num chapter-num--solid">02</span>
              <span className="kicker mt-5">{h.solution.eyebrow}</span>
              <h2 className="display-lg mt-4 text-slate-950 dark:text-white">{h.solution.title}</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300/85">
                {h.solution.subtitle}
              </p>
              <div className="mt-8 hidden items-center gap-3 lg:flex" aria-hidden="true">
                <span className="beam-line w-24" />
                <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-600/80 dark:text-brand-300/70">
                  02 / 05
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Reveal
              selector="[data-reveal]"
              stagger={0.1}
              y={42}
              rotateX={10}
              rotateY={-4}
              z={-30}
              className="flex flex-col gap-5"
            >
              {h.solution.items.map((it, i) => (
                <div key={it.title} data-reveal className={solutionStair[i] ?? "lg:ml-0"}>
                  <HoloPanel
                    variant={i % 2 === 0 ? "prism" : "solid"}
                    intensity={5}
                    className="h-full"
                    innerClassName="p-6 sm:p-7"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      <div className="flex items-center gap-4 sm:w-20 sm:shrink-0 sm:flex-col sm:items-start">
                        <Icon3D
                          name={solutionIcons[i]}
                          tone={i % 2 === 0 ? "teal" : "emerald"}
                          size="lg"
                          glow
                        />
                        <span
                          className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-600/70 dark:text-brand-300/60"
                          aria-hidden="true"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="display-md text-slate-950 dark:text-white">{it.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                          {it.desc}
                        </p>
                      </div>
                    </div>
                  </HoloPanel>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </SpatialSection>

      {/* ============================================================
          03 ECOSYSTEM — full-bleed 3D portal showcase
          ============================================================ */}
      <section id="ecosystem" className="stage-fullbleed relative scroll-mt-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0" style={{ perspective: "1000px" }}>
            <span className="orbital-ring" style={ringStyle("42rem", "84%", "34%")} />
            <span className="orbital-ring orbital-ring--sky" style={ringStyle("27rem", "84%", "34%")} />
            <span className="orbital-ring orbital-ring--soft" style={ringStyle("56rem", "84%", "34%")} />
          </div>
          <div className="grid-floor absolute inset-x-0 bottom-0 h-72 opacity-60" />
        </div>

        <div className="spatial-container relative py-20 sm:py-24 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="kicker kicker--light">{h.ecosystem.eyebrow}</span>
              <div className="mt-3">
                <span className="chapter-num chapter-num--solid">03</span>
              </div>
              <h2 className="display-lg mt-3 text-white">{h.ecosystem.title}</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-brand-100/85">
                {h.ecosystem.subtitle}
              </p>
              <div className="mt-8 flex items-center gap-3" aria-hidden="true">
                <span className="beam-line w-28" />
                <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-200/60">
                  03 / 05
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              {h.ecosystem.products.map((p) => (
                <Reveal key={p.name} y={36} rotateY={-6} scale={0.97} z={-30}>
                  <HoloPanel variant="prism" intensity={4} innerClassName="h-full">
                    <Link
                      href="/products/tecnoindicator"
                      data-testid="ecosystem-tecnoindicator"
                      className="group grid gap-6 p-5 sm:p-7 md:grid-cols-[1.05fr_1fr] md:items-center"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-3.5">
                          <TecnoLogo className="h-14 w-14 shrink-0 drop-shadow-[0_0_18px_rgba(45,212,191,0.4)]" />
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="display-md text-slate-950 dark:text-white">{p.name}</h3>
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                                {t.common.live}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:text-brand-300">
                              {p.tag}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                          {p.desc}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300">
                          {t.common.learnMore}
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {[sc.nodeOil, sc.nodePower, sc.nodeWater].map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-slate-200/90 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 3D portal frame with live forecast scene */}
                      <div className="stage-fullbleed relative overflow-hidden rounded-2xl border border-brand-400/25 p-4 shadow-[inset_0_1px_0_rgba(153,246,228,0.15),0_24px_48px_-24px_rgba(0,0,0,0.6)]">
                        <div className="flex items-center justify-between text-xs text-slate-300">
                          <span className="font-semibold text-teal-300">{sc.horizon}</span>
                          <span className="font-mono text-[0.65rem] tracking-[0.2em] text-teal-200/70">1–10Y</span>
                        </div>
                        <div className="relative mt-2 h-48 w-full sm:h-56" aria-hidden="true">
                          <ForecastMiniScene />
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-slate-400">
                          <span>{sc.analysing}</span>
                          <span className="font-mono tracking-[0.2em] text-teal-300/80">MIT</span>
                        </div>
                      </div>
                    </Link>
                  </HoloPanel>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          04 AI CORE — sticky 3D horizon world + helix features + beam pipeline
          ============================================================ */}
      <section id="ai-core" className="relative scroll-mt-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="sticky top-[var(--strip-h)] h-[calc(100svh-var(--strip-h))] w-full overflow-hidden">
            <HorizonScene className="opacity-95" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/78 via-white/40 to-white/80 dark:from-[#05070d]/72 dark:via-[#05070d]/42 dark:to-[#05070d]/82" />
          </div>
        </div>

        <div className="spatial-container relative py-20 sm:py-24 lg:py-28">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="kicker">{h.ai.eyebrow}</span>
              <div className="mt-3">
                <span className="chapter-num chapter-num--solid">04</span>
              </div>
              <h2 className="display-lg mt-3 text-slate-950 dark:text-white">{h.ai.title}</h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300/85">
                {h.ai.subtitle}
              </p>
            </div>
            <div className="hidden lg:col-span-5 lg:flex lg:items-center lg:justify-end lg:gap-3" aria-hidden="true">
              <span className="beam-line w-28" />
              <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-600/80 dark:text-brand-300/70">
                04 / 05
              </span>
            </div>
          </div>

          <Reveal
            selector="[data-reveal]"
            stagger={0.1}
            y={38}
            rotateX={12}
            rotateY={5}
            z={-40}
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16"
          >
            {h.ai.features.map((f, i) => (
              <div key={f.title} data-reveal className={`h-full ${i % 2 === 1 ? "sm:mt-8" : ""}`}>
                <HoloPanel
                  variant={i % 2 === 0 ? "prism" : "solid"}
                  intensity={5}
                  className="h-full"
                  innerClassName="p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Icon3D name={aiIcons[i]} tone={i % 2 === 0 ? "teal" : "sky"} size="md" glow />
                    <span
                      className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-600/60 dark:text-brand-300/50"
                      aria-hidden="true"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300/85">
                    {f.desc}
                  </p>
                </HoloPanel>
              </div>
            ))}
          </Reveal>

          <Reveal className="mt-12 lg:mt-16" y={30} rotateX={6}>
            <FlowPipeline
              title={h.ai.flowTitle}
              steps={h.ai.steps}
              poweredByLabel={h.ai.poweredBy}
              poweredBy={POWERED_BY}
            />
          </Reveal>
        </div>
      </section>

      {/* ============================================================
          05 CTA — 3D portal with orbital rings
          ============================================================ */}
      <section id="contact" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
        <div className="spatial-container">
          <Reveal y={32} rotateX={6}>
            <div className="stage-fullbleed relative overflow-hidden rounded-[2.25rem] px-6 py-14 sm:rounded-[2.75rem] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0" style={{ perspective: "1000px" }}>
                  <span className="orbital-ring" style={ringStyle("38rem", "82%", "50%")} />
                  <span className="orbital-ring orbital-ring--sky" style={ringStyle("25rem", "82%", "50%")} />
                  <span className="orbital-ring orbital-ring--soft" style={ringStyle("50rem", "82%", "50%")} />
                </div>
                <div className="grid-floor absolute inset-x-0 bottom-0 h-56 opacity-50" />
                <span className="beam-line absolute inset-x-0 top-0" />
              </div>

              <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <div className="flex items-end gap-4">
                    <span className="chapter-num chapter-num--sm chapter-num--solid">05</span>
                    <span className="kicker kicker--light mb-2">{h.cta.contact}</span>
                  </div>
                  <h2 className="display-lg mt-4 text-white">{h.cta.title}</h2>
                  <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-100/85 sm:text-lg">
                    {h.cta.subtitle}
                  </p>
                  <div className="mt-8">
                    <EmailCopyChip />
                  </div>
                  <p className="mt-3 text-xs text-brand-100/70">{h.cta.hint}</p>
                </div>
                <div className="hidden lg:col-span-4 lg:flex lg:justify-end" aria-hidden="true">
                  <span className="chapter-num chapter-num--solid text-extrude text-[9rem] opacity-30">05</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
