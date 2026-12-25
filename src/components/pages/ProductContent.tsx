"use client";

import { useState } from "react";
import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { Chip, MagneticButton, PageHero, Section, SectionHead } from "../ui";
import { Chapter, Reveal, SplitText, TiltCard } from "../fx/motion";
import { Glyph } from "../Glyphs";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";

const FEATURE_GLYPHS = ["target", "columns", "globe", "sliders", "globe", "brain", "arrowUpRight", "unlock"];
const AUDIENCE_GLYPHS = ["truck", "box", "briefcase", "factory", "chart", "rocket"];

const SERIES = {
  min: { color: "#5eead4", path: "M0 62 L30 58 L60 60 L90 50 L120 54 L150 44 L180 46 L210 36 L240 30" },
  avg: { color: "#2dd4bf", path: "M0 68 L30 66 L60 62 L90 56 L120 58 L150 50 L180 48 L210 42 L240 38" },
  max: { color: "#fb7185", path: "M0 74 L30 72 L60 70 L90 66 L120 62 L150 60 L180 54 L210 52 L240 46" },
} as const;

type Scenario = keyof typeof SERIES;

function ScenarioChart({ labels }: { labels: { avg: string; min: string; max: string } }) {
  const [active, setActive] = useState<Scenario>("avg");
  const scenarios: { key: Scenario; label: string }[] = [
    { key: "avg", label: labels.avg },
    { key: "min", label: labels.min },
    { key: "max", label: labels.max },
  ];

  return (
    <div className="relative overflow-hidden rounded-[1.8rem] border border-teal-400/20 bg-[#04110f]/90 p-5 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(45,212,191,0.18),transparent_70%)]" />
      <div className="relative flex items-center justify-between">
        <p className="font-mono text-[10px] tracking-[0.2em] text-teal-200/80 uppercase">1Y — 10Y horizon</p>
        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> live
        </span>
      </div>

      <div className="relative mt-4">
        <svg viewBox="0 0 240 90" className="h-44 w-full" aria-hidden="true">
          {[20, 40, 60, 80].map((y) => (
            <line key={y} x1="0" y1={y} x2="240" y2={y} stroke="rgba(45,212,191,0.12)" strokeWidth="0.6" />
          ))}
          {(Object.keys(SERIES) as Scenario[]).map((key) => (
            <path
              key={key}
              d={SERIES[key].path}
              fill="none"
              stroke={SERIES[key].color}
              strokeWidth={active === key ? 2.6 : 1.2}
              strokeLinecap="round"
              opacity={active === key ? 1 : 0.32}
              style={{ transition: "opacity 400ms ease, stroke-width 400ms ease" }}
            />
          ))}
          {active === "avg" &&
            [0, 30, 60, 90, 120, 150, 180, 210, 240].map((x, i) => (
              <circle key={x} cx={x} cy={68 - i * 3.4} r="2" fill="#2dd4bf" />
            ))}
        </svg>
      </div>

      <div className="relative mt-4 flex flex-wrap gap-2">
        {scenarios.map((scenario) => (
          <button
            key={scenario.key}
            type="button"
            onClick={() => setActive(scenario.key)}
            aria-pressed={active === scenario.key}
            className={`rounded-full border px-3 py-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition ${
              active === scenario.key
                ? "border-teal-300/60 bg-teal-300/15 text-teal-100"
                : "border-white/12 text-white/50 hover:border-teal-300/40 hover:text-white/80"
            }`}
          >
            {scenario.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ActionButtons({ center = false }: { center?: boolean }) {
  const { t } = useApp();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
      <MagneticButton href={TECNO_URL} external testId="try-now" className="!px-6 !py-3.5">
        {t.common.tryNow}
        <ExternalIcon className="h-4 w-4" />
      </MagneticButton>
      <MagneticButton
        href={TECNO_GITHUB}
        external
        variant="ghost"
        ariaLabel={t.common.viewGithub}
        testId="tecno-github"
        className="!px-5 !py-3.5"
      >
        <GithubIcon className="h-4 w-4" />
        {t.common.viewGithub}
      </MagneticButton>
    </div>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;

  return (
    <div className="relative">
      <PageHero index="P1" eyebrow={`${t.nav.flagship} · LoBot LLC`} title="TecnoIndicator" subtitle={p.tagline}>
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
          <div>
            <div className="flex items-center gap-3">
              <TecnoLogo className="h-16 w-16" />
              <p className="max-w-xl text-[0.98rem] leading-relaxed text-[var(--ink-soft)]">{p.intro}</p>
            </div>
            <div className="mt-7">
              <ActionButtons />
            </div>
          </div>
          <ScenarioChart labels={{ avg: "Avg", min: "Min", max: "Max" }} />
        </div>
      </PageHero>

      <Chapter index={1} id="problem" label="Problem">
        <Section>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="self-start lg:sticky lg:top-28">
              <SectionHead index="01" title={p.problem.title} subtitle={p.problem.lead} />
            </div>
            <ol className="space-y-3">
              {p.problem.items.map((item, index) => (
                <Reveal key={index} delay={index * 0.05}>
                  <li className="glass flex gap-5 rounded-2xl p-5 sm:p-6">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-rose-300/80">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-[0.94rem] leading-relaxed text-[var(--ink-soft)]">{item}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="features" label="Features">
        <Section>
          <SectionHead index="02" title={p.features.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.features.items.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.05} y={30}>
                <TiltCard max={8} className="glass h-full rounded-3xl p-6">
                  <div className="tilt-inner">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={FEATURE_GLYPHS[index]} className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="mt-5 text-[0.98rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                    <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={3} id="why" label="Comparison">
        <Section>
          <SectionHead index="03" title={p.better.title} subtitle={p.better.lead} />
          <div className="mt-12 overflow-x-auto rounded-3xl border border-[var(--edge)]">
            <div className="min-w-[680px]">
            <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-px bg-[var(--edge)] font-mono text-[10px] tracking-[0.16em] uppercase">
              <div className="bg-[color-mix(in_oklab,var(--page)_88%,transparent)] px-4 py-3 text-[var(--ink-mute)] sm:px-6">
                {p.better.headers.capability}
              </div>
              <div className="flex items-center gap-2 bg-teal-400/[0.12] px-4 py-3 text-teal-300 sm:px-6">
                <TecnoLogo className="h-4 w-4" />
                {p.better.headers.us}
              </div>
              <div className="bg-[color-mix(in_oklab,var(--page)_88%,transparent)] px-4 py-3 text-[var(--ink-mute)] sm:px-6">
                {p.better.headers.them}
              </div>
            </div>
            <div className="divide-y divide-[var(--edge)]">
              {p.better.rows.map((row, index) => (
                <Reveal key={row.label} delay={index * 0.03} y={16}>
                  <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-px bg-[var(--edge)] text-[0.86rem]">
                    <div className="bg-[color-mix(in_oklab,var(--page)_92%,transparent)] px-4 py-4 font-semibold text-[var(--ink)] sm:px-6">
                      {row.label}
                    </div>
                    <div className="flex items-start gap-2 bg-teal-400/[0.06] px-4 py-4 text-[var(--ink)] sm:px-6">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {row.us}
                    </div>
                    <div className="flex items-start gap-2 bg-[color-mix(in_oklab,var(--page)_92%,transparent)] px-4 py-4 text-[var(--ink-mute)] sm:px-6">
                      <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/70" />
                      {row.them}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            </div>
          </div>
        </Section>
      </Chapter>

      <Chapter index={4} id="audience" label="Audience">
        <Section>
          <SectionHead index="04" title={p.audience.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.audience.items.map((audience, index) => (
              <Reveal key={audience.title} delay={index * 0.05}>
                <TiltCard max={6} className="glass flex h-full gap-4 rounded-2xl p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                    <Glyph name={AUDIENCE_GLYPHS[index]} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-[var(--ink)]">{audience.title}</h3>
                    <p className="mt-1.5 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{audience.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={5} id="cta" label="Launch">
        <Section className="pt-0">
          <div className="relative overflow-hidden rounded-[2.2rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.26),rgba(4,17,15,0.92)_50%,rgba(7,26,31,0.96))] px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.28),transparent_70%)]" />
            <TecnoLogo className="relative mx-auto h-14 w-14" />
            <SplitText as="h2" text={p.cta.title} className="display-lg relative mx-auto mt-6 max-w-3xl text-white" />
            <Reveal delay={0.1}>
              <p className="relative mx-auto mt-5 max-w-xl text-[0.98rem] leading-relaxed text-teal-50/70">{p.cta.subtitle}</p>
            </Reveal>
            <Reveal delay={0.18} className="relative mt-9 flex flex-wrap items-center justify-center gap-2">
              <Chip className="!border-teal-300/30 !text-teal-100/80">MIT license</Chip>
              <Chip className="!border-teal-300/30 !text-teal-100/80">No sign-up</Chip>
              <Chip className="!border-teal-300/30 !text-teal-100/80">1–10Y horizon</Chip>
            </Reveal>
            <div className="relative mt-8 flex justify-center">
              <ActionButtons center />
            </div>
          </div>
        </Section>
      </Chapter>
    </div>
  );
}
