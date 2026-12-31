"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { Chapter, MaskedLine, Parallax, Reveal, ScrubFade, SplitText } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { Chip, MagneticButton, Marquee, NumberBadge, Section, SectionHead, Shell, Stat } from "../ui";
import { Glyph } from "../Glyphs";
import { LiveObject } from "../live/LiveObject";
import { ZoneInstruments, ZoneTag } from "../world/ZoneInstruments";

/* ------------------------------------------------------------------ *
 *  The home page is a mission log. The 3D world already travels a
 *  spline through six zones, so every chapter is framed as one stage
 *  of the flight:
 *    00 origin   — launch window (mission-log HUD hero)
 *    01 fracture — debris field (volatile signals as hazards)
 *    02 lattice  — constellation (capabilities as connected nodes)
 *    03 monolith — the flagship on its pad (ecosystem orbital map)
 *    04 neural   — the AI nebula (mission timeline)
 *    05 portal   — arrival / contact
 *  Every word stays i18n dictionary copy; the space dressing is
 *  aria-hidden decoration (mono numerals, orbital rings, HUD frames).
 * ------------------------------------------------------------------ */

const PROBLEM_GLYPHS = ["volatility", "lock", "columns", "clock"];
const SOLUTION_GLYPHS = ["trend", "eye", "target", "unlock"];
const AI_GLYPHS = ["search", "sliders", "spark", "trend"];

const TECH = ["Kilo Gateway", "TinyFish", "Playwright MCP", "DuckDuckGo HTTP", "Next.js", "PostgreSQL", "Three.js"];

const WAVE = [18, 30, 22, 44, 26, 52, 34, 58, 24, 46, 38, 62, 28, 40, 20, 48, 36, 54, 26, 42, 22, 32];

