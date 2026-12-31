"use client";

import { Fragment, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { MagneticButton, NumberBadge, PageHero, Section, SectionHead } from "../ui";
import { Chapter, Parallax, Reveal } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { Glyph } from "../Glyphs";
import { ZoneTag } from "../world/ZoneInstruments";
import { COMPANY_EMAIL } from "@/lib/site";
import { clearZonePairings, refreshZonePairings, setZoneSectionPairings } from "@/lib/zone-pairing";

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
    <FloatPanel
      lift={16}
      tether
      className="hud-frame relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-5 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md transition duration-500 hover:border-teal-400/35 sm:p-6"
    >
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
    </FloatPanel>
  );
}

/** Mono zone call-sign for a paired section head (decorative, matches ZoneTag's Z-0x). */
function ZoneCallSign({ zone, name }: { zone: number; name: string }) {
  return (
    <p
      className="mb-4 flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)] uppercase"
      aria-hidden="true"
    >
      <span className="hud-dot" aria-hidden="true" />
      Z-0{zone} · {name}
    </p>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;
  const pathname = usePathname();

  // Explicit zone ↔ section pairings for the 3D world: the founding beliefs
  // are the origin (Z-00), the operating reality sits against the fracture
  // (Z-01), the role constellation maps to the lattice (Z-02), the hiring
  // process is the monolith (Z-03), the hero answers the neural net (Z-04,
  // matching its ZoneTag), and the apply channel is the portal (Z-05).
  // Cleared on unmount so the next route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "believe" },
      { zone: 1, sectionId: "operate" },
      { zone: 2, sectionId: "roles" },
      { zone: 3, sectionId: "hiring" },
      { zone: 4, sectionId: "careers-hero" },
      { zone: 5, sectionId: "apply" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  return (
    <div className="relative">
      <div id="careers-hero" data-zone="neural">
        <PageHero index="C1" eyebrow={c.eyebrow} title={c.title} subtitle={c.message}>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href="#apply" className="!px-6 !py-3.5">
              {c.cta.title}
            </MagneticButton>
            <ZoneTag
              zone="neural"
              label={c.eyebrow}
              hint={t.product.problem.mapHint}
              className="ml-1"
            />
          </div>
        </PageHero>
      </div>

      {/* Chapter indices == zone indices (the engine resolves a chapter
          element to its data-chapter number), so both directions of the
          zone↔section pairing agree: believe=origin(0), operate=fracture(1),
          roles=lattice(2), hiring=monolith(3), apply=portal(5); the hero
          wrapper carries data-zone="neural" for zone 4. */}
      <Chapter index={0} id="believe" label="Beliefs">
        <Section className="pt-4">
          <ZoneCallSign zone={0} name="origin" />
          <SectionHead index="01" title={c.believe.title} />
          <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
            <span
              className="pointer-events-none absolute top-1/2 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-teal-400/20 to-transparent lg:block"
              aria-hidden="true"
            />
            {c.believe.items.map((belief, index) => (
              <Reveal
                key={belief.title}
                delay={index * 0.05}
                y={28}
                className={`relative ${["lg:mt-0", "lg:mt-10", "lg:mt-4"][index % 3] ?? ""}`}
              >
                <Parallax distance={[22, 42, 30][index % 3] ?? 28}>
                  <FloatPanel
                    max={7}
                    lift={18}
                    tether
                    wrapperClassName="h-full"
                    className="transmission hud-frame relative h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-60" aria-hidden="true" />
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={BELIEVE_GLYPHS[index]} className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="mt-5 font-semibold text-[var(--ink)]">{belief.title}</h3>
                    <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{belief.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={1} id="operate" label="Operating">
        <Section>
          <ZoneCallSign zone={1} name="fracture" />
          <SectionHead index="02" title={c.operate.title} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-start">
            {c.operate.items.map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 0.05}
                className={["lg:mt-0", "lg:mt-8", "lg:mt-2", "lg:mt-10", "lg:mt-4"][index % 5] ?? ""}
              >
                <Parallax distance={[18, 34, 24, 40, 28][index % 5] ?? 24}>
                  <FloatPanel
                    max={7}
                    lift={16}
                    tether
                    wrapperClassName="h-full"
                    className="transmission relative h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-5 shadow-[0_24px_70px_-44px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-5 top-2.5 opacity-55" aria-hidden="true" />
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={OPERATE_GLYPHS[index]} className="h-4 w-4" />
                    </span>
                    <h3 className="mt-4 text-[0.95rem] font-semibold text-[var(--ink)]">{item.title}</h3>
                    <p className="mt-1.5 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">{item.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="roles" label="Roles">
        <Section>
          <ZoneCallSign zone={2} name="lattice" />
          <SectionHead index="03" title={c.roles.title} subtitle={c.roles.subtitle} />
          <div className="relative mx-auto mt-14 max-w-4xl space-y-12">
            <span
              className="pointer-events-none absolute top-2 bottom-2 -left-6 hidden w-px bg-gradient-to-b from-teal-400/40 via-teal-400/15 to-transparent lg:block"
              aria-hidden="true"
            />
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
                  <div className="relative space-y-4">
                    {roles.map((role, index) => (
                      <Reveal
                        key={role.title}
                        delay={index * 0.04}
                        y={22}
                        className={index % 2 === 1 ? "lg:ml-8" : "lg:mr-10"}
                      >
                        <Parallax distance={index % 2 === 0 ? 14 : 22}>
                          <RoleCard role={role} copy={c.roles} />
                        </Parallax>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={3} id="hiring" label="Hiring">
        <Section>
          <ZoneCallSign zone={3} name="monolith" />
          <SectionHead index="04" title={c.hiring.title} />
          <div className="mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-2 md:items-start">
            {c.hiring.steps.map((step, index) => (
              <Reveal
                key={step.title}
                delay={index * 0.08}
                className={index % 2 === 1 ? "md:mt-10" : "md:mr-4"}
              >
                <Parallax distance={index % 2 === 0 ? 20 : 34}>
                  <FloatPanel
                    lift={16}
                    tether
                    wrapperClassName="h-full"
                    className="transmission hud-frame relative h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 shadow-[0_28px_80px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-7 top-3 opacity-55" aria-hidden="true" />
                    <NumberBadge n={index + 1} />
                    <h3 className="mt-5 text-lg font-semibold text-[var(--ink)]">{step.title}</h3>
                    <p className="mt-2 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{step.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={5} id="apply" label="Apply">
        <Section className="pt-0">
          <FloatPanel
            max={4}
            lift={16}
            tether
            className="relative overflow-hidden rounded-[2.2rem] border border-teal-400/25 bg-[linear-gradient(140deg,rgba(13,148,136,0.26),rgba(4,17,15,0.78)_50%,rgba(7,26,31,0.84))] px-6 py-16 text-center shadow-[0_40px_120px_-55px_rgba(13,148,136,0.8)] backdrop-blur-md sm:px-12"
          >
            <div className="portal-rings" aria-hidden="true">
              <span className="portal-rings__ring portal-rings__ring--a" />
              <span className="portal-rings__ring portal-rings__ring--b" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(45,212,191,0.28),transparent_70%)]" />
            <span className="hud-strip pointer-events-none absolute inset-x-10 top-5 opacity-55" aria-hidden="true" />
            <span className="hud-strip pointer-events-none absolute inset-x-10 bottom-5 opacity-35" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
              <span className="absolute top-[20%] left-[8%] -rotate-3 rounded-full border border-teal-300/25 bg-teal-400/[0.06] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/70 uppercase">
                channel · open
              </span>
              <span className="absolute right-[8%] bottom-[20%] rotate-2 rounded-full border border-teal-300/20 bg-teal-400/[0.05] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-teal-100/60 uppercase">
                05 / apply
              </span>
              <span className="absolute top-1/2 left-[4%] h-px w-14 -translate-y-1/2 bg-gradient-to-r from-transparent to-teal-300/40" />
              <span className="absolute top-1/2 right-[4%] h-px w-14 -translate-y-1/2 bg-gradient-to-l from-transparent to-teal-300/40" />
            </div>
            <span className="hud-dot relative mb-8 inline-block" aria-hidden="true" />
            <p className="relative mb-4 flex items-center justify-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-teal-200/70 uppercase" aria-hidden="true">
              Z-05 · portal
            </p>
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
          </FloatPanel>
        </Section>
      </Chapter>
    </div>
  );
}
