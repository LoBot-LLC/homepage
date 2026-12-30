"use client";

import { useId, useState } from "react";
import { useApp } from "@/components/Providers";
import { Reveal } from "@/components/ui";
import { Glyph } from "@/components/Glyphs";
import { ArrowRight } from "@/components/Icons";
import { COMPANY_EMAIL } from "@/lib/site";

/** A semantic, keyboard-friendly requirements explorer for every open role. */
export function ApplicantsExplorer() {
  const { t } = useApp();
  const a = t.policy.applicants;
  const [selected, setSelected] = useState(0);
  const headingId = useId();
  const role = a.roles[selected] ?? a.roles[0];
  const branches = [
    { id: "role", label: a.roleLabel, items: role.items },
    { id: "cv", label: a.cvLabel, items: a.cv },
    { id: "core", label: a.coreLabel, items: a.core },
    { id: "process", label: a.processLabel, items: a.steps.map((step) => `${step.title} — ${step.label}`) },
  ];
  return (
    <div className="applicant-shell">
      <div className="applicant-picker" data-space-reveal><h3>{a.pickLabel}</h3><p>{a.pickHint}</p></div>
      <div className="role-picker">
        {a.roles.map((item, index) => {
          const active = index === selected;
          return <button key={item.title} type="button" data-testid="policy-role" aria-pressed={active} onClick={() => setSelected(index)}><small><Glyph name={item.icon || "users"} data-glyph={item.icon} className="h-3.5 w-3.5" />{item.dept}</small><strong>{item.title}</strong><span>{item.items.length} requirements</span></button>;
        })}
      </div>
      <Reveal className="requirements-layout" delay={0.06}>
        <div className="requirements-panel" aria-live="polite">
          <div className="requirements-panel__heading"><h3 id={headingId}>{a.mapTitle}</h3><span className="space-card__icon" data-testid="policy-role-icon" data-glyph={role.icon}><Glyph name={role.icon || "users"} /></span></div>
          <p>{a.mapHint}</p>
          <div className="requirement-branches">{branches.map((branch) => <section className="requirement-branch" key={branch.id}><h4>{branch.label}</h4><ul>{branch.items.map((item) => <li key={item}>{item}</li>)}</ul></section>)}</div>
          <div className="requirements-panel__footer"><p>{a.centerLabel}: {role.title}</p><a data-testid="policy-apply" href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Application — ${role.title}`)}`} className="action action--primary">{a.applyCta}<ArrowRight className="h-4 w-4" /></a></div>
        </div>
        <div className="application-timeline"><h3>{a.timelineTitle}</h3><ol>{a.steps.map((step, index) => <li key={step.title}><span>{index + 1}</span><small>{step.label}</small><strong>{step.title}</strong><p>{step.desc}</p></li>)}</ol><p className="application-timeline__email">{COMPANY_EMAIL}</p></div>
      </Reveal>
    </div>
  );
}
