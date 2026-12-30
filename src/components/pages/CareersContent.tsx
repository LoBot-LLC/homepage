"use client";

import { Fragment, useState } from "react";
import { useApp } from "../Providers";
import { ArrowRight, MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { ActionLink, NumberBadge, PageHero, Reveal, Section, SectionHead } from "../ui";
import { Glyph } from "../Glyphs";
import { COMPANY_EMAIL } from "@/lib/site";

const BELIEVE_GLYPHS = ["handshake", "gem", "globe", "scale", "unlock", "bot"];
const OPERATE_GLYPHS = ["clock", "eye", "bolt", "sun", "flag"];

function mailto(subject: string) {
  return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

type RoleItem = { dept: string; title: string; desc: string; tracks: string[]; levels?: string[] };
type RoleCopy = { type: string; chooseLevel: string; chooseOne: string; apply: string };

function RoleCard({ role, copy }: { role: RoleItem; copy: RoleCopy }) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const buildSubject = () => [`Application: ${role.title}`, selectedLevel, selectedTrack].filter(Boolean).join(" · ");
  const pill = (active: boolean) => active ? "is-selected" : "";
  return (
    <article className="role-card">
      <div>
        <span className="role-card__type">{copy.type}</span><h3>{role.title}</h3><p>{role.desc}</p>
        {role.levels && role.levels.length > 0 ? <div className="role-card__options"><span className="sr-only">{copy.chooseLevel}</span>{role.levels.map((level) => <button key={level} type="button" aria-pressed={selectedLevel === level} className={pill(selectedLevel === level)} onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}>{level}</button>)}</div> : null}
        {role.tracks.length > 0 ? <div className="role-card__options"><span className="sr-only">{copy.chooseOne}</span>{role.tracks.map((track) => <button key={track} type="button" aria-pressed={selectedTrack === track} className={pill(selectedTrack === track)} onClick={() => setSelectedTrack(selectedTrack === track ? null : track)}>{track}</button>)}</div> : null}
      </div>
      <a href={mailto(buildSubject())} className="action action--ghost">{copy.apply}<ArrowRight className="h-4 w-4" /></a>
    </article>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;
  const groups = Object.entries(c.roles.items.reduce<Record<string, RoleItem[]>>((acc, role) => { (acc[role.dept] ||= []).push(role); return acc; }, {}));
  return (
    <div className="careers-page">
      <PageHero index="C1" eyebrow={c.eyebrow} title={c.title} subtitle={c.message}><ActionLink href="#apply">{c.cta.title}<ArrowRight className="h-4 w-4" /></ActionLink></PageHero>
      <Section id="believe">
        <SectionHead index="01" title={c.believe.title} />
        <div className="card-grid beliefs-grid">{c.believe.items.map((belief, index) => <Reveal key={belief.title} delay={index * 0.04}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={BELIEVE_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{belief.title}</h3><p>{belief.desc}</p></article></Reveal>)}</div>
      </Section>
      <Section id="operate">
        <SectionHead index="02" title={c.operate.title} />
        <div className="card-grid operating-grid">{c.operate.items.map((item, index) => <Reveal key={item.title} delay={index * 0.04}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={OPERATE_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{item.title}</h3><p>{item.desc}</p></article></Reveal>)}</div>
      </Section>
      <Section id="roles">
        <SectionHead index="03" title={c.roles.title} subtitle={c.roles.subtitle} />
        <div className="role-groups">{groups.map(([dept, roles]) => <Fragment key={dept}><div className="role-group"><div className="role-group__head"><h3>{dept}</h3><span>{roles.length}</span></div><div className="role-list">{roles.map((role) => <RoleCard key={role.title} role={role} copy={c.roles} />)}</div></div></Fragment>)}</div>
      </Section>
      <Section id="hiring">
        <SectionHead index="04" title={c.hiring.title} />
        <div className="hiring-grid">{c.hiring.steps.map((step, index) => <Reveal key={step.title} delay={index * 0.06}><article className="hiring-card panel"><NumberBadge n={index + 1} /><h3>{step.title}</h3><p>{step.desc}</p></article></Reveal>)}</div>
      </Section>
      <Section id="apply">
        <Reveal className="apply-panel">
          <h2>{c.cta.title}</h2><p>{c.cta.subtitle}</p>
          <div className="apply-panel__email"><span data-testid="careers-email"><MailIcon className="h-4 w-4 accent" />{COMPANY_EMAIL}</span><CopyButton /><a href={mailto("Application: [Role]")} className="action action--primary">{c.cta.button}<ArrowRight className="h-4 w-4" /></a></div>
        </Reveal>
      </Section>
    </div>
  );
}
