"use client";

import { useApp } from "../Providers";
import { PageHero, Reveal, Section, SectionHead } from "../ui";
import { Glyph } from "../Glyphs";
import { ApplicantsExplorer } from "../policy/ApplicantsExplorer";

const RULE_GLYPHS = ["handshake", "check", "nosmoke", "shield", "lock", "whisper", "party"];

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  return (
    <div className="policy-page">
      <PageHero index="P1" eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
      <Section id="employees">
        <SectionHead index="01" title={p.employees.title} subtitle={p.employees.subtitle} />
        <div className="card-grid policy-grid">{p.employees.items.map((rule, index) => <Reveal key={rule.title} delay={index * 0.04}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={RULE_GLYPHS[index % RULE_GLYPHS.length]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{index + 1}. {rule.title}</h3><p>{rule.desc}</p></article></Reveal>)}</div>
      </Section>
      <Section id="applicants">
        <SectionHead index="02" title={p.applicants.title} subtitle={p.applicants.subtitle} />
        <ApplicantsExplorer />
      </Section>
    </div>
  );
}
