"use client";

import { useApp } from "../Providers";
import { NumberBadge, PageHero, Section, SectionHead } from "../ui";
import { Chapter, Reveal, TiltCard } from "../fx/motion";
import { Glyph } from "../Glyphs";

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
                <TiltCard max={7} className="glass h-full rounded-2xl p-6">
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
          <div className="mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-2">
            {[p.applicants.firstRound, p.applicants.secondRound].map((round, roundIndex) => (
              <Reveal key={round.title} delay={roundIndex * 0.08}>
                <div className="glass h-full rounded-[1.6rem] p-6 sm:p-7">
                  <p className="font-mono text-[10px] tracking-[0.24em] text-teal-300/80 uppercase">
                    Round {String(roundIndex + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">{round.title}</h3>
                  <ol className="mt-6 space-y-4">
                    {round.items.map((item, index) => (
                      <li key={index} className="flex gap-3.5 border-b border-[var(--edge)] pb-4 last:border-0 last:pb-0">
                        <NumberBadge n={index + 1} />
                        <p className="pt-1 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{item}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>
    </div>
  );
}
