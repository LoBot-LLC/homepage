"use client";

import Link from "next/link";
import { useApp } from "../Providers";
import { ArrowRight, LoBotMark, TecnoLogo } from "../Icons";
import { EmailCopyChip } from "../CopyEmail";
import { ActionLink, Chip, Marquee, NumberBadge, Reveal, Section, SectionHead, Shell, Stat } from "../ui";
import { Glyph } from "../Glyphs";
import { OrbitalTelemetry } from "../space/OrbitalTelemetry";
import { TECNO_URL } from "@/lib/site";

const PROBLEM_GLYPHS = ["volatility", "lock", "layers", "columns"];
const SOLUTION_GLYPHS = ["horizon", "brain", "target", "globe"];
const AI_GLYPHS = ["search", "sliders", "spark", "trend"];
const TECH = ["Kilo Gateway", "TinyFish", "Playwright MCP", "Next.js", "PostgreSQL", "Three.js"];

function ForecastConsole() {
  const { t } = useApp();
  const sc = t.home.showcase;
  return (
    <div className="forecast-console" data-testid="forecast-console">
      <div className="console-top">
        <p className="console-top__title"><span className="console-dot" />{sc.cardTitle}</p>
        <span className="console-horizon">{sc.horizon}</span>
      </div>
      <div className="console-chart">
        <svg viewBox="0 0 320 150" preserveAspectRatio="none" aria-hidden="true">
          {[30, 65, 100, 135].map((y) => <line key={y} x1="0" y1={y} x2="320" y2={y} className="console-grid-line" />)}
          <path d="M0 126L40 112L80 118L120 82L160 91L200 54L240 62L280 31L320 20" className="console-line" />
          <path d="M0 137L40 128L80 131L120 111L160 116L200 91L240 94L280 72L320 58" className="console-line console-line--secondary" />
        </svg>
      </div>
      <div className="console-axis"><span>1Y</span><span>3Y</span><span>5Y</span><span>8Y</span><span>10Y</span></div>
      <div className="console-insight">
        <div className="console-insight__meta"><LoBotMark className="h-4 w-4" /><span>{sc.insightTag}</span><span>{sc.analysing}</span></div>
        <p>{sc.insightText}</p>
      </div>
      <div className="console-commodities">
        {[sc.nodeOil, sc.nodePower, sc.nodeWater].map((label, index) => <span key={label}>0{index + 1}{label}<small>{[sc.nodeOilSub, sc.nodePowerSub, sc.nodeWaterSub][index]}</small></span>)}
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
    <div className="home-page">
      <section className="home-hero">
        <Shell className="home-hero__grid">
          <div className="home-hero__copy" data-space-reveal>
            <div className="hero-kicker"><span className="hero-kicker__index">00</span><span>{h.hero.badge}</span><span className="hero-kicker__line" /></div>
            <h1 className="home-hero__title"><span>{h.hero.title1}</span><span>{h.hero.title2}</span></h1>
            <p className="home-hero__subtitle">{h.hero.subtitle}</p>
            <div className="home-hero__actions">
              <ActionLink href="/products/tecnoindicator">{h.hero.primary}<ArrowRight className="h-4 w-4" /></ActionLink>
              <ActionLink href="#contact" variant="ghost">{h.hero.secondary}</ActionLink>
            </div>
            <div className="home-stats">
              <Stat value="10Y" label={h.hero.stat1} /><Stat value="8×" label={h.hero.stat2} /><Stat value="MIT" label={h.hero.stat3} />
            </div>
          </div>
          <Reveal className="home-hero__visual" delay={0.12}><ForecastConsole /></Reveal>
        </Shell>
      </section>

      <div className="signal-strip">
        <Shell className="signal-strip__inner">
          <p><strong>{sc.bannerLead}</strong> {sc.bannerText}</p>
          <Link href="/products/tecnoindicator" className="text-link">{h.hero.primary}<ArrowRight className="h-3.5 w-3.5" /></Link>
        </Shell>
        <Marquee items={TECH} />
      </div>

      <Section id="problem">
        <div className="problem-layout">
          <SectionHead index="01" eyebrow={h.problem.eyebrow} title={h.problem.title} subtitle={h.problem.subtitle} />
          <div className="problem-list">
            {h.problem.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <article className="problem-item">
                  <span className="problem-item__number">0{index + 1}</span>
                  <div><Glyph name={PROBLEM_GLYPHS[index]} className="h-5 w-5 accent" /><h3>{item.title}</h3><p>{item.desc}</p></div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section id="solution">
        <SectionHead index="02" eyebrow={h.solution.eyebrow} title={h.solution.title} subtitle={h.solution.subtitle} />
        <div className="card-grid card-grid--2 solution-grid">
          {h.solution.items.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.05}>
              <article className="space-card">
                <div className="space-card__top"><span className="space-card__icon"><Glyph name={SOLUTION_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div>
                <h3>{item.title}</h3><p>{item.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="signal-deck">
          {[{ label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" }, { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" }, { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" }].map((node, index) => (
            <Reveal key={node.label} delay={index * 0.06}><article className="space-card"><div className="space-card__top"><span className="panel__label"><Glyph name={node.glyph} className="h-4 w-4" /> {node.label}</span><span className="space-card__index">0{index + 1}</span></div><p>{node.sub}</p></article></Reveal>
          ))}
        </div>
      </Section>

      <Section id="ecosystem">
        <SectionHead index="03" eyebrow={h.ecosystem.eyebrow} title={h.ecosystem.title} subtitle={h.ecosystem.subtitle} />
        <Reveal>
          <div className="ecosystem-panel" data-testid="ecosystem-tecnoindicator">
            <div className="ecosystem-panel__grid">
              <div>
                <div className="ecosystem-panel__product"><TecnoLogo className="h-14 w-14" /><div><h3>{product.name}</h3><p>{product.tag}</p></div><Chip>{t.common.live}</Chip></div>
                <p className="ecosystem-panel__description">{product.desc}</p>
                <div className="ecosystem-panel__tags">{[sc.row1Title, sc.row2Title, sc.insightTag].map((label) => <Chip key={label}>{label}</Chip>)}</div>
                <div className="ecosystem-panel__actions"><ActionLink href="/products/tecnoindicator">{t.common.learnMore}<ArrowRight className="h-4 w-4" /></ActionLink><ActionLink href={sc.bannerText ? "https://tecnoindicator.vercel.app/" : "/products/tecnoindicator"} external variant="ghost">{t.common.tryNow}</ActionLink></div>
              </div>
              <OrbitalTelemetry />
            </div>
          </div>
        </Reveal>
      </Section>

      <Section id="ai-core">
        <SectionHead index="04" eyebrow={h.ai.eyebrow} title={h.ai.title} subtitle={h.ai.subtitle} />
        <div className="card-grid card-grid--4">
          {h.ai.features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.05}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={AI_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{feature.title}</h3><p>{feature.desc}</p></article></Reveal>
          ))}
        </div>
        <Reveal className="ai-flow">
          <p className="ai-flow__label">{h.ai.flowTitle}</p>
          <ol className="ai-flow__steps">{h.ai.steps.map((step, index) => <li key={step.title}><NumberBadge n={index + 1} /><strong>{step.title}</strong><p>{step.desc}</p></li>)}</ol>
          <div className="ai-flow__powered"><span>{h.ai.poweredBy}</span><ul>{["Kilo Gateway", "TinyFish", "Playwright MCP", "DuckDuckGo HTTP", "Next.js"].map((tech) => <li key={tech}>{tech}</li>)}</ul></div>
        </Reveal>
      </Section>

      <Section id="contact" className="contact-section">
        <Reveal>
          <div className="contact-portal">
            <div className="hero-kicker" style={{ justifyContent: "center" }}><span className="hero-kicker__index">05</span><span>{h.cta.contact}</span></div>
            <h2>{h.cta.title}</h2><p>{h.cta.subtitle}</p>
            <div className="contact-portal__email"><EmailCopyChip /></div><p className="contact-portal__hint">{h.cta.hint}</p>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
