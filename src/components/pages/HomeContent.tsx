"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { Chapter, MaskedLine, Parallax, Reveal, ScrubFade, SplitText, TiltCard } from "../fx/motion";
import { Chip, MagneticButton, Marquee, NumberBadge, Section, SectionHead, Shell, Stat } from "../ui";
import { Glyph } from "../Glyphs";
import { OrbitalScope } from "../space/OrbitalScope";
import { MissionConsole } from "../mission/MissionConsole";

const PROBLEM_GLYPHS = ["volatility", "lock", "layers", "columns"];
const SOLUTION_GLYPHS = ["horizon", "brain", "target", "globe"];
const AI_GLYPHS = ["search", "sliders", "spark", "trend"];

const TECH = ["Kilo Gateway", "TinyFish", "Playwright MCP", "DuckDuckGo HTTP", "Next.js", "PostgreSQL", "Three.js"];

const WAVE = [18, 30, 22, 44, 26, 52, 34, 58, 24, 46, 38, 62, 28, 40, 20, 48, 36, 54, 26, 42, 22, 32];

/** Tiny sparkline used inside the problem panels. */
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

function ForecastTerminal() {
  const { t } = useApp();
  const sc = t.home.showcase;
  return (
    <div className="relative overflow-hidden rounded-[1.6rem] border border-teal-400/20 bg-[#04110f]/90 p-5 text-white shadow-[0_30px_80px_-40px_rgba(13,148,136,0.8)] dark:bg-[#04110f]/80 space-terminal">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(45,212,191,0.18),transparent_70%)]" />
      <div className="scanline pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-teal-300/10 to-transparent" aria-hidden="true" />

      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="pulse-ring absolute inset-0 rounded-full bg-teal-400" />
            <span className="relative h-2 w-2 rounded-full bg-teal-400" />
          </span>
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
    <div className="relative space-page">
      {/* ---------------------------------------------------------------- *
       *  CHAPTER 00 — ORIGIN
       * ---------------------------------------------------------------- */}
      <Chapter index={0} id="origin" label="Origin" className="h-[190vh] space-origin" start="top top" end="bottom bottom">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden space-hero-stage">
          <Shell className="w-full">
            <ScrubFade trigger="#origin" className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] space-hero-grid">
              <div className="space-hero-copy">
                <Reveal y={10} delay={1}>
                  <span className="eyebrow reading-text">{h.hero.badge}</span>
                </Reveal>

                {/* The hero is the one place where display type sits directly on
                    the world's core: `reading-text` holds its edge, and the
                    gradient line gets a drop-shadow instead of a halo. */}
                <h1 className="reading-text mt-6 text-[clamp(2.6rem,6.1vw,5.1rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-[var(--ink)] space-hero-title">
                  <MaskedLine text={h.hero.title1} delay={1} />
                  <MaskedLine text={h.hero.title2} className="mt-1 space-hero-accent" innerClassName="text-gradient" delay={1.22} accentLast />
                </h1>

                <Reveal delay={1.38}>
                  <p className="reading-text mt-6 max-w-xl text-[1.02rem] leading-relaxed text-[var(--ink-soft)] sm:text-[1.1rem] space-hero-subtitle">
                    {h.hero.subtitle}
                  </p>
                </Reveal>

                <Reveal delay={1.48} className="mt-8 flex flex-wrap items-center gap-3 space-hero-actions">
                  <MagneticButton href="/products/tecnoindicator" className="!px-6 !py-3.5">
                    {h.hero.primary}
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  <MagneticButton href="#contact" variant="ghost" className="!px-6 !py-3.5">
                    {h.hero.secondary}
                  </MagneticButton>
                </Reveal>

                <Reveal delay={1.58} className="reading-text mt-10 hidden items-start gap-8 border-t border-[var(--edge)] pt-6 sm:flex space-hero-stats">
                  {[
                    ["10Y", h.hero.stat1],
                    ["8×", h.hero.stat2],
                    ["MIT", h.hero.stat3],
                  ].map(([value, label]) => (
                    <Stat key={value} value={value} label={label} />
                  ))}
                </Reveal>
              </div>

              <Reveal delay={1.25} y={40} className="relative hidden lg:block space-hero-visual">
                <Parallax distance={50}>
                  <div className="space-hero-instrument">
                    <OrbitalScope labels={[sc.nodeOil, sc.nodePower, sc.nodeWater]} />
                    <ForecastTerminal />
                  </div>
                </Parallax>
              </Reveal>
            </ScrubFade>
          </Shell>

          <div className="reading-text pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase sm:px-8 lg:px-12 space-hero-scroll">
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
      <div className="relative z-10 border-y border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_72%,transparent)] backdrop-blur-xl space-signal-strip">
        <Shell className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[var(--ink)]">{sc.bannerLead}</span>
            <span className="text-[var(--ink-soft)]">{sc.bannerText}</span>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="#mission-console"
              className="group inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-teal-300 uppercase"
            >
              {h.mission.eyebrow}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/products/tecnoindicator"
              className="group inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-teal-300 uppercase"
            >
              {h.hero.primary}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </Shell>
        <Marquee items={TECH} className="space-marquee" />
      </div>

      <Section id="mission-console" className="mission-console-section">
        <MissionConsole />
      </Section>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 01 — FRACTURE
       * ---------------------------------------------------------------- */}
      <Chapter index={1} id="problem" label="Fracture" className="space-chapter space-chapter--problem">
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
            </div>

            <div className="space-y-4">
              {h.problem.items.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.06} y={30}>
                  <TiltCard className="glass rounded-3xl p-6 sm:p-7">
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
       *  CHAPTER 02 — LATTICE
       * ---------------------------------------------------------------- */}
      <Chapter index={2} id="solution" label="Lattice" className="space-chapter space-chapter--solution">
        <Section>
          <SectionHead index="02" eyebrow={h.solution.eyebrow} title={h.solution.title} subtitle={h.solution.subtitle} />

          <div className="mt-16 grid gap-4 md:grid-cols-2">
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

          {/* Signal deck — three instruments drifting at different depths */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
              { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
              { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
            ].map((node, index) => (
              <Parallax key={node.label} distance={index === 1 ? 64 : 34}>
                <Reveal delay={index * 0.08}>
                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-teal-300/80 uppercase">
                        <Glyph name={node.glyph} className="h-3.5 w-3.5" />
                        {node.label}
                      </span>
                      <span className="font-mono text-[9px] text-[var(--ink-mute)]">0{index + 1}</span>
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
       *  CHAPTER 03 — MONOLITH
       * ---------------------------------------------------------------- */}
      <Chapter index={3} id="ecosystem" label="Ecosystem" className="space-chapter space-chapter--ecosystem">
        <Section>
          <SectionHead index="03" eyebrow={h.ecosystem.eyebrow} title={h.ecosystem.title} subtitle={h.ecosystem.subtitle} />

          <Reveal y={40} className="mt-14">
            <div
              data-testid="ecosystem-tecnoindicator"
              className="glass relative overflow-hidden rounded-[2.2rem] p-6 sm:p-10 lg:p-12 space-product"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_85%_10%,rgba(45,212,191,0.16),transparent_70%)]" />
              <div className="relative grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
                <div>
                  <div className="flex items-center gap-3">
                    <TecnoLogo className="h-14 w-14" />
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
            </div>
          </Reveal>
        </Section>
      </Chapter>

      {/* ---------------------------------------------------------------- *
       *  CHAPTER 04 — NEURAL
       * ---------------------------------------------------------------- */}
      <Chapter index={4} id="ai-core" label="Neural" className="space-chapter space-chapter--ai">
        <Section>
          <SectionHead index="04" eyebrow={h.ai.eyebrow} title={h.ai.title} subtitle={h.ai.subtitle} />

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.ai.features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.06} y={28}>
                <TiltCard max={8} className="glass h-full rounded-3xl p-6">
                  <div className="tilt-inner">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={AI_GLYPHS[index]} className="h-5 w-5" />
                    </span>
                    <h3 className="mt-6 text-[1.05rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                    <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal y={36} className="mt-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-teal-400/20 bg-[#04110f]/85 p-7 sm:p-10 space-ai-flow">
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
       *  CHAPTER 05 — PORTAL
       * ---------------------------------------------------------------- */}
      <Chapter index={5} id="contact" label="Contact">
        <Section className="pt-8 sm:pt-10">
          <div className="relative overflow-hidden rounded-[2.4rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.28),rgba(4,17,15,0.9)_45%,rgba(7,26,31,0.95))] px-6 py-16 text-center sm:px-14 sm:py-24 space-portal">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.3),transparent_70%)]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />

            <Reveal y={14}>
              <span className="font-mono text-[10px] tracking-[0.34em] text-teal-300/80 uppercase">05 / portal</span>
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
