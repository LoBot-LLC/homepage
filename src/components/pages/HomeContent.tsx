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
import { useLivePiece } from "@/lib/use-live-object";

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

/** One forecast-driver chip, bound to the shared live-object store so the
 *  terminal and the Signal Horizon nodes highlight/focus each other directly
 *  (piece 2 = Brent Oil, 3 = Electricity, 4 = Water). */
function TerminalNode({
  piece,
  label,
  index,
  compact = false,
}: {
  piece: number;
  label: string;
  index: number;
  compact?: boolean;
}) {
  const { active, focused, handlers } = useLivePiece(piece);
  return (
    <button
      type="button"
      {...handlers}
      aria-pressed={focused}
      aria-label={label}
      data-live-piece={piece}
      data-live-active={active ? "true" : "false"}
      data-live-focused={focused ? "true" : "false"}
      className={`relative flex min-w-0 border text-left font-mono tracking-[0.08em] uppercase transition-colors ${
        compact
          ? "items-center gap-1.5 rounded-lg px-2 py-1 pr-4 text-[8.5px]"
          : "flex-col items-start gap-1 rounded-xl px-2.5 py-2 text-[9.5px]"
      } ${
        focused
          ? "border-teal-300/60 bg-teal-400/15 text-teal-50"
          : active
            ? "border-teal-400/40 bg-teal-400/10 text-teal-50"
            : "border-white/10 bg-white/[0.04] text-white/80 hover:border-teal-400/30 hover:bg-teal-400/[0.07]"
      }`}
    >
      <span className={`shrink-0 ${active ? "text-teal-300" : "text-white/35"}`}>0{index + 1}</span>
      <span className={`block min-w-0 truncate ${compact ? "flex-1" : ""}`}>{label}</span>
      {active ? (
        <span
          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-teal-300"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}

/** Mission telemetry: the forecast terminal, framed as live ship readout.
 *  `compact` renders the wide docked strip used under the hero stage. */
function ForecastTerminal({ compact = false }: { compact?: boolean }) {
  const { t } = useApp();
  const sc = t.home.showcase;
  const chart = (
    <>
      <div className={`relative flex items-end justify-between gap-[3px] ${compact ? "h-11" : "mt-4 h-24"}`}>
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
      <div
        className={`relative flex justify-between border-t border-white/10 font-mono tracking-[0.1em] text-white/40 ${
          compact ? "mt-1.5 pt-1.5 text-[8px]" : "mt-3 pt-2 text-[9px]"
        }`}
      >
        <span>1Y</span>
        <span>3Y</span>
        <span className="text-teal-300">5Y</span>
        <span>8Y</span>
        <span>10Y</span>
      </div>
    </>
  );
  const insight = (
    <div
      className={`relative rounded-2xl border border-teal-400/20 bg-teal-400/[0.07] ${
        compact ? "p-2.5" : "mt-4 p-3"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`flex items-center justify-center rounded-lg bg-teal-400/15 ${compact ? "h-5 w-5" : "h-6 w-6"}`}>
          <LoBotMark className={`text-teal-300 ${compact ? "h-3 w-3" : "h-4 w-4"}`} />
        </span>
        <span className="rounded-md bg-teal-300 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] text-[#02100f] uppercase">
          {sc.insightTag}
        </span>
        <span className="ml-auto font-mono text-[8.5px] tracking-[0.12em] text-teal-300/80 uppercase">{sc.analysing}</span>
      </div>
      <p className={`text-teal-50/90 ${compact ? "mt-1.5 text-[11px] leading-snug" : "mt-2 text-[12.5px] leading-relaxed"}`}>
        {sc.insightText}
      </p>
    </div>
  );

  return (
    <div
      data-no-world-drag
      /* Protection hook for collision-aware instruments (ZoneInstruments
         occlusion guard): this dock is a reading surface — markers must
         step aside instead of stacking on top of it. */
      data-hud-protected="true"
      className={`hud-frame relative overflow-hidden border border-teal-400/20 bg-[#04110f]/90 text-white dark:bg-[#04110f]/80 ${
        compact
          ? "rounded-2xl p-3.5 shadow-[0_18px_50px_-32px_rgba(13,148,136,0.7)]"
          : "rounded-[1.6rem] p-5 shadow-[0_30px_80px_-40px_rgba(13,148,136,0.8)]"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(45,212,191,0.18),transparent_70%)]" />
      {!compact && (
        <div className="scanline pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-teal-300/10 to-transparent" aria-hidden="true" />
      )}

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="hud-dot" aria-hidden="true" />
          <p className={`font-mono tracking-[0.16em] text-teal-100/90 uppercase ${compact ? "text-[9.5px]" : "text-[10.5px]"}`}>
            {sc.cardTitle}
          </p>
        </div>
        <span className="rounded-full border border-teal-400/30 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-teal-300 uppercase">
          {sc.horizon}
        </span>
      </div>

      {compact ? (
        <div className="relative mt-2.5 grid items-stretch gap-2 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col justify-between">{chart}</div>
          {insight}
        </div>
      ) : (
        <>
          {chart}
          {insight}
        </>
      )}

      <div
        className={`relative grid grid-cols-3 items-stretch font-mono tracking-[0.08em] uppercase ${
          compact ? "mt-2.5 gap-1.5 text-[8.5px]" : "mt-3 gap-2 text-[9.5px]"
        }`}
      >
        {[
          { piece: 2, label: sc.nodeOil },
          { piece: 3, label: sc.nodePower },
          { piece: 4, label: sc.nodeWater },
        ].map((node, i) => (
          <TerminalNode key={node.piece} piece={node.piece} label={node.label} index={i} compact={compact} />
        ))}
      </div>
    </div>
  );
}

/** A market-node chip bound to a live 3D piece (2 oil, 3 power, 4 water, 5 AI). */
function LivePieceChip({
  piece,
  label,
  sub,
  glyph,
}: {
  piece: number;
  label: string;
  sub: string;
  glyph: string;
}) {
  const { active, focused, handlers } = useLivePiece(piece);
  return (
    <button
      type="button"
      data-live-piece={piece}
      data-live-active={active ? "true" : "false"}
      data-live-focused={focused ? "true" : "false"}
      aria-pressed={focused}
      aria-label={`${label} — ${sub}`}
      {...handlers}
      className={`flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-400/[0.06] px-3 py-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-soft)] uppercase ${
        active ? "border-teal-400/55 text-[var(--ink)]" : ""
      } ${focused ? "border-teal-400/75 bg-teal-400/10" : ""}`}
    >
      <Glyph name={glyph} className="h-3 w-3 shrink-0 text-teal-300" />
      <span className="truncate">{label}</span>
      <span className="shrink-0 text-[var(--ink-mute)]">{sub}</span>
    </button>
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
        <div className="relative flex min-h-screen items-center lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden">
          {/* Flight-deck composition: reading column on the left, unboxed
              Signal Horizon stage on the right with the forecast dock in-flow
              beneath it (never floating over the 3D nodes). Below lg the
              columns stack copy-first so the title is never covered. */}
          <Shell className="pointer-events-none relative z-10 w-full">
            <ScrubFade trigger="#origin" className="w-full">
              <div className="grid w-full gap-8 py-20 lg:grid-cols-[minmax(0,46%)_minmax(0,1fr)] lg:items-center lg:gap-10 lg:py-0 lg:pb-12">
                {/* Left: the one reading plate */}
                <div className="min-w-0">
                  <FloatPanel
                    max={5}
                    lift={14}
                    tether
                    wrapperClassName="pointer-events-auto w-full max-w-2xl lg:max-w-[36rem]"
                    className="rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_54%,transparent)] p-6 shadow-[0_30px_90px_-50px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-8"
                  >
                    {/* mission log: ONE locator line. The live-core telemetry
                        (hud-dot + label + drag hint, hint reuses the existing
                        dictionary key) is folded into the same row instead of
                        stacking a second mono strip over the stage interface. */}
                    <Reveal y={10}>
                      <div className="reading-text flex flex-wrap items-center gap-x-3.5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                        <span className="flex items-center gap-2 text-[var(--ink-mute)]">
                          <span className="hud-dot" aria-hidden="true" />
                          00 / origin
                        </span>
                        <span className="h-3 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
                        <span className="text-teal-300">{h.hero.badge}</span>
                        <span className="hero-livecore flex flex-wrap items-center gap-x-3 gap-y-2" aria-hidden="true">
                          <span className="h-3 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
                          <span className="flex items-center gap-2 text-teal-300">
                            <span className="hud-dot" />
                            live core
                          </span>
                          <span className="h-3 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
                          <span>{t.product.problem.mapDrag}</span>
                        </span>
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
                </div>

                {/* Right: observation deck — stage on top, terminal docked below */}
                <div className="flex min-w-0 flex-col lg:h-[min(72dvh,42rem)] lg:max-h-[calc(100dvh-11rem)]">
                  <div className="hero-horizon relative h-[44vh] min-h-[260px] w-full lg:h-auto lg:min-h-0 lg:flex-1">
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
                  <Reveal
                    delay={1.25}
                    y={22}
                    className="pointer-events-auto mt-3 hidden shrink-0 lg:block"
                  >
                    <ForecastTerminal compact />
                  </Reveal>
                </div>
              </div>
            </ScrubFade>
          </Shell>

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
              {/* tether the sticky brief to its 3D zone (both-ways control) */}
              <ZoneTag
                zone="fracture"
                label={h.problem.eyebrow}
                hint={t.product.problem.mapHint}
                tone="rose"
                className="mt-6 hidden lg:inline-flex"
              />
            </div>

            <div className="relative">
              {/* tether rail running down the debris field */}
              <span
                className="pointer-events-none absolute top-2 bottom-2 -left-10 hidden w-px bg-gradient-to-b from-rose-400/45 via-rose-400/15 to-transparent lg:block"
                aria-hidden="true"
              />
              <div className="relative flex flex-col gap-4">
                {h.problem.items.map((item, index) => {
                  const depth = index % 2 === 0 ? 18 : 28;
                  const severity = ["HIGH", "HIGH", "MED", "MED"][index] ?? "LOW";
                  return (
                    <Reveal key={item.title} delay={index * 0.06} y={30}>
                      <Parallax distance={depth} className="relative">
                        <FloatPanel
                          max={5}
                          tether
                          tone="rose"
                          className="relative overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_74%,transparent)] p-6 shadow-[0_30px_80px_-48px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-7"
                        >
                          <div className="flex items-start gap-5">
                            <span className="relative mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-400/10 text-rose-300">
                              <Glyph name={PROBLEM_GLYPHS[index]} className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">{item.title}</h3>
                                <span className="font-mono text-[9.5px] tracking-[0.18em] text-rose-300/80 uppercase" aria-hidden="true">
                                  sev {severity}
                                </span>
                              </div>
                              <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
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

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {h.solution.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.07} y={30} className="relative h-full">
                <Parallax distance={18} className="h-full">
                  <FloatPanel
                    max={6}
                    lift={16}
                    tether
                    wrapperClassName="h-full"
                    className="relative h-full overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_74%,transparent)] p-6 shadow-[0_30px_80px_-48px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                        <Glyph name={SOLUTION_GLYPHS[index]} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.3em] text-[var(--ink-mute)]" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">{item.title}</h3>
                    <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>

          {/* Signal deck — three transmission instruments on one quiet surface */}
          <div className="relative mt-14 grid gap-5 sm:grid-cols-3">
            {[
              { piece: 2, label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
              { piece: 3, label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
              { piece: 4, label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
            ].map((node, index) => (
              <LiveSignalCard
                key={node.label}
                piece={node.piece}
                label={node.label}
                sub={node.sub}
                glyph={node.glyph}
                index={index}
                distance={16}
              />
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
              lift={16}
              tether
              className="relative overflow-hidden rounded-[2.2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_74%,transparent)] p-6 shadow-[0_36px_100px_-52px_rgba(0,0,0,0.78)] backdrop-blur-md sm:p-10 lg:p-12"
            >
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
                    {[sc.row1Title, sc.row2Title, sc.insightTag].map((label) => (
                      <Chip key={label}>{label}</Chip>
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
                  <Parallax distance={24}>
                    <FloatPanel max={4} lift={10} className="rounded-[1.6rem]">
                      <ForecastTerminal />
                    </FloatPanel>
                  </Parallax>
                </div>
              </div>

              {/* one quiet locator row: chapter, zone binding, four live nodes */}
              <div className="relative mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--edge)] pt-6">
                <span className="font-mono text-[9.5px] tracking-[0.26em] text-[var(--ink-mute)] uppercase">03 / monolith</span>
                <ZoneTag
                  zone="monolith"
                  label={h.ecosystem.eyebrow}
                  hint={t.product.problem.mapHint}
                  className="hidden sm:inline-flex"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { piece: 2, label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
                    { piece: 3, label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
                    { piece: 4, label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
                    { piece: 5, label: sc.nodeAi, sub: sc.nodeAiSub, glyph: "brain" },
                  ].map((node) => (
                    <LivePieceChip
                      key={node.label}
                      piece={node.piece}
                      label={node.label}
                      sub={node.sub}
                      glyph={node.glyph}
                    />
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

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {h.ai.features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.06} y={28} className="relative h-full">
                <Parallax distance={16} className="h-full">
                  <FloatPanel
                    max={5}
                    lift={16}
                    tether
                    wrapperClassName="h-full"
                    className="relative h-full overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_74%,transparent)] p-6 shadow-[0_28px_80px_-46px_rgba(0,0,0,0.75)] backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                        <Glyph name={AI_GLYPHS[index]} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)]" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[1.02rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                    <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>

          <Reveal y={36} className="mt-10">
            <FloatPanel
              max={4}
              lift={12}
              tether
              className="relative overflow-hidden rounded-[2rem] border border-teal-400/20 bg-[#04110f]/75 p-7 shadow-[0_34px_100px_-52px_rgba(13,148,136,0.75)] backdrop-blur-md sm:p-10"
            >
              <span className="hud-strip pointer-events-none absolute inset-x-8 top-4 opacity-40" aria-hidden="true" />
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
                <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
                  {h.ai.steps.map((step, index) => (
                    <li key={step.title} className="relative">
                      <span className="inline-flex rounded-2xl bg-[#04110f]">
                        <NumberBadge n={index + 1} />
                      </span>
                      <p className="mt-4 font-semibold text-white">{step.title}</p>
                      <p className="mt-1.5 text-[0.86rem] leading-relaxed text-teal-50/60">{step.desc}</p>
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
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.24),transparent_70%)]" />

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

/** Signal-deck card bound to a live piece: pointer hovers the card, the header
 *  index button locks/unlocks it from keyboard or click. */
function LiveSignalCard({
  piece,
  label,
  sub,
  glyph,
  index,
  distance,
}: {
  piece: number;
  label: string;
  sub: string;
  glyph: string;
  index: number;
  distance: number;
}) {
  const { active, focused, handlers } = useLivePiece(piece);
  return (
    <Parallax distance={distance} className="h-full">
      <Reveal delay={index * 0.08} className="h-full">
        <FloatPanel
          max={5}
          lift={12}
          tether
          wrapperClassName="h-full"
          data-live-piece={piece}
          data-live-active={active ? "true" : "false"}
          data-live-focused={focused ? "true" : "false"}
          onPointerEnter={handlers.onPointerEnter}
          onPointerLeave={handlers.onPointerLeave}
          onClick={handlers.onClick}
          className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_74%,transparent)] p-5 shadow-[0_24px_70px_-44px_rgba(0,0,0,0.7)] backdrop-blur-md ${
            active ? "border-teal-400/55" : ""
          } ${focused ? "border-teal-400/75" : ""}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-teal-300/80 uppercase">
              <Glyph name={glyph} className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            <button
              type="button"
              data-live-piece={piece}
              data-live-active={active ? "true" : "false"}
              data-live-focused={focused ? "true" : "false"}
              aria-pressed={focused}
              aria-label={label}
              onFocus={handlers.onFocus}
              onBlur={handlers.onBlur}
              onKeyDown={handlers.onKeyDown}
              onClick={(event) => {
                event.stopPropagation();
                handlers.onClick();
              }}
              className="shrink-0 rounded-md px-1 font-mono text-[9px] text-[var(--ink-mute)]"
            >
              0{index + 1}
            </button>
          </div>
          <p className="mt-3 text-sm text-[var(--ink-soft)]">{sub}</p>
          <div className="mt-auto pt-3 text-teal-300/60">
            <Sparkline seed={index * 2.3} />
          </div>
        </FloatPanel>
      </Reveal>
    </Parallax>
  );
}
