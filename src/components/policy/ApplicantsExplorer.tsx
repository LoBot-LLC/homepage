"use client";

import { useId, useState } from "react";
import { useApp } from "@/components/Providers";
import { Reveal } from "@/components/fx/motion";
import { RoleMindMap, roleGlyph, type MindBranch } from "./RoleMindMap";
import { Glyph } from "@/components/Glyphs";
import { COMPANY_EMAIL } from "@/lib/site";

/**
 * "For new applicants" as an explorer instead of two walls of prose.
 *
 * A visitor picks a role; the panel answers with two views of the same data —
 * a requirements mind map (what goes on the CV, split one requirement per leaf)
 * and the timeline of the process. Every string comes from i18n, so the structure
 * survives translation.
 */
export function ApplicantsExplorer() {
  const { t } = useApp();
  const a = t.policy.applicants;
  const [selected, setSelected] = useState(0);
  const headingId = useId();
  const role = a.roles[selected] ?? a.roles[0];

  // Order maps onto the map geometry (top, right, bottom, left) and onto the
  // stacked order below the lg breakpoint: the role first, then the CV, then the
  // rules everyone shares, then the process.
  const branches: MindBranch[] = [
    { id: "role", label: a.roleLabel, items: role.items },
    { id: "cv", label: a.cvLabel, items: a.cv },
    { id: "core", label: a.coreLabel, items: a.core },
    { id: "process", label: a.processLabel, items: a.steps.map((step) => `${step.title} — ${step.label}`) },
  ];

  return (
    <div className="mt-14">
      <Reveal y={18} className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="font-mono text-[11px] tracking-[0.26em] text-teal-300/90 uppercase">{a.pickLabel}</h3>
        <p className="text-[0.82rem] text-[var(--ink-mute)]">{a.pickHint}</p>
      </Reveal>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {a.roles.map((item, index) => {
          const active = index === selected;
          return (
            <Reveal key={item.title} delay={index * 0.04} y={20}>
              <button
                type="button"
                data-testid="policy-role"
                aria-pressed={active}
                onClick={() => setSelected(index)}
                className={`group flex h-full w-full cursor-pointer flex-col items-start gap-2 rounded-2xl border p-4 text-left transition duration-300 ${
                  active
                    ? "border-teal-400/55 bg-teal-400/12 shadow-[0_18px_50px_-24px_rgba(45,212,191,0.7)]"
                    : "border-[var(--edge)] bg-[var(--surface-2)] hover:-translate-y-0.5 hover:border-teal-400/35"
                }`}
              >
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">
                  <Glyph
                    name={roleGlyph(item)}
                    data-glyph={roleGlyph(item)}
                    className={`h-3.5 w-3.5 flex-none ${active ? "text-teal-300" : "text-[var(--ink-mute)]"}`}
                  />
                  {item.dept}
                </span>
                <span className={`text-[0.95rem] leading-snug font-semibold ${active ? "text-teal-200" : "text-[var(--ink)]"}`}>
                  {item.title}
                </span>
                <span className="mt-auto flex items-center gap-1.5 font-mono text-[10px] text-[var(--ink-mute)]">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-teal-400" />
                  {item.items.length}
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>

      <Reveal y={22} className="mt-5">
        <div
          aria-live="polite"
          className="grid gap-4 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,0.58fr)]"
        >
          <div className="glass rounded-[1.6rem] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id={headingId} className="text-lg font-semibold text-[var(--ink)]">
                {a.mapTitle}
              </h3>
              <span className="font-mono text-[10px] tracking-[0.2em] text-teal-300/80 uppercase">
                {role.title}
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-[0.82rem] leading-relaxed text-[var(--ink-mute)]">{a.mapHint}</p>

            <div className="mt-6">
              <RoleMindMap
                title={role.title}
                dept={role.dept}
                icon={role.icon}
                centerLabel={a.centerLabel}
                branches={branches}
                label={a.mapTitle}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--edge)] pt-5">
              <p className="text-[0.8rem] text-[var(--ink-mute)]">{a.pickHint}</p>
              <a
                data-testid="policy-apply"
                href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Application — ${role.title}`)}`}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.82rem] font-semibold"
              >
                {a.applyCta}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="glass rounded-[1.6rem] p-5 sm:p-7">
            <h3 className="text-lg font-semibold text-[var(--ink)]">{a.timelineTitle}</h3>
            <ol className="mt-6">
              {a.steps.map((step, index) => (
                <li key={step.title} className="relative pb-6 pl-9 last:pb-0">
                  {index < a.steps.length - 1 && (
                    <span aria-hidden="true" className="absolute top-7 left-[13px] h-full w-px bg-[var(--edge)]" />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 flex h-[27px] w-[27px] items-center justify-center rounded-full border border-teal-400/40 bg-teal-400/10 font-mono text-[10px] text-teal-200"
                  >
                    {index + 1}
                  </span>
                  <p className="font-mono text-[9.5px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">{step.label}</p>
                  <p className="mt-1 text-[0.92rem] font-semibold text-[var(--ink)]">{step.title}</p>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">{step.desc}</p>
                </li>
              ))}
            </ol>

            <p className="mt-6 rounded-xl border border-[var(--edge)] bg-[var(--surface-2)] p-3 font-mono text-[10px] tracking-[0.06em] break-all text-[var(--ink-mute)]">
              {COMPANY_EMAIL}
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
