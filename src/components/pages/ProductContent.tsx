"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { Chip, MagneticButton, PageHero, Section, SectionHead } from "../ui";
import { Chapter, Reveal, SplitText } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { CoreProblemMap } from "../product/CoreProblemMap";
import { Glyph } from "../Glyphs";
import { LiveObject } from "../live/LiveObject";
import { ZoneTag } from "../world/ZoneInstruments";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";
import { CHART_H, CHART_W, SCENARIOS, SCENARIO_COLORS, buildChart, type Scenario } from "@/lib/forecast";
import { clearZonePairings, refreshZonePairings, setZoneSectionPairings } from "@/lib/zone-pairing";

const FEATURE_GLYPHS = ["target", "columns", "globe", "sliders", "globe", "brain", "arrowUpRight", "unlock"];
const AUDIENCE_GLYPHS = ["truck", "box", "briefcase", "factory", "chart", "rocket"];

const CHART = buildChart();

function ScenarioChart({
  labels,
  hint,
}: {
  labels: { avg: string; min: string; max: string };
  hint: string;
}) {
  const [active, setActive] = useState<Scenario>("avg");
  // Button order mirrors the chart stack (highest forecast on top) so the
  // top button always means the top line — Min can never read as Max.
  const scenarios: { key: Scenario; label: string }[] = [
    { key: "max", label: labels.max },
    { key: "avg", label: labels.avg },
    { key: "min", label: labels.min },
  ];

  return (
    <FloatPanel
      max={4}
      lift={12}
      tether
      className="hud-frame relative overflow-hidden rounded-[1.8rem] border border-teal-400/20 bg-[#04110f]/78 p-5 text-white shadow-[0_30px_80px_-40px_rgba(13,148,136,0.8)] backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(45,212,191,0.18),transparent_70%)]" />
      <div className="relative flex items-center justify-between">
        <p className="font-mono text-[10px] tracking-[0.2em] text-teal-200/80 uppercase">1Y — 10Y horizon · USD</p>
        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-teal-300 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> live
        </span>
      </div>

      <div className="relative mt-4">
        <svg viewBox="0 0 240 90" className="h-44 w-full" aria-hidden="true">
          {[20, 40, 60, 80].map((y) => (
            <line key={y} x1="0" y1={y} x2="240" y2={y} stroke="rgba(45,212,191,0.12)" strokeWidth="0.6" />
          ))}
          {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
            <path
              key={key}
              d={CHART.paths[key]}
              fill="none"
              stroke={SCENARIO_COLORS[key]}
              strokeWidth={active === key ? 2.6 : 1}
              strokeLinecap="round"
              opacity={active === key ? 1 : 0.18}
              style={{ transition: "opacity 400ms ease, stroke-width 400ms ease" }}
            />
          ))}
          {/* Markers follow the selected line instead of a hardcoded average. */}
          {CHART.points[active].map((point) => (
            <circle key={point.x} cx={point.x} cy={point.y} r="2" fill={SCENARIO_COLORS[active]} />
          ))}
          {/* Name every line at its right end with its 10-year value, so the
              top line is provably the highest forecast and Min can never read
              as Max. */}
          {(Object.keys(SCENARIOS) as Scenario[]).map((key) => {
            const points = CHART.points[key];
            const end = points[points.length - 1];
            const value = SCENARIOS[key][SCENARIOS[key].length - 1];
            return (
              <text
                key={`tag-${key}`}
                x={CHART_W - 1}
                y={Math.max(9, end.y - 4)}
                textAnchor="end"
                fontSize="7"
                letterSpacing="0.9"
                fill={SCENARIO_COLORS[key]}
                opacity={active === key ? 1 : 0.55}
                style={{ fontFamily: "var(--font-mono)", textTransform: "uppercase" }}
              >
                {labels[key]} {value.toFixed(1)}
              </text>
            );
          })}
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
      <p className="relative mt-2 font-mono text-[9px] tracking-[0.12em] text-white/35 uppercase">{hint}</p>
    </FloatPanel>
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

