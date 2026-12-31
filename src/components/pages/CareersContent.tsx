"use client";

import { Fragment, useState } from "react";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { MagneticButton, NumberBadge, PageHero, Section, SectionHead } from "../ui";
import { Chapter, Reveal, TiltCard } from "../fx/motion";
import { Glyph } from "../Glyphs";
import { COMPANY_EMAIL } from "@/lib/site";

const BELIEVE_GLYPHS = ["handshake", "gem", "globe", "scale", "unlock", "bot"];
const OPERATE_GLYPHS = ["clock", "eye", "bolt", "sun", "flag"];

function mailto(subject: string) {
  return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

type RoleItem = {
  dept: string;
  title: string;
  desc: string;
  tracks: string[];
  levels?: string[];
};

type RoleCopy = {
  type: string;
  chooseLevel: string;
  chooseOne: string;
  apply: string;
};

function RoleCard({ role, copy }: { role: RoleItem; copy: RoleCopy }) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  const buildSubject = () => {
    const parts = [`Application: ${role.title}`];
    if (selectedLevel) parts.push(selectedLevel);
    if (selectedTrack) parts.push(selectedTrack);
    return parts.join(" · ");
  };

  const pill = (active: boolean) =>
    `rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition ${
      active
        ? "border-teal-300/60 bg-teal-400/15 text-teal-200"
        : "border-[var(--edge)] text-[var(--ink-mute)] hover:border-teal-400/40 hover:text-[var(--ink)]"
    }`;

  return (
    <div className="group glass hud-frame relative overflow-hidden rounded-2xl p-5 transition duration-500 hover:border-teal-400/35 sm:p-6">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="inline-flex rounded-full border border-[var(--edge)] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.16em] text-[var(--ink-mute)] uppercase">
            {copy.type}
          </span>
          <h3 className="mt-2.5 text-lg font-semibold text-[var(--ink)]">{role.title}</h3>
          <p className="mt-1 max-w-xl text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{role.desc}</p>

          {role.levels && role.levels.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--ink-mute)] uppercase">{copy.chooseLevel}</span>
              {role.levels.map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={selectedLevel === level}
                  onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                  className={pill(selectedLevel === level)}
                >
                  {level}
                </button>
              ))}
            </div>
          )}

          {role.tracks.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--ink-mute)] uppercase">{copy.chooseOne}</span>
              {role.tracks.map((track) => (
                <button
                  key={track}
                  type="button"
                  aria-pressed={selectedTrack === track}
                  onClick={() => setSelectedTrack(selectedTrack === track ? null : track)}
                  className={pill(selectedTrack === track)}
                >
                  {track}
                </button>
              ))}
            </div>
          )}
        </div>

        <MagneticButton href={mailto(buildSubject())} variant="ghost" className="shrink-0 !px-5 !py-2.5 !text-[12.5px]">
          {copy.apply}
        </MagneticButton>
      </div>
    </div>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;

  return (
    <div className="relative">
      <PageHero index="C1" eyebrow={c.eyebrow} title={c.title} subtitle={c.message}>
        <MagneticButton href="#apply" className="!px-6 !py-3.5">
          {c.cta.title}
        </MagneticButton>
      </PageHero>

      <Chapter index={1} id="believe" label="Beliefs">
        <Section className="pt-4">
          <SectionHead index="01" title={c.believe.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.believe.items.map((belief, index) => (
              <Reveal key={belief.title} delay={index * 0.05} y={28}>
                <TiltCard max={7} className="glass transmission h-full rounded-2xl p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                    <Glyph name={BELIEVE_GLYPHS[index]} className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-5 font-semibold text-[var(--ink)]">{belief.title}</h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{belief.desc}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="operate" label="Operating">
        <Section>
          <SectionHead index="02" title={c.operate.title} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {c.operate.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="glass group h-full rounded-2xl p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-teal-400/25 bg-teal-400/10 text-teal-300">
                    <Glyph name={OPERATE_GLYPHS[index]} className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 text-[0.95rem] font-semibold text-[var(--ink)]">{item.title}</h3>
                  <p className="mt-1.5 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={3} id="roles" label="Roles">
        <Section>
          <SectionHead index="03" title={c.roles.title} subtitle={c.roles.subtitle} />
          <div className="mx-auto mt-14 max-w-4xl space-y-12">
            {Object.entries(
              c.roles.items.reduce<Record<string, RoleItem[]>>((acc, role) => {
                (acc[role.dept] ||= []).push(role);
                return acc;
              }, {}),
            ).map(([dept, roles]) => (
              <Fragment key={dept}>
                <div>
                  <div className="mb-5 flex items-center gap-3">
                    <span className="hud-dot" aria-hidden="true" />
                    <h3 className="font-mono text-[11px] tracking-[0.26em] text-teal-300/90 uppercase">{dept}</h3>
                    <span className="h-px flex-1 bg-[var(--edge)]" aria-hidden="true" />
                    <span className="font-mono text-[10px] text-[var(--ink-mute)]">{roles.length}</span>
                  </div>
                  <div className="space-y-3">
                    {roles.map((role) => (
                      <RoleCard key={role.title} role={role} copy={c.roles} />
                    ))}
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={4} id="hiring" label="Hiring">
        <Section>
          <SectionHead index="04" title={c.hiring.title} />
          <div className="mx-auto mt-14 grid max-w-4xl gap-4 md:grid-cols-2">
            {c.hiring.steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08}>
                <div className="glass transmission h-full rounded-2xl p-7">
                  <NumberBadge n={index + 1} />
                  <h3 className="mt-5 text-lg font-semibold text-[var(--ink)]">{step.title}</h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={5} id="apply" label="Apply">
        <Section className="pt-0">
          <div className="relative overflow-hidden rounded-[2.2rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.26),rgba(4,17,15,0.92)_50%,rgba(7,26,31,0.96))] px-6 py-16 text-center sm:px-12">
            <div className="portal-rings" aria-hidden="true">
              <span className="portal-rings__ring portal-rings__ring--a" />
              <span className="portal-rings__ring portal-rings__ring--b" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.28),transparent_70%)]" />
            <span className="hud-dot relative mb-8 inline-block" aria-hidden="true" />
            <h2 className="display-lg relative text-white">{c.cta.title}</h2>
            <p className="relative mx-auto mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-teal-50/70">{c.cta.subtitle}</p>
            <div className="relative mx-auto mt-9 flex max-w-xl flex-col items-stretch gap-2 rounded-2xl border border-white/12 bg-white/[0.06] p-2.5 sm:flex-row sm:items-center">
              <span
                data-testid="careers-email"
                className="flex flex-1 items-center gap-2 px-3 py-2 font-mono text-[13px] font-semibold text-white select-all"
              >
                <MailIcon className="h-4 w-4 text-teal-300" /> {COMPANY_EMAIL}
              </span>
              <CopyButton />
              <a href={mailto("Application: [Role]")} className="btn btn-primary !px-4 !py-2.5 !text-[12.5px]">
                {c.cta.button}
              </a>
            </div>
          </div>
        </Section>
      </Chapter>
    </div>
  );
}
