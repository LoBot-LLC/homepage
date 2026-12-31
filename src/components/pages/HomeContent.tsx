"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { Chapter, MaskedLine, Parallax, Reveal, ScrubFade, SplitText, TiltCard } from "../fx/motion";
import { Chip, MagneticButton, Marquee, NumberBadge, Section, SectionHead, Shell, Stat } from "../ui";
import { Glyph } from "../Glyphs";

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

  return (
    <div className="relative">
      {/* ---------------------------------------------------------------- *
       *  CHAPTER 00 — ORIGIN · launch window
       * ---------------------------------------------------------------- */}
      <Chapter index={0} id="origin" label="Origin" className="h-[175vh]" start="top top" end="bottom bottom">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          {/* the world's live core, reticled: a decorative instrument ring
              parked over the point where the fixed WebGL/DOM Origin core sits
              (the rig is offset right on lg screens). It never blocks input —
              the interaction rig listens on the window. */}
          <div className="hero-reticle" aria-hidden="true">
            <span className="hero-reticle__ring" />
            <span className="hero-reticle__dot" />
          </div>
          <Shell className="w-full">
            <ScrubFade trigger="#origin" className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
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
                    around the world's own Origin core (the interactive object
                    is the fixed WebGL/DOM rig behind the hero, not a widget).
                    The hint reuses the existing "drag to orbit" dictionary
                    key so no copy is hardcoded. */}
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

                <Reveal delay={1.48} className="mt-8 flex flex-wrap items-center gap-3">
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
              </div>

              {/* The forecast terminal in its orbital cradle: dashed rings and a
                  slow satellite read as the ship's live feed, never as content. */}
              <Reveal delay={1.25} y={40} className="relative hidden lg:block">
                <Parallax distance={50}>
                  <div className="orbit-stage relative">
                    <span className="orbit-stage__ring orbit-stage__ring--b" aria-hidden="true" />
                    <span className="orbit-stage__ring orbit-stage__ring--a" aria-hidden="true" />
                    <span className="orbit-arm orbit-arm--a" aria-hidden="true" />
                    <span className="orbit-arm orbit-arm--b" aria-hidden="true" />
                    <ForecastTerminal />
                    <p className="reading-text pointer-events-none absolute -top-7 right-1 font-mono text-[9px] tracking-[0.3em] text-[var(--ink-mute)] uppercase">
                      T+10Y
                    </p>
                  </div>
                </Parallax>
              </Reveal>
            </ScrubFade>
          </Shell>

          <div className="reading-text pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase sm:px-8 lg:px-12">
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
          <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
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
            </div>

            <div className="space-y-4">
              {h.problem.items.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.06} y={30}>
                  <TiltCard className="hud-card glass rounded-3xl p-6 sm:p-7">
                    <div className="flex items-start gap-5">
                      <span className="relative mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-400/10 text-rose-300">
                        <Glyph name={PROBLEM_GLYPHS[index]} className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">{item.title}</h3>
                          <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                        <div className="mt-4 text-rose-400/45">
                          <Sparkline seed={index * 1.7} />
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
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
            <div className="relative grid gap-4 md:grid-cols-2">
              {h.solution.items.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.07} y={34}>
                  <TiltCard max={5} className="glass group relative h-full overflow-hidden rounded-3xl p-7 sm:p-9">
                    <span className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20" />
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                        <Glyph name={SOLUTION_GLYPHS[index]} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.3em] text-[var(--ink-mute)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="display-md mt-7 text-[var(--ink)]">{item.title}</h3>
                    <p className="mt-3 max-w-sm text-[0.94rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-teal-400/60 via-teal-400/10 to-transparent" />
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Signal deck — three transmission instruments at different depths */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
              { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
              { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
            ].map((node, index) => (
              <Parallax key={node.label} distance={index === 1 ? 64 : 34}>
                <Reveal delay={index * 0.08}>
                  <div className="transmission glass rounded-2xl p-5">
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
                  </div>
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
            <div
              data-testid="ecosystem-tecnoindicator"
              className="glass relative overflow-hidden rounded-[2.2rem] p-6 sm:p-10 lg:p-12"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_85%_10%,rgba(45,212,191,0.16),transparent_70%)]" />
              <div className="relative grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
                <div>
                  <div className="flex items-center gap-4">
                    {/* the flagship in its orbital cradle */}
                    <span className="orbital-emblem relative grid h-16 w-16 shrink-0 place-items-center">
                      <TecnoLogo className="h-14 w-14" />
                    </span>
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
                  <ForecastTerminal />
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-[var(--edge)] bg-[var(--surface-2)] p-3">
                      <p className="font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">{sc.row1Title}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-soft)]">{sc.row1Desc}</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--edge)] bg-[var(--surface-2)] p-3">
                      <p className="font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">{sc.row2Title}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-soft)]">{sc.row2Desc}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* the orbital map: one dashed route, four live nodes */}
              <div className="relative mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--edge)] pt-6">
                <span className="font-mono text-[9.5px] tracking-[0.26em] text-[var(--ink-mute)] uppercase">03 / monolith</span>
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
            </div>
          </Reveal>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 04 — NEURAL · the AI nebula
       * ---------------------------------------------------------------- */}
      <Chapter index={4} id="ai-core" label="Neural">
        <Section>
          <SectionHead index="04" eyebrow={h.ai.eyebrow} title={h.ai.title} subtitle={h.ai.subtitle} />

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.ai.features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.06} y={28}>
                <TiltCard max={8} className="glass h-full rounded-3xl p-6">
                  <div className="tilt-inner">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                        <Glyph name={AI_GLYPHS[index]} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-6 text-[1.05rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                    <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal y={36} className="mt-8">
            <div className="hud-frame relative overflow-hidden rounded-[2rem] border border-teal-400/20 bg-[#04110f]/85 p-7 sm:p-10">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(45,212,191,0.16),transparent_70%)]" />
              <p className="relative text-center font-mono text-[10px] tracking-[0.32em] text-teal-300/80 uppercase">
                {h.ai.flowTitle}
              </p>
              <ol className="relative mt-9 grid gap-6 md:grid-cols-4">
                {h.ai.steps.map((step, index) => (
                  <li key={step.title} className="relative">
                    <div className="flex items-center gap-3">
                      <NumberBadge n={index + 1} />
                      {index < h.ai.steps.length - 1 && (
                        <span className="hidden h-px flex-1 bg-gradient-to-r from-teal-400/50 to-transparent md:block" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-4 font-semibold text-white">{step.title}</p>
                    <p className="mt-1.5 text-[0.86rem] leading-relaxed text-teal-50/60">{step.desc}</p>
                  </li>
                ))}
              </ol>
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
            </div>
          </Reveal>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 05 — PORTAL · arrival
       * ---------------------------------------------------------------- */}
      <Chapter index={5} id="contact" label="Contact">
        <Section className="pt-8 sm:pt-10">
          <div className="relative overflow-hidden rounded-[2.4rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.28),rgba(4,17,15,0.9)_45%,rgba(7,26,31,0.95))] px-6 py-16 text-center sm:px-14 sm:py-24">
            {/* the portal: slow orbital rings behind the call */}
            <div className="portal-rings" aria-hidden="true">
              <span className="portal-rings__ring portal-rings__ring--a" />
              <span className="portal-rings__ring portal-rings__ring--b" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.3),transparent_70%)]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />

            <Reveal y={14}>
              <span className="relative font-mono text-[10px] tracking-[0.34em] text-teal-300/80 uppercase">05 / portal</span>
            </Reveal>
            <SplitText as="h2" text={h.cta.title} className="display-lg relative mx-auto mt-6 max-w-4xl text-white" />
            <Reveal delay={0.12}>
              <p className="relative mx-auto mt-6 max-w-2xl text-[1rem] leading-relaxed text-teal-50/75">{h.cta.subtitle}</p>
            </Reveal>
            <Reveal delay={0.2} className="relative mt-10 flex flex-col items-center gap-4">
              <p className="font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase">{h.cta.contact}</p>
              <div className="origin-center scale-[0.95] sm:scale-100">
                <EmailCopyChip />
              </div>
              <p className="text-xs text-white/45">{h.cta.hint}</p>
            </Reveal>
          </div>
        </Section>
      </Chapter>
    </div>
  );
}