/** Mono zone call-sign for a paired section head (decorative, matches ZoneTag's Z-0x). */
function ZoneCallSign({ zone, name, center = false }: { zone: number; name: string; center?: boolean }) {
  return (
    <p
      className={`mb-4 flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)] uppercase ${
        center ? "justify-center" : ""
      }`}
      aria-hidden="true"
    >
      <span className="hud-dot" aria-hidden="true" />
      Z-0{zone} · {name}
    </p>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;
  const sc = t.home.showcase;
  const pathname = usePathname();

  // Explicit zone ↔ section pairings for the 3D world: the product page opens
  // at the origin (Z-00), the audience sectors sit against the fracture (Z-01),
  // the feature grid maps to the lattice (Z-02), the problem brief is tethered
  // to the monolith (Z-03, matching its ZoneTag), the comparison reads through
  // the neural net (Z-04), and the launch CTA is the portal (Z-05). The launch
  // video and the live horizon stage stay unpaired instruments. Cleared on
  // unmount so the next route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "product-hero" },
      { zone: 1, sectionId: "audience" },
      { zone: 2, sectionId: "features" },
      { zone: 3, sectionId: "problem" },
      { zone: 4, sectionId: "why" },
      { zone: 5, sectionId: "cta" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  return (
    <div className="relative">
      <div id="product-hero" data-zone="origin">
        <PageHero index="P1" eyebrow={`${t.nav.flagship} · LoBot LLC`} title="TecnoIndicator" subtitle={p.tagline}>
          <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
            <FloatPanel
              tether
              className="rounded-[1.8rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_64%,transparent)] p-6 shadow-[0_30px_84px_-48px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-7"
            >
              <ZoneCallSign zone={0} name="origin" />
              <div className="flex items-center gap-3">
                <TecnoLogo className="h-16 w-16" />
                <p className="reading-text max-w-xl text-[0.98rem] leading-relaxed text-[var(--ink-soft)]">{p.intro}</p>
              </div>
              <div className="mt-7">
                <ActionButtons />
              </div>
            </FloatPanel>
            <ScenarioChart labels={p.chart} hint={p.chart.hint} />
          </div>
        </PageHero>
      </div>

      <Section className="pt-10">
        <SectionHead index="00" title={p.launchVideo.title} subtitle={p.launchVideo.description} />
        <Reveal className="mt-10">
          <figure className="mx-auto max-w-3xl">
            <div className="hud-frame relative aspect-video w-full overflow-hidden rounded-[1.8rem] border border-teal-400/20 bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                {...({ loading: "lazy" } as Record<string, string>)}
                width={1280}
                height={720}
                className="h-full w-full"
                aria-label={p.launchVideo.label}
              >
                <source src="/video/blog/official tecnoindicator launch.mp4" type="video/mp4" />
              </video>
            </div>
          </figure>
        </Reveal>
      </Section>

      {/* Live Signal Horizon — unboxed. The stage bleeds across the shell
          width with no card or frame around it, and the mission-control
          chrome floats at its edges instead: a tick hairline on top, the
          chapter call-sign top-left, the localized drag hint bottom-centre,
          and the copy composed over the object with a reading-text halo so
          it stays legible in front of the moving horizon. The floating HUD
          chrome is pointer-transparent so the 3D nodes and their hotspot
          markers keep every click. */}
      <Section className="pt-0 min-h-[560px] sm:min-h-[640px]">
        <Reveal y={30}>
          <div className="horizon-stage relative h-[70vh] min-h-[520px] w-full">
            <div className="absolute inset-0">
              <LiveObject
                variant="horizon"
                hotspots={[
                  { id: "product-oil", piece: 2, label: sc.nodeOil, sub: sc.nodeOilSub, value: "10Y" },
                  { id: "product-power", piece: 3, label: sc.nodePower, sub: sc.nodePowerSub, value: "kWh" },
                  { id: "product-water", piece: 4, label: sc.nodeWater, sub: sc.nodeWaterSub, value: "m³" },
                  { id: "product-ai", piece: 5, label: sc.nodeAi, sub: sc.nodeAiSub, value: "8×" },
                ]}
                labels={{
                  pulse: p.problem.mapDrag,
                  reset: p.problem.mapReset,
                  hint: p.problem.mapHint,
                }}
              />
            </div>

            {/* floating HUD chrome at the edges of the stage (never a frame) */}
            <span className="hud-strip pointer-events-none absolute inset-x-5 top-4 sm:inset-x-9" aria-hidden="true" />
            <p
              className="pointer-events-none absolute top-12 left-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-teal-300 uppercase sm:left-9"
              aria-hidden="true"
            >
              <span className="hud-dot" aria-hidden="true" />
              04 / live core
            </p>
            <p
              className="reading-text pointer-events-none absolute bottom-14 left-1/2 w-full max-w-md -translate-x-1/2 text-center font-mono text-[10px] tracking-[0.14em] text-[var(--ink-mute)] uppercase"
              aria-hidden="true"
            >
              {p.problem.mapHint}
            </p>

            {/* copy composed over the live object, haloed for contrast */}
            <div className="transmission pointer-events-none absolute top-1/2 left-5 max-w-md -translate-y-1/2 pl-5 sm:left-9">
              <h2 className="reading-text display-md text-[var(--ink)]">{p.features.title}</h2>
              <p className="reading-text mt-4 text-[0.96rem] leading-relaxed text-[var(--ink-soft)]">{p.tagline}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {p.features.items.slice(0, 3).map((feature) => (
                  <li
                    key={feature.title}
                    className="rounded-full border border-teal-400/25 bg-[var(--page)]/55 px-3 py-1.5 font-mono text-[9.5px] tracking-[0.1em] text-[var(--ink-soft)] uppercase backdrop-blur-sm"
                  >
                    {feature.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Chapter index 3 == zone 3 (monolith): the engine resolves a chapter
          element to its `data-chapter` index, so the chapter number IS the
          zone number — this keeps the scroll→zone highlight and the
          zone→section navigation pointing at the same pairing. */}
      <Chapter index={3} id="problem" label="Problem">
        <Section>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <FloatPanel
              tether
              wrapperClassName="self-start lg:sticky lg:top-28"
              className="rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_64%,transparent)] p-6 shadow-[0_30px_84px_-48px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-8"
            >
              <SectionHead index="01" title={p.problem.title} subtitle={p.problem.lead} />
              {/* tether the sticky brief to the monolith zone in the live world */}
              <ZoneTag
                zone="monolith"
                label={p.problem.title}
                hint={p.problem.mapHint}
                className="mt-5 hidden lg:inline-flex"
              />
            </FloatPanel>
            <CoreProblemMap
              items={p.problem.items}
              tags={p.problem.tags}
              hubLabel={p.problem.mapLabel}
              hint={p.problem.mapHint}
              resetLabel={p.problem.mapReset}
              dragLabel={p.problem.mapDrag}
              label={p.problem.title}
            />
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="features" label="Features">
        <Section>
          <ZoneCallSign zone={2} name="lattice" />
          <SectionHead index="02" title={p.features.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.features.items.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.05} y={30}>
                <FloatPanel
                  max={8}
                  lift={20}
                  tether
                  wrapperClassName="h-full"
                  className="h-full rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_28px_80px_-46px_rgba(0,0,0,0.72)] backdrop-blur-md"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                    <Glyph name={FEATURE_GLYPHS[index]} className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-5 text-[0.98rem] font-semibold text-[var(--ink)]">{feature.title}</h3>
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">{feature.desc}</p>
                </FloatPanel>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={4} id="why" label="Comparison">
        <Section>
          <ZoneCallSign zone={4} name="neural" />
          <SectionHead index="03" title={p.better.title} subtitle={p.better.lead} />
          <FloatPanel
            max={4}
            lift={10}
            tether
            wrapperClassName="mt-12"
            className="overflow-x-auto rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] shadow-[0_30px_84px_-48px_rgba(0,0,0,0.7)] backdrop-blur-md"
          >
            <div className="min-w-[680px]">
            <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-px bg-[var(--edge)] font-mono text-[10px] tracking-[0.16em] uppercase">
              <div className="bg-[color-mix(in_oklab,var(--page)_72%,transparent)] px-4 py-3 text-[var(--ink-mute)] sm:px-6">
                {p.better.headers.capability}
              </div>
              <div className="flex items-center gap-2 bg-teal-400/[0.12] px-4 py-3 text-teal-300 sm:px-6">
                <TecnoLogo className="h-4 w-4" />
                {p.better.headers.us}
              </div>
              <div className="bg-[color-mix(in_oklab,var(--page)_72%,transparent)] px-4 py-3 text-[var(--ink-mute)] sm:px-6">
                {p.better.headers.them}
              </div>
            </div>
            <div className="divide-y divide-[var(--edge)]">
              {p.better.rows.map((row, index) => (
                <Reveal key={row.label} delay={index * 0.03} y={16}>
                  <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-px bg-[var(--edge)] text-[0.86rem]">
                    <div className="bg-[color-mix(in_oklab,var(--page)_76%,transparent)] px-4 py-4 font-semibold text-[var(--ink)] sm:px-6">
                      {row.label}
                    </div>
                    <div className="flex items-start gap-2 bg-teal-400/[0.06] px-4 py-4 text-[var(--ink)] sm:px-6">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {row.us}
                    </div>
                    <div className="flex items-start gap-2 bg-[color-mix(in_oklab,var(--page)_76%,transparent)] px-4 py-4 text-[var(--ink-mute)] sm:px-6">
                      <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/70" />
                      {row.them}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            </div>
          </FloatPanel>
        </Section>
      </Chapter>

      <Chapter index={1} id="audience" label="Audience">
        <Section>
          <ZoneCallSign zone={1} name="fracture" />
          <SectionHead index="04" title={p.audience.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.audience.items.map((audience, index) => (
              <Reveal key={audience.title} delay={index * 0.05}>
                <FloatPanel
                  tether
                  wrapperClassName="h-full"
                  className="flex h-full gap-4 rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_24px_70px_-44px_rgba(0,0,0,0.7)] backdrop-blur-md"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                    <Glyph name={AUDIENCE_GLYPHS[index]} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-[var(--ink)]">{audience.title}</h3>
                    <p className="mt-1.5 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{audience.desc}</p>
                  </div>
                </FloatPanel>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={5} id="cta" label="Launch">
        <Section className="pt-0">
          <FloatPanel
            max={4}
            lift={16}
            tether
            className="relative overflow-hidden rounded-[2.2rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.26),rgba(4,17,15,0.78)_50%,rgba(7,26,31,0.84))] px-6 py-16 text-center shadow-[0_40px_120px_-55px_rgba(13,148,136,0.8)] backdrop-blur-md sm:px-12 sm:py-20"
          >
            <div className="portal-rings" aria-hidden="true">
              <span className="portal-rings__ring portal-rings__ring--a" />
              <span className="portal-rings__ring portal-rings__ring--b" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.28),transparent_70%)]" />
            <p className="relative font-mono text-[9.5px] tracking-[0.24em] text-teal-200/70 uppercase" aria-hidden="true">
              Z-05 · portal
            </p>
            <TecnoLogo className="relative mx-auto mt-4 h-14 w-14" />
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
          </FloatPanel>
        </Section>
      </Chapter>
    </div>
  );
}
