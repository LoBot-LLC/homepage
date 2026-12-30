"use client";

import { useRef, useState } from "react";
import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { ActionLink, Chip, Reveal, Section, SectionHead } from "../ui";
import { Glyph } from "../Glyphs";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";
import { CHART_H, CHART_W, SCENARIOS, SCENARIO_COLORS, buildChart, type Scenario } from "@/lib/forecast";

const FEATURE_GLYPHS = ["target", "columns", "globe", "sliders", "globe", "brain", "arrowUpRight", "unlock"];
const AUDIENCE_GLYPHS = ["truck", "box", "briefcase", "factory", "chart", "rocket"];
const CHART = buildChart();

function ActionButtons({ center = false }: { center?: boolean }) {
  const { t } = useApp();
  return (
    <div className={`product-hero__buttons ${center ? "product-cta__actions" : ""}`.trim()}>
      <ActionLink href={TECNO_URL} external testId="try-now">{t.common.tryNow}<ExternalIcon className="h-4 w-4" /></ActionLink>
      <ActionLink href={TECNO_GITHUB} external variant="ghost" testId="tecno-github" ariaLabel={t.common.viewGithub}><GithubIcon className="h-4 w-4" />{t.common.viewGithub}</ActionLink>
    </div>
  );
}

function ScenarioChart({ labels, hint }: { labels: { avg: string; min: string; max: string }; hint: string }) {
  const [active, setActive] = useState<Scenario>("avg");
  const scenarios: { key: Scenario; label: string }[] = [
    { key: "max", label: labels.max },
    { key: "avg", label: labels.avg },
    { key: "min", label: labels.min },
  ];
  return (
    <div className="scenario-chart" data-testid="scenario-chart">
      <div className="scenario-chart__top"><span>1Y — 10Y horizon · USD</span><span className="scenario-chart__live">{labels.avg}</span></div>
      <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} role="img" aria-label={hint}>
        {[20, 40, 60, 80].map((y) => <line key={y} x1="0" y1={y} x2={CHART_W} y2={y} className="chart-grid" />)}
        {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
          <path key={key} d={CHART.paths[key]} className="chart-line" stroke={SCENARIO_COLORS[key]} strokeWidth={active === key ? 2.6 : 1} opacity={active === key ? 1 : 0.18} />
        ))}
        {CHART.points[active].map((point) => <circle key={point.x} cx={point.x} cy={point.y} r="2" fill={SCENARIO_COLORS[active]} />)}
        {(Object.keys(SCENARIOS) as Scenario[]).map((key) => {
          const points = CHART.points[key];
          const end = points[points.length - 1];
          const value = SCENARIOS[key][SCENARIOS[key].length - 1];
          return <text key={`tag-${key}`} x={CHART_W - 1} y={Math.max(9, end.y - 4)} textAnchor="end" className="chart-labels" fill={SCENARIO_COLORS[key]} opacity={active === key ? 1 : 0.55}>{labels[key]} {value.toFixed(1)}</text>;
        })}
      </svg>
      <div className="scenario-chart__buttons">
        {scenarios.map((scenario) => <button key={scenario.key} type="button" onClick={() => setActive(scenario.key)} aria-pressed={active === scenario.key}>{scenario.label}</button>)}
      </div>
      <p className="scenario-chart__hint">{hint}</p>
      <table className="sr-only"><caption>{hint}</caption><thead><tr><th>Scenario</th><th>10-year value</th></tr></thead><tbody>{(Object.keys(SCENARIOS) as Scenario[]).map((key) => <tr key={key}><th>{labels[key]}</th><td>{SCENARIOS[key][SCENARIOS[key].length - 1].toFixed(1)} USD</td></tr>)}</tbody></table>
    </div>
  );
}

