"use client";

import { useApp } from "../Providers";
import { PageHero, Section, SectionHead } from "../ui";
import { Chapter, Reveal, TiltCard } from "../fx/motion";
import { Glyph } from "../Glyphs";
import { ApplicantsExplorer } from "../policy/ApplicantsExplorer";

const RULE_GLYPHS = ["handshake", "check", "nosmoke", "shield", "lock", "whisper", "party"];

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;

  return (
    <div className="relative">
      <PageHero index="P1" eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <Chapter index={1} id="employees" label="Employees">
        <Section className="pt-4">
          <SectionHead index="01" title={p.employees.title} subtitle={p.employees.subtitle} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.employees.items.map((rule, index) => (
              <Reveal key={rule.title} delay={index * 0.05} y={28}>
                <TiltCard max={7} className="glass hud-frame h-full rounded-2xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={RULE_GLYPHS[index % RULE_GLYPHS.length]} className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.24em] text-[var(--ink-mute)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[1rem] font-semibold text-[var(--ink)]">
                    <span className="text-teal-300/70">{index + 1}.</span> {rule.title}
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{rule.desc}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="applicants" label="Applicants">
        <Section>
          <SectionHead index="02" title={p.applicants.title} subtitle={p.applicants.subtitle} />
          <ApplicantsExplorer />
        </Section>
      </Chapter>
    </div>
  );
}