/** Tiny sparkline used inside the hazard + telemetry panels. */
function Sparkline({ seed = 0, className = "" }: { seed?: number; className?: string }) {
  const points = Array.from({ length: 12 }, (_, i) => {
    const y = 14 + Math.sin(i * 1.3 + seed) * 6 + Math.cos(i * 0.7 + seed * 2) * 4;
    return `${i * 9},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 28" className={`h-7 w-full ${className}`} aria-hidden="true" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Decorative constellation wire map behind the lattice cards. Pure SVG,
 * stretched over the grid; the cards carry their own glass surface, so the
 * wires only read in the gaps between them.
 */
function ConstellationWires() {
  return (
    <svg
      viewBox="0 0 100 62"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 hidden h-full w-full text-teal-400/20 md:block"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1.6 2" vectorEffect="non-scaling-stroke">
        <path d="M6 48 L28 12 L52 36 L74 8 L94 44" />
        <path d="M28 12 L74 8" />
        <path d="M52 36 L94 44" />
      </g>
      <g fill="currentColor">
        <circle cx="6" cy="48" r="0.9" />
        <circle cx="28" cy="12" r="1.1" />
        <circle cx="52" cy="36" r="0.9" />
        <circle cx="74" cy="8" r="1.1" />
        <circle cx="94" cy="44" r="0.9" />
      </g>
    </svg>
  );
}

/** Mission telemetry: the forecast terminal, framed as live ship readout. */
function ForecastTerminal() {
  const { t } = useApp();
  const sc = t.home.showcase;
  return (
    <div className="hud-frame relative overflow-hidden rounded-[1.6rem] border border-teal-400/20 bg-[#04110f]/90 p-5 text-white shadow-[0_30px_80px_-40px_rgba(13,148,136,0.8)] dark:bg-[#04110f]/80">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(45,212,191,0.18),transparent_70%)]" />
      <div className="scanline pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-teal-300/10 to-transparent" aria-hidden="true" />

      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="hud-dot" aria-hidden="true" />
          <p className="font-mono text-[10.5px] tracking-[0.16em] text-teal-100/90 uppercase">{sc.cardTitle}</p>
        </div>
        <span className="rounded-full border border-teal-400/30 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-teal-300 uppercase">
          {sc.horizon}
        </span>
      </div>

      <div className="relative mt-4 flex h-24 items-end justify-between gap-[3px]">
        {WAVE.map((height, index) => (
          <span
            key={index}
            className="bar-breathe w-full rounded-full bg-gradient-to-t from-teal-500/30 to-teal-300/80"
            style={{ height: `${height}%`, animationDelay: `${index * 0.09}s`, opacity: index === 11 ? 1 : 0.65 }}
          />
        ))}
        <svg viewBox="0 0 240 70" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M0 56 L34 46 L68 52 L104 32 L140 38 L178 20 L212 26 L240 12" fill="none" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M0 64 L34 60 L68 62 L104 48 L140 54 L178 40 L212 44 L240 32" fill="none" stroke="#22d3ee" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.7" />
        </svg>
      </div>

      <div className="relative mt-3 flex justify-between border-t border-white/10 pt-2 font-mono text-[9px] tracking-[0.1em] text-white/40">
        <span>1Y</span>
        <span>3Y</span>
        <span className="text-teal-300">5Y</span>
        <span>8Y</span>
        <span>10Y</span>
      </div>

      <div className="relative mt-4 rounded-2xl border border-teal-400/20 bg-teal-400/[0.07] p-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-400/15">
            <LoBotMark className="h-4 w-4 text-teal-300" />
          </span>
          <span className="rounded-md bg-teal-300 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] text-[#02100f] uppercase">
            {sc.insightTag}
          </span>
          <span className="ml-auto font-mono text-[9px] tracking-[0.12em] text-teal-300/80 uppercase">{sc.analysing}</span>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-teal-50/90">{sc.insightText}</p>
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-2 font-mono text-[9.5px] tracking-[0.08em] uppercase">
        {[sc.nodeOil, sc.nodePower, sc.nodeWater].map((label, i) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-2">
            <span className="block text-white/35">0{i + 1}</span>
            <span className="mt-1 block truncate text-white/80">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeContent() {
  const { t } = useApp();
  const h = t.home;
  const sc = h.showcase;
  const product = h.ecosystem.products[0];
  // Zone instruments: one floating tethered control per world zone, labelled
  // from existing chapter copy so the page and the 3D world stay two-way
  // interactive without any hardcoded strings.
  const zoneLabels = [
    { zone: "origin", label: t.common.live, hint: t.product.problem.mapHint },
    { zone: "fracture", label: h.problem.eyebrow, hint: t.product.problem.mapHint },
    { zone: "lattice", label: h.solution.eyebrow, hint: t.product.problem.mapHint },
    { zone: "monolith", label: h.ecosystem.eyebrow, hint: t.product.problem.mapHint },
    { zone: "neural", label: h.ai.eyebrow, hint: t.product.problem.mapHint },
    { zone: "portal", label: h.cta.contact, hint: t.product.problem.mapHint },
  ];

  return (
    <div className="relative">
      {/* Floating zone instruments: buttons projected from the 3D anchors.
          The layer is pointer-transparent and sits under the page content;
          only the small buttons take pointer events. */}
      <ZoneInstruments labels={zoneLabels} className="hidden sm:block" />
      {/* ---------------------------------------------------------------- *
       *  CHAPTER 00 — ORIGIN · launch window
       * ---------------------------------------------------------------- */}
      <Chapter index={0} id="origin" label="Origin" className="h-[175vh]" start="top top" end="bottom bottom">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          {/* Signal Horizon, unboxed: a full-bleed alpha stage sitting inside
              the sticky hero over the fixed world. On lg+ it occupies the
              right ~64vw and bleeds to the viewport edge; on narrow screens
              it sits behind the copy as a quiet full-bleed layer. */}
          <div className="hero-horizon absolute inset-0 z-[5] lg:left-auto lg:w-[64vw] xl:w-[66vw]">
            <LiveObject
              variant="horizon"
              hotspots={[
                { id: "hero-oil", piece: 2, label: sc.nodeOil, sub: sc.nodeOilSub, value: "T+10Y" },
                { id: "hero-power", piece: 3, label: sc.nodePower, sub: sc.nodePowerSub, value: "kWh" },
                { id: "hero-water", piece: 4, label: sc.nodeWater, sub: sc.nodeWaterSub, value: "m³" },
                { id: "hero-ai", piece: 5, label: sc.nodeAi, sub: sc.nodeAiSub, value: "8×" },
              ]}
              labels={{
                pulse: t.product.problem.mapDrag,
                reset: t.product.problem.mapReset,
                hint: t.product.problem.mapHint,
              }}
            />
          </div>

          {/* Hero dressing stacking contract: the content wrapper is
              pointer-transparent so drags and hotspot taps reach the live
              stage beneath it; only the CTA row opts back into pointer events. */}
          <Shell className="pointer-events-none relative z-10 flex h-full w-full flex-col">
            <ScrubFade trigger="#origin" className="flex min-h-0 flex-1 flex-col justify-center">
              <FloatPanel
                max={5}
                lift={14}
                tether
                wrapperClassName="pointer-events-auto w-full max-w-2xl lg:max-w-[40rem]"
                className="rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_54%,transparent)] p-6 shadow-[0_30px_90px_-50px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-8"
              >
                {/* mission log: one HUD status line instead of a stacked kicker */}
                <Reveal y={10}>
                  <div className="reading-text flex flex-wrap items-center gap-x-3.5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                    <span className="flex items-center gap-2 text-[var(--ink-mute)]">
                      <span className="hud-dot" aria-hidden="true" />
                      00 / origin
                    </span>
                    <span className="h-3 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
                    <span className="text-teal-300">{h.hero.badge}</span>
                  </div>
                </Reveal>

                {/* live-core telemetry strip: decorative HUD chrome composed
                    beside the Signal Horizon stage. The hint reuses the
                    existing dictionary key so no copy is hardcoded. */}
                <Reveal delay={1.12}>
                  <div
                    className="hero-livecore mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.18em]"
                    aria-hidden="true"
                  >
                    <span className="flex items-center gap-2 text-teal-300">
                      <span className="hud-dot" />
                      live core
                    </span>
                    <span className="h-3 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
                    <span className="text-[var(--ink-mute)]">{t.product.problem.mapDrag}</span>
                  </div>
                </Reveal>

                {/* The hero is the one place where display type sits directly on
                    the world's core: `reading-text` holds its edge, and the
                    gradient line gets a drop-shadow instead of a halo. */}
                <h1 className="reading-text mt-6 text-[clamp(2.6rem,6.1vw,5.1rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-[var(--ink)]">
                  <MaskedLine text={h.hero.title1} delay={1} />
                  <MaskedLine text={h.hero.title2} className="mt-1" innerClassName="text-gradient" delay={1.22} accentLast />
                </h1>

                <Reveal delay={1.38}>
                  <p className="reading-text mt-6 max-w-xl text-[1.02rem] leading-relaxed text-[var(--ink-soft)] sm:text-[1.1rem]">
                    {h.hero.subtitle}
                  </p>
                </Reveal>

                <Reveal delay={1.48} className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
                  <MagneticButton href="/products/tecnoindicator" className="!px-6 !py-3.5">
                    {h.hero.primary}
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  <MagneticButton href="#contact" variant="ghost" className="!px-6 !py-3.5">
                    {h.hero.secondary}
                  </MagneticButton>
                </Reveal>

                <Reveal delay={1.58} className="reading-text mt-10 hidden items-start gap-8 border-t border-[var(--edge)] pt-6 sm:flex">
                  {[
                    ["10Y", h.hero.stat1],
                    ["8×", h.hero.stat2],
                    ["MIT", h.hero.stat3],
                  ].map(([value, label]) => (
                    <Stat key={value} value={value} label={label} />
                  ))}
                </Reveal>
              </FloatPanel>
            </ScrubFade>
          </Shell>

          {/* The forecast terminal in its orbital cradle floats as a HUD
              alongside the horizon: layered bottom-right, pointer-transparent
              so the scene in front of it keeps every drag and hotspot tap. */}
          <Reveal
            delay={1.25}
            y={40}
            className="pointer-events-none absolute right-6 bottom-14 z-20 hidden w-[300px] lg:block xl:right-12 xl:w-[320px]"
          >
            <Parallax distance={50} className="pointer-events-none">
              <div className="orbit-stage relative">
                <span className="orbit-stage__ring orbit-stage__ring--b" aria-hidden="true" />
                <span className="orbit-stage__ring orbit-stage__ring--a" aria-hidden="true" />
                <span className="orbit-arm orbit-arm--a" aria-hidden="true" />
                <span className="orbit-arm orbit-arm--b" aria-hidden="true" />
                <FloatPanel max={4} lift={10} wrapperClassName="pointer-events-auto" className="rounded-[1.6rem]">
                  <ForecastTerminal />
                </FloatPanel>
                <p className="reading-text pointer-events-none absolute -top-7 right-1 font-mono text-[9px] tracking-[0.3em] text-[var(--ink-mute)] uppercase">
                  T+10Y
                </p>
              </div>
            </Parallax>
          </Reveal>

          <div className="reading-text pointer-events-none absolute inset-x-0 bottom-6 z-20 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase sm:px-8 lg:px-12">
            <span className="hidden sm:block">Scroll to travel</span>
            <span className="flex items-center gap-2">
              <span className="relative block h-10 w-px overflow-hidden bg-[var(--edge)]">
                <span className="absolute inset-x-0 top-0 h-4 animate-[scan_2.6s_linear_infinite] bg-teal-300" />
              </span>
            </span>
          </div>
        </div>
      </Chapter>

      {/* Flagship announcement + technology marquee */}
      <div className="relative z-10 border-y border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_72%,transparent)] backdrop-blur-xl">
        <Shell className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="hud-dot" aria-hidden="true" />
            <span className="font-semibold text-[var(--ink)]">{sc.bannerLead}</span>
            <span className="text-[var(--ink-soft)]">{sc.bannerText}</span>
          </p>
          <Link
            href="/products/tecnoindicator"
            className="group inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-teal-300 uppercase"
          >
            {h.hero.primary}
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
          </Link>
        </Shell>
        <Marquee items={TECH} />
      </div>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 01 — FRACTURE · debris field
       * ---------------------------------------------------------------- */}
      <Chapter index={1} id="problem" label="Fracture">
        <Section>
          <div className="relative grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="self-start lg:sticky lg:top-28">
              <Reveal y={12}>
                <span className="eyebrow">{h.problem.eyebrow}</span>
              </Reveal>
              <SplitText as="h2" text={h.problem.title} className="display-lg mt-5 text-[var(--ink)]" />
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-md text-[1rem] leading-relaxed text-[var(--ink-soft)]">{h.problem.subtitle}</p>
              </Reveal>
              <div className="mt-8 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[var(--ink-mute)] uppercase">
                <span className="h-px w-10 bg-rose-400/60" />
                01 / fracture
              </div>
              <div
                className="mt-5 hidden items-center gap-3 font-mono text-[9.5px] tracking-[0.22em] text-rose-300/70 uppercase lg:flex"
                aria-hidden="true"
              >
                <span className="hud-dot" />
                debris field · 04 contacts
              </div>
              {/* tether the sticky brief to its 3D zone (both-ways control) */}
              <ZoneTag
                zone="fracture"
                label={h.problem.eyebrow}
                hint={t.product.problem.mapHint}
                tone="rose"
                className="mt-4 hidden lg:inline-flex"
              />
              {/* decorative debris trajectory */}
              <svg
                viewBox="0 0 200 60"
                className="mt-10 hidden w-48 text-rose-400/35 lg:block"
                aria-hidden="true"
              >
                <path d="M4 52 C60 50 120 34 196 6" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" strokeLinecap="round" />
                <circle cx="4" cy="52" r="2.5" fill="currentColor" />
                <circle cx="196" cy="6" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
              </svg>
              <span className="pointer-events-none mt-2 hidden h-16 w-px bg-gradient-to-b from-rose-400/45 to-transparent lg:block" aria-hidden="true" />
            </div>

            <div className="relative">
              {/* tether rail running down the debris field */}
              <span
                className="pointer-events-none absolute top-2 bottom-2 -left-10 hidden w-px bg-gradient-to-b from-rose-400/45 via-rose-400/15 to-transparent lg:block"
                aria-hidden="true"
              />
              <div className="relative flex flex-col gap-5 lg:gap-2">
                {h.problem.items.map((item, index) => {
                  const float =
                    index === 0
                      ? "lg:w-[88%]"
                      : index === 1
                        ? "lg:ml-auto lg:w-[92%]"
                        : index === 2
                          ? "lg:ml-[5%] lg:w-[90%]"
                          : "lg:ml-auto lg:w-[86%]";
                  const depth = index % 2 === 0 ? 20 : 34;
                  const severity = ["HIGH", "HIGH", "MED", "MED"][index] ?? "LOW";
                  return (
                    <Reveal key={item.title} delay={index * 0.06} y={30}>
                      <Parallax distance={depth} className={`relative ${float} ${index > 0 ? "lg:-mt-1" : ""}`}>
                        {/* tether hairline back to the sticky brief */}
                        <span
                          className="pointer-events-none absolute top-11 -left-10 hidden h-px w-10 bg-gradient-to-r from-rose-400/0 to-rose-400/40 lg:block"
                          aria-hidden="true"
                        />
                        <span
                          className="pointer-events-none absolute top-[2.65rem] -left-[41px] hidden h-1.5 w-1.5 rounded-full bg-rose-400/80 shadow-[0_0_10px_2px_rgba(251,113,133,0.45)] lg:block"
                          aria-hidden="true"
                        />
                        <FloatPanel
                          tether
                          tone="rose"
                          className="hud-frame transmission relative overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_70%,transparent)] p-6 shadow-[0_30px_80px_-48px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-7"
                        >
                          <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-70" aria-hidden="true" />
                          <div className="flex items-start gap-5">
                            <span className="relative mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-400/10 text-rose-300">
                              <Glyph name={PROBLEM_GLYPHS[index]} className="h-5 w-5" />
                              <span className="absolute -right-1 -bottom-1 h-2.5 w-2.5 rounded-full border border-[var(--page)] bg-rose-400" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">{item.title}</h3>
                                <span className="font-mono text-[9.5px] tracking-[0.18em] text-rose-300/80 uppercase" aria-hidden="true">
                                  HZ-0{index + 1} · sev {severity}
                                </span>
                              </div>
                              <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                              <div className="mt-4 flex items-center gap-4">
                                <div className="min-w-0 flex-1 text-rose-400/45">
                                  <Sparkline seed={index * 1.7} />
                                </div>
                                <span className="font-mono text-[9px] tracking-[0.2em] text-[var(--ink-mute)]" aria-hidden="true">
                                  {String(index + 1).padStart(2, "0")} / 04
                                </span>
                              </div>
                            </div>
                          </div>
                        </FloatPanel>
                      </Parallax>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 02 — LATTICE · constellation
       * ---------------------------------------------------------------- */}
      <Chapter index={2} id="solution" label="Lattice">
        <Section>
          <SectionHead index="02" eyebrow={h.solution.eyebrow} title={h.solution.title} subtitle={h.solution.subtitle} />

          <div className="relative mt-16">
            <ConstellationWires />

            {/* central constellation node — the panels orbit this point */}
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
              aria-hidden="true"
            >
              <div className="orbit-stage relative grid h-28 w-28 place-items-center">
                <span className="orbit-stage__ring orbit-stage__ring--b" />
                <span className="orbit-stage__ring orbit-stage__ring--a" />
                <span className="orbit-arm orbit-arm--a" />
                <span className="orbit-arm orbit-arm--b" />
                <span className="h-3 w-3 rounded-full bg-teal-300 shadow-[0_0_24px_6px_rgba(45,212,191,0.5)]" />
                <span className="absolute -bottom-9 font-mono text-[9px] tracking-[0.28em] whitespace-nowrap text-[var(--ink-mute)] uppercase">
                  node 02 / core
                </span>
              </div>
            </div>

            <div className="relative grid gap-6 lg:grid-cols-12 lg:gap-x-4 lg:gap-y-2">
              {h.solution.items.map((item, index) => {
                const layout = [
                  "lg:col-span-5 lg:col-start-1",
                  "lg:col-span-4 lg:col-start-8 lg:mt-20",
                  "lg:col-span-4 lg:col-start-2 lg:-mt-6",
                  "lg:col-span-5 lg:col-start-7 lg:mt-8",
                ][index];
                const depth = [30, 58, 44, 66][index];
                return (
                  <Reveal key={item.title} delay={index * 0.07} y={34} className={`relative ${layout}`}>
                    <Parallax distance={depth}>
                      <FloatPanel
                        max={7}
                        lift={22}
                        tether
                        wrapperClassName="h-full"
                        className="transmission relative h-full overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_70%,transparent)] p-7 shadow-[0_30px_80px_-48px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-9"
                      >
                        <span className="hud-strip pointer-events-none absolute inset-x-7 top-3 opacity-70" aria-hidden="true" />
                        <span className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20" />
                        <div className="flex items-center justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                            <Glyph name={SOLUTION_GLYPHS[index]} className="h-5 w-5" />
                          </span>
                          <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-[var(--ink-mute)]" aria-hidden="true">
                            <span className="hud-dot" />
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="display-md mt-7 text-[var(--ink)]">{item.title}</h3>
                        <p className="mt-3 max-w-sm text-[0.94rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                        <div className="mt-6 flex items-center gap-3">
                          <span className="h-px flex-1 bg-gradient-to-r from-teal-400/60 via-teal-400/10 to-transparent" aria-hidden="true" />
                          <span className="font-mono text-[9px] tracking-[0.24em] text-[var(--ink-mute)] uppercase" aria-hidden="true">
                            link 0{index + 1}
                          </span>
                        </div>
                      </FloatPanel>
                    </Parallax>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* Signal deck — three transmission instruments at different depths */}
          <div className="relative mt-14 grid gap-5 sm:grid-cols-3 sm:items-start">
            {[
              { label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
              { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
              { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
            ].map((node, index) => (
              <Parallax
                key={node.label}
                distance={[28, 70, 44][index] ?? 40}
                className={index === 1 ? "sm:mt-10" : index === 2 ? "sm:mt-4" : ""}
              >
                <Reveal delay={index * 0.08}>
                  <FloatPanel
                    lift={14}
                    tether
                    className="transmission hud-frame relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-5 shadow-[0_24px_70px_-44px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-5 top-2.5 opacity-60" aria-hidden="true" />
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-teal-300/80 uppercase">
                        <Glyph name={node.glyph} className="h-3.5 w-3.5" />
                        {node.label}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[9px] text-[var(--ink-mute)]">
                        <span className="hud-dot" aria-hidden="true" />
                        0{index + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-[var(--ink-soft)]">{node.sub}</p>
                    <div className="mt-3 text-teal-300/60">
                      <Sparkline seed={index * 2.3} />
                    </div>
                  </FloatPanel>
                </Reveal>
              </Parallax>
            ))}
          </div>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 03 — MONOLITH · flagship on its pad, orbital map
       * ---------------------------------------------------------------- */}
      <Chapter index={3} id="ecosystem" label="Ecosystem">
        <Section>
          <SectionHead index="03" eyebrow={h.ecosystem.eyebrow} title={h.ecosystem.title} subtitle={h.ecosystem.subtitle} />

          <Reveal y={40} className="mt-14">
            <FloatPanel
              data-testid="ecosystem-tecnoindicator"
              max={5}
              lift={20}
              tether
              className="hud-frame relative overflow-hidden rounded-[2.2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_36px_100px_-52px_rgba(0,0,0,0.78)] backdrop-blur-md sm:p-10 lg:p-12"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_85%_10%,rgba(45,212,191,0.16),transparent_70%)]" />
              <span className="hud-strip pointer-events-none absolute inset-x-8 top-4 opacity-70" aria-hidden="true" />
              <span className="hud-strip pointer-events-none absolute inset-x-8 bottom-4 opacity-50" aria-hidden="true" />
              {/* tether wires: emblem -> live forecast console */}
              <svg
                viewBox="0 0 100 60"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 hidden h-full w-full text-teal-400/25 lg:block"
                aria-hidden="true"
              >
                <g fill="none" stroke="currentColor" strokeWidth="0.35" strokeDasharray="1.4 2" vectorEffect="non-scaling-stroke">
                  <path d="M14 22 C 38 16, 52 34, 74 24" />
                  <path d="M16 30 C 40 42, 56 20, 78 36" />
                </g>
                <circle cx="74" cy="24" r="0.9" fill="currentColor" />
                <circle cx="78" cy="36" r="0.7" fill="currentColor" />
              </svg>

              <div className="relative grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
                <div>
                  <div className="flex items-center gap-4">
                    {/* the flagship in its orbital cradle */}
                    <div className="orbit-stage relative grid h-20 w-20 shrink-0 place-items-center">
                      <span className="orbit-stage__ring orbit-stage__ring--a" aria-hidden="true" />
                      <span className="orbit-stage__ring orbit-stage__ring--b" aria-hidden="true" />
                      <span className="orbit-arm orbit-arm--a" aria-hidden="true" />
                      <span className="orbital-emblem relative grid h-16 w-16 place-items-center">
                        <TecnoLogo className="h-14 w-14" />
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="display-md text-[var(--ink)]">{product.name}</h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.16em] text-emerald-300 uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          {t.common.live}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-teal-300/80 uppercase">{product.tag}</p>
                    </div>
                  </div>

                  <p className="mt-6 max-w-lg text-[0.98rem] leading-relaxed text-[var(--ink-soft)]">{product.desc}</p>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {[sc.row1Title, sc.row2Title, sc.insightTag].map((label, index) => (
                      <Chip
                        key={label}
                        className={
                          index === 0
                            ? "-rotate-1"
                            : index === 1
                              ? "translate-y-0.5 rotate-[0.7deg]"
                              : "-translate-y-0.5 -rotate-[0.6deg]"
                        }
                      >
                        {label}
                      </Chip>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <MagneticButton href="/products/tecnoindicator" className="!px-5 !py-3">
                      {t.common.learnMore}
                      <ArrowRight className="h-4 w-4" />
                    </MagneticButton>
                    <Link
                      href="/products/tecnoindicator"
                      className="link-underline inline-flex items-center gap-1.5 text-sm font-medium text-teal-300"
                    >
                      {t.common.tryNow}
                    </Link>
                  </div>
                </div>

                <div className="relative">
                  <span
                    className="pointer-events-none absolute -top-5 -left-8 hidden h-px w-8 bg-gradient-to-r from-teal-400/0 to-teal-400/50 lg:block"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute top-[calc(50%-2px)] -left-[33px] hidden h-1.5 w-1.5 rounded-full bg-teal-300 shadow-[0_0_10px_2px_rgba(45,212,191,0.45)] lg:block"
                    aria-hidden="true"
                  />
                  <Parallax distance={36}>
                    <div className="relative">
                      <FloatPanel max={4} lift={10} className="rounded-[1.6rem]">
                        <ForecastTerminal />
                      </FloatPanel>
                      <p
                        className="pointer-events-none absolute -top-4 right-3 font-mono text-[9px] tracking-[0.26em] text-[var(--ink-mute)] uppercase"
                        aria-hidden="true"
                      >
                        console / live
                      </p>
                    </div>
                  </Parallax>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <FloatPanel
                      lift={10}
                      wrapperClassName="-translate-y-0.5"
                      className="rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_62%,transparent)] p-3 backdrop-blur-md"
                    >
                      <p className="font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">{sc.row1Title}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-soft)]">{sc.row1Desc}</p>
                    </FloatPanel>
                    <FloatPanel
                      lift={10}
                      wrapperClassName="translate-y-1"
                      className="rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_62%,transparent)] p-3 backdrop-blur-md"
                    >
                      <p className="font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">{sc.row2Title}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-soft)]">{sc.row2Desc}</p>
                    </FloatPanel>
                  </div>
                </div>
              </div>

              {/* the orbital map: one dashed route, four live nodes */}
              <div className="relative mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--edge)] pt-6">
                <span className="font-mono text-[9.5px] tracking-[0.26em] text-[var(--ink-mute)] uppercase">03 / monolith</span>
                <ZoneTag
                  zone="monolith"
                  label={h.ecosystem.eyebrow}
                  hint={t.product.problem.mapHint}
                  className="hidden sm:inline-flex"
                />
                <span className="hidden h-px w-8 bg-[var(--edge-strong)] sm:block" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {[
                    { label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
                    { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
                    { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
                    { label: sc.nodeAi, sub: sc.nodeAiSub, glyph: "brain" },
                  ].map((node, index) => (
                    <span key={node.label} className="flex items-center gap-3">
                      <span className="flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-400/[0.06] px-3 py-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-soft)] uppercase">
                        <Glyph name={node.glyph} className="h-3 w-3 text-teal-300" />
                        {node.label}
                        <span className="text-[var(--ink-mute)]">{node.sub}</span>
                      </span>
                      {index < 3 && (
                        <span className="hidden h-px w-6 border-t border-dashed border-teal-400/30 xl:block" aria-hidden="true" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </FloatPanel>
          </Reveal>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 04 — NEURAL · the AI nebula
       * ---------------------------------------------------------------- */}
      <Chapter index={4} id="ai-core" label="Neural">
        <Section>
          <SectionHead index="04" eyebrow={h.ai.eyebrow} title={h.ai.title} subtitle={h.ai.subtitle} />

          <div className="relative mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
            <span
              className="pointer-events-none absolute top-1/2 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-teal-400/25 to-transparent lg:block"
              aria-hidden="true"
            />
            {h.ai.features.map((feature, index) => {
              const elevation = ["lg:mt-0", "lg:mt-14", "lg:mt-5", "lg:mt-20"][index];
              const depth = [26, 58, 40, 68][index];
              return (
                <Reveal key={feature.title} delay={index * 0.06} y={28} className={`relative ${elevation}`}>
                  <Parallax distance={depth}>
                    <FloatPanel
                      max={8}
                      lift={20}
                      tether
                      wrapperClassName="h-full"
                      className="transmission h-full overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_28px_80px_-46px_rgba(0,0,0,0.75)] backdrop-blur-md"
                    >
                      <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-60" aria-hidden="true" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                            <Glyph name={AI_GLYPHS[index]} className="h-5 w-5" />
                          </span>
                          <span className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)]" aria-hidden="true">
                            <span className="hud-dot" />
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="mt-6 text-[1.05rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                        <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                      </div>
                    </FloatPanel>
                  </Parallax>
                </Reveal>
              );
            })}
          </div>

          <Reveal y={36} className="mt-10">
            <FloatPanel
              max={4}
              lift={14}
              tether
              className="hud-frame relative overflow-hidden rounded-[2rem] border border-teal-400/20 bg-[#04110f]/75 p-7 shadow-[0_34px_100px_-52px_rgba(13,148,136,0.75)] backdrop-blur-md sm:p-10"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(45,212,191,0.16),transparent_70%)]" />
              <span className="hud-strip pointer-events-none absolute inset-x-8 top-4 opacity-60" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-3">
                <p className="text-center font-mono text-[10px] tracking-[0.32em] text-teal-300/80 uppercase sm:flex-1">
                  {h.ai.flowTitle}
                </p>
                <ZoneTag
                  zone="neural"
                  label={h.ai.eyebrow}
                  hint={t.product.problem.mapHint}
                  className="hidden shrink-0 sm:inline-flex"
                />
              </div>
              <div className="relative mt-9">
                {/* connecting signal line across the mission timeline */}
                <span
                  className="pointer-events-none absolute top-5 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-teal-400/10 via-teal-400/60 to-teal-400/10 md:block"
                  aria-hidden="true"
                />
                <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
                  {h.ai.steps.map((step, index) => (
                    <li
                      key={step.title}
                      className={`relative ${["md:mt-0", "md:mt-6", "md:mt-2", "md:mt-8"][index] ?? ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="relative z-10 rounded-2xl bg-[#04110f]">
                          <NumberBadge n={index + 1} />
                        </span>
                        <span className="hidden h-px flex-1 bg-gradient-to-r from-teal-400/50 to-transparent md:block" aria-hidden="true" />
                      </div>
                      <p className="mt-4 font-semibold text-white">{step.title}</p>
                      <p className="mt-1.5 text-[0.86rem] leading-relaxed text-teal-50/60">{step.desc}</p>
                      <span className="mt-3 block h-px w-10 bg-teal-400/30" aria-hidden="true" />
                    </li>
                  ))}
                </ol>
              </div>
              <div className="relative mt-9 flex flex-col items-center gap-3 border-t border-white/10 pt-6">
                <p className="font-mono text-[9.5px] tracking-[0.3em] text-white/40 uppercase">{h.ai.poweredBy}</p>
                <ul className="flex flex-wrap justify-center gap-2" data-testid="powered-by">
                  {[
                    "Kilo Gateway",
                    "TinyFish",
                    "Playwright MCP",
                    "DuckDuckGo HTTP Search",
                    "Next.js route handlers",
                  ].map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.06em] text-teal-50/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </FloatPanel>
          </Reveal>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 05 — PORTAL · arrival
       * ---------------------------------------------------------------- */}
      <Chapter index={5} id="contact" label="Contact">
        <Section className="pt-8 sm:pt-10">
          <FloatPanel
            max={4}
            lift={16}
            tether
            className="relative overflow-hidden rounded-[2.4rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.26),rgba(4,17,15,0.78)_45%,rgba(7,26,31,0.84))] px-6 py-16 text-center shadow-[0_40px_120px_-55px_rgba(13,148,136,0.8)] backdrop-blur-md sm:px-14 sm:py-24"
          >
            {/* the portal: slow orbital rings behind the call */}
            <div className="portal-rings" aria-hidden="true">
              <span className="portal-rings__ring portal-rings__ring--a" />
              <span className="portal-rings__ring portal-rings__ring--b" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.3),transparent_70%)]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
            <span className="hud-strip pointer-events-none absolute inset-x-10 top-5 opacity-60" aria-hidden="true" />
            <span className="hud-strip pointer-events-none absolute inset-x-10 bottom-5 opacity-40" aria-hidden="true" />

            {/* floating mono instruments drifting around the portal */}
            <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
              <span className="absolute top-[18%] left-[7%] -rotate-3 rounded-full border border-teal-300/25 bg-teal-400/[0.06] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/70 uppercase">
                uplink · open
              </span>
              <span className="absolute top-[30%] right-[8%] rotate-2 rounded-full border border-teal-300/20 bg-teal-400/[0.05] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/60 uppercase">
                T+0 · arrival
              </span>
              <span className="absolute bottom-[22%] left-[10%] rotate-1 rounded-full border border-teal-300/20 bg-teal-400/[0.05] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/60 uppercase">
                signal lock
              </span>
              <span className="absolute right-[9%] bottom-[18%] -rotate-2 rounded-full border border-teal-300/25 bg-teal-400/[0.06] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/70 uppercase">
                05 / portal
              </span>
              <span className="absolute top-1/2 left-[4%] h-px w-16 -translate-y-1/2 bg-gradient-to-r from-transparent to-teal-300/40" />
              <span className="absolute top-1/2 right-[4%] h-px w-16 -translate-y-1/2 bg-gradient-to-l from-transparent to-teal-300/40" />
            </div>

            <Reveal y={14}>
              <span className="relative font-mono text-[10px] tracking-[0.34em] text-teal-300/80 uppercase">05 / portal</span>
            </Reveal>
            <SplitText as="h2" text={h.cta.title} className="display-lg relative mx-auto mt-6 max-w-4xl text-white" />
            <Reveal delay={0.12}>
              <p className="relative mx-auto mt-6 max-w-2xl text-[1rem] leading-relaxed text-teal-50/75">{h.cta.subtitle}</p>
            </Reveal>
            <Reveal delay={0.2} className="relative mt-10 flex flex-col items-center gap-4">
              <p className="font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase">{h.cta.contact}</p>
              <div className="relative z-10 origin-center scale-[0.95] sm:scale-100">
                <EmailCopyChip />
              </div>
              <p className="text-xs text-white/45">{h.cta.hint}</p>
            </Reveal>
          </FloatPanel>
        </Section>
      </Chapter>
    </div>
  );
}