function ProblemExplorer({ items, tags, hubLabel, hint, resetLabel, dragLabel }: { items: string[]; tags: string[]; hubLabel: string; hint: string; resetLabel: string; dragLabel: string }) {
  const [focused, setFocused] = useState<number | null>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const focusLabel = focused !== null ? tags[focused] : hubLabel;
  const reset = () => { setFocused(null); if (orbit.current) orbit.current.style.transform = ""; start.current = null; };
  return (
    <div className="problem-explorer" data-coremap onKeyDown={(event) => event.key === "Escape" && reset()}>
      <div className="problem-explorer__bar"><span>{focusLabel}</span><button type="button" data-coremap-reset data-visible={focused !== null} onClick={reset}>{resetLabel}</button></div>
      <div className="problem-orbit" ref={orbit} onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (!start.current || !orbit.current) return; orbit.current.style.transform = `rotate(${(event.clientX - start.current.x) * 0.15}deg)`; }} onPointerUp={() => { start.current = null; }} onPointerCancel={() => { start.current = null; }}>
        <div className="problem-orbit__hub"><span>{hubLabel}</span><strong>{focusLabel}</strong></div>
        <div className="problem-orbit__nodes">{items.map((item, index) => <button type="button" key={item} data-coremap-card={index} aria-pressed={focused === index} onClick={() => setFocused(focused === index ? null : index)}><span className="coremap__text">{item}</span><small>{tags[index]}</small></button>)}</div>
      </div>
      <p className="problem-explorer__hint">{hint} {dragLabel}</p>
    </div>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;
  return (
    <div className="product-page">
      <section className="page-hero product-hero">
        <div className="shell page-hero__grid product-hero__grid">
          <div className="page-hero__copy" data-space-reveal>
            <div className="hero-kicker"><span className="hero-kicker__index">P1</span><span>{t.nav.flagship} · LoBot LLC</span><span className="hero-kicker__line" /></div>
            <h1 className="page-hero__title">TecnoIndicator</h1>
            <p className="page-hero__subtitle">{p.tagline}</p>
            <div className="product-hero__intro"><TecnoLogo className="h-12 w-12" /><p>{p.intro}</p></div>
            <ActionButtons />
          </div>
          <Reveal delay={0.1}><ScenarioChart labels={p.chart} hint={p.chart.hint} /></Reveal>
        </div>
      </section>

      <Section>
        <SectionHead index="00" title={p.launchVideo.title} subtitle={p.launchVideo.description} />
        <Reveal><figure className="launch-video"><video controls playsInline preload="metadata" {...({ loading: "lazy" } as Record<string, string>)} width={1280} height={720} aria-label={p.launchVideo.label}><source src="/video/blog/official tecnoindicator launch.mp4" type="video/mp4" /></video><figcaption>{p.launchVideo.title}</figcaption></figure></Reveal>
      </Section>

      <Section id="problem">
        <div className="problem-layout">
          <SectionHead index="01" title={p.problem.title} subtitle={p.problem.lead} />
          <Reveal><ProblemExplorer items={p.problem.items} tags={p.problem.tags} hubLabel={p.problem.mapLabel} hint={p.problem.mapHint} resetLabel={p.problem.mapReset} dragLabel={p.problem.mapDrag} /><div className="problem-tags">{p.problem.tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}</div></Reveal>
        </div>
      </Section>

      <Section id="features">
        <SectionHead index="02" title={p.features.title} />
        <div className="card-grid feature-grid">{p.features.items.map((feature, index) => <Reveal key={feature.title} delay={index * 0.04}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={FEATURE_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{feature.title}</h3><p>{feature.desc}</p></article></Reveal>)}</div>
      </Section>

      <Section id="why">
        <SectionHead index="03" title={p.better.title} subtitle={p.better.lead} />
        <Reveal><div className="comparison-wrap"><div className="comparison-table"><div className="comparison-table__row comparison-table__row--head"><div>{p.better.headers.capability}</div><div><TecnoLogo className="h-4 w-4" />{p.better.headers.us}</div><div>{p.better.headers.them}</div></div>{p.better.rows.map((row) => <div className="comparison-table__row" key={row.label}><div>{row.label}</div><div><CheckIcon className="h-4 w-4 accent" />{row.us}</div><div><CloseIcon className="h-4 w-4" />{row.them}</div></div>)}</div></div></Reveal>
      </Section>

      <Section id="audience">
        <SectionHead index="04" title={p.audience.title} />
        <div className="card-grid audience-grid">{p.audience.items.map((audience, index) => <Reveal key={audience.title} delay={index * 0.04}><article className="space-card audience-card"><Glyph name={AUDIENCE_GLYPHS[index]} className="h-5 w-5" /><div><h3>{audience.title}</h3><p>{audience.desc}</p></div></article></Reveal>)}</div>
      </Section>

      <Section id="cta">
        <Reveal className="product-cta panel">
          <TecnoLogo className="h-14 w-14 mx-auto" /><h2>{p.cta.title}</h2><p>{p.cta.subtitle}</p><div className="product-cta__actions"><Chip>MIT license</Chip><Chip>No sign-up</Chip><Chip>1–10Y horizon</Chip></div><ActionButtons center />
        </Reveal>
      </Section>
    </div>
  );
}
