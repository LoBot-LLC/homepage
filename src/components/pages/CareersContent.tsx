"use client";

import { useState, type CSSProperties } from "react";
import { useApp } from "../Providers";
import { MailIcon } from "../Icons";
import { CopyButton } from "../CopyEmail";
import { SectionHeader, SpatialSection } from "../ui";
import { Reveal } from "../motion/Reveal";
import { HoloPanel } from "../spatial/HoloPanel";
import { Icon3D, type Icon3DName, type Icon3DTone } from "../spatial/Icon3D";
import { BentoGrid } from "../spatial/BentoGrid";
import { BentoCard, type BentoAccent } from "../spatial/BentoCard";
import { PageHero3D } from "../spatial/PageHero3D";
import { CareersScene } from "../three/CareersScene";
import { ROLE_ACCENTS, ROLE_INDEX, ROLE_IDS, RoleLogo, type RoleId } from "../RoleLogos";
import { COMPANY_EMAIL } from "@/lib/site";

type Visual = { icon: Icon3DName; tone: Icon3DTone; accent: BentoAccent };

const believeVisuals: Visual[] = [
  { icon: "handshake", tone: "teal", accent: "teal" },
  { icon: "medal", tone: "emerald", accent: "emerald" },
  { icon: "globe", tone: "sky", accent: "sky" },
  { icon: "compass", tone: "teal", accent: "teal" },
  { icon: "scale", tone: "amber", accent: "amber" },
  { icon: "bot", tone: "emerald", accent: "emerald" },
];

const operateVisuals: Visual[] = [
  { icon: "compass", tone: "teal", accent: "teal" },
  { icon: "search", tone: "emerald", accent: "emerald" },
  { icon: "bolt", tone: "amber", accent: "amber" },
  { icon: "sun", tone: "sky", accent: "sky" },
  { icon: "medal", tone: "teal", accent: "teal" },
];

const hiringVisuals: Array<{ icon: Icon3DName; tone: Icon3DTone }> = [
  { icon: "mail", tone: "teal" },
  { icon: "people", tone: "sky" },
];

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

type RoleCardProps = {
  role: RoleItem;
  roleId: RoleId;
  t: {
    type: string;
    chooseLevel: string;
    chooseOne: string;
    apply: string;
  };
};

function RoleCard({ role, roleId, t }: RoleCardProps) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const accent = ROLE_ACCENTS[roleId];

  const buildSubject = () => {
    const parts = [`Application: ${role.title}`];
    if (selectedLevel) parts.push(selectedLevel);
    if (selectedTrack) parts.push(selectedTrack);
    return parts.join(" · ");
  };

  const selectedCls =
    "rounded-xl border border-brand-400 text-brand-700 bg-brand-50 shadow-xs transition dark:border-brand-400 dark:text-brand-300 dark:bg-brand-900/25";
  const unselectedCls =
    "rounded-xl border border-slate-200 text-slate-700 bg-white/70 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-brand-400/40 dark:hover:text-brand-300";

  const hasControls = Boolean(role.levels && role.levels.length > 0) || role.tracks.length > 0;

  return (
    <HoloPanel
      as="article"
      variant="prism"
      intensity={6}
      className="h-full overflow-hidden"
      style={{ borderColor: `${accent.hex}40` }}
      innerClassName="relative flex h-full flex-col gap-5 p-6 sm:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
        style={{ background: `linear-gradient(90deg, ${accent.from}, ${accent.to}, transparent)` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full opacity-20 blur-2xl"
        style={{ background: accent.hex }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="relative shrink-0 [perspective:500px]">
          <span
            aria-hidden="true"
            className="absolute -inset-3 rounded-[1.4rem] opacity-35 blur-xl"
            style={{ background: accent.hex }}
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-3 left-1/2 h-5 w-16 -translate-x-1/2 rounded-full opacity-45 blur-md"
            style={{ background: accent.hex }}
          />
          <div className="relative [transform-style:preserve-3d] [transform:rotateY(-14deg)_rotateX(8deg)]">
            <RoleLogo
              roleId={roleId}
              className="relative h-16 w-16 drop-shadow-[0_14px_20px_rgba(2,6,23,0.35)]"
            />
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            aria-hidden="true"
            className="font-mono text-[0.65rem] font-bold tracking-[0.3em]"
            style={{ color: accent.hex }}
          >
            {String(ROLE_INDEX[roleId] + 1).padStart(2, "0")}
          </span>
          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {t.type}
          </span>
        </div>
      </div>

      <div className="relative">
        <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {role.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300/85">
          {role.desc}
        </p>
      </div>

      {hasControls && (
        <div className="relative space-y-3">
          {role.levels && role.levels.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-full text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.chooseLevel}
              </span>
              {role.levels.map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={selectedLevel === level}
                  onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                  className={`inline-flex min-h-11 items-center justify-center px-4 py-2 text-xs font-semibold ${
                    selectedLevel === level ? selectedCls : unselectedCls
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          )}

          {role.tracks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-full text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.chooseOne}
              </span>
              {role.tracks.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  aria-pressed={selectedTrack === tr}
                  onClick={() => setSelectedTrack(selectedTrack === tr ? null : tr)}
                  className={`inline-flex min-h-11 items-center justify-center px-4 py-2 text-xs font-semibold ${
                    selectedTrack === tr ? selectedCls : unselectedCls
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="relative mt-auto pt-1">
        <a
          href={mailto(buildSubject())}
          className="btn-secondary min-h-11 w-full justify-center px-6"
          style={{ borderColor: `${accent.hex}55` }}
        >
          {t.apply}
        </a>
      </div>
    </HoloPanel>
  );
}

export function CareersContent() {
  const { t } = useApp();
  const c = t.careers;

  const rolesWithIds = c.roles.items.map((role, index) => ({
    role,
    roleId: ROLE_IDS[index] ?? ROLE_IDS[0],
  }));

  const grouped = rolesWithIds.reduce<Record<string, { role: RoleItem; roleId: RoleId }[]>>(
    (acc, entry) => {
      (acc[entry.role.dept] ||= []).push(entry);
      return acc;
    },
    {},
  );

  const believeSpans = [7, 5, 5, 7, 4, 8] as const;
  const operateSpans = [4, 4, 4, 6, 6] as const;

  return (
    <>
      {/* HERO — full-bleed constellation world */}
      <PageHero3D
        eyebrow={c.eyebrow}
        title={c.title}
        subtitle={c.message}
        meta={["LoBot LLC", c.roles.type]}
        scene={<CareersScene className="h-full w-full" />}
      >
        <a href="#apply" className="btn-primary px-6 py-3.5">
          {c.cta.title}
        </a>
      </PageHero3D>

      {/* 01 — WHAT WE BELIEVE: 3D BENTO */}
      <SpatialSection id="believe">
        <SectionHeader chapter="01" title={c.believe.title} />
        <Reveal className="mt-12" y={26}>
          <BentoGrid>
            {c.believe.items.map((b, i) => {
              const v = believeVisuals[i % believeVisuals.length];
              return (
                <BentoCard
                  key={b.title}
                  span={believeSpans[i]}
                  variant={i === 0 || i === 3 ? "prism" : i === 5 ? "solid" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={b.title}
                  desc={b.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 02 — HOW WE OPERATE: MARQUEE + 3D SLABS */}
      <SpatialSection id="operate" className="overflow-hidden">
        <SectionHeader chapter="02" title={c.operate.title} />

        <div className="marquee mt-8" aria-hidden="true">
          <div className="marquee-track gap-4">
            {[0, 1].map((copyIndex) => (
              <div key={copyIndex} className="flex shrink-0 gap-4 pr-4">
                {c.operate.items.map((o, i) => {
                  const v = operateVisuals[i % operateVisuals.length];
                  return (
                    <span
                      key={`${copyIndex}-${o.title}`}
                      className="inline-flex shrink-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-3 text-sm font-semibold text-slate-700 shadow-[0_2px_0_rgba(15,23,42,0.05),0_14px_24px_-18px_rgba(15,118,110,0.55)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                    >
                      <Icon3D name={v.icon} tone={v.tone} size="sm" />
                      {o.title}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <Reveal className="mt-10" y={26}>
          <BentoGrid>
            {c.operate.items.map((o, i) => {
              const v = operateVisuals[i % operateVisuals.length];
              return (
                <BentoCard
                  key={o.title}
                  span={operateSpans[i]}
                  variant={i === 0 || i === 4 ? "prism" : i === 3 ? "solid" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={o.title}
                  desc={o.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 03 — ROLES: 3D ROLE PORTALS */}
      <SpatialSection id="roles">
        <SectionHeader chapter="03" title={c.roles.title} subtitle={c.roles.subtitle} />
        <div className="mt-12 space-y-10 lg:space-y-12">
          {Object.entries(grouped).map(([dept, entries]) => (
            <div key={dept}>
              <div className="mb-5 flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500 shadow-[0_0_12px_rgba(45,212,191,0.75)] dark:bg-brand-300"
                />
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  {dept}
                </h3>
                <span aria-hidden="true" className="beam-line min-w-6 flex-1" />
                <span
                  aria-hidden="true"
                  className="font-mono text-xs font-bold tracking-widest text-slate-400 dark:text-white/35"
                >
                  {String(entries.length).padStart(2, "0")}
                </span>
              </div>

              <Reveal selector="[data-role-portal]" stagger={0.1} y={26} rotateX={6}>
                <BentoGrid>
                  {entries.map(({ role, roleId }) => (
                    <div
                      key={role.title}
                      data-role-portal
                      className={`h-full ${entries.length === 1 ? "bento-span-12" : "bento-span-6"}`}
                    >
                      <RoleCard role={role} roleId={roleId} t={c.roles} />
                    </div>
                  ))}
                </BentoGrid>
              </Reveal>
            </div>
          ))}
        </div>
      </SpatialSection>

      {/* 04 — HIRING: 3D STAIRCASE */}
      <SpatialSection id="hiring" className="overflow-hidden">
        <SectionHeader chapter="04" title={c.hiring.title} />

        <Reveal
          className="relative mt-14"
          selector="[data-hiring-step]"
          stagger={0.14}
          y={30}
          rotateX={8}
        >
          <div className="relative grid gap-6 md:grid-cols-12 md:items-start">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-[41%] hidden h-[16rem] w-px md:block"
            >
              <span className="beam-line-v h-full w-px" />
            </div>

            {c.hiring.steps.map((s, i) => {
              const v = hiringVisuals[i % hiringVisuals.length];
              return (
                <div
                  key={s.title}
                  data-hiring-step
                  className={
                    i === 0
                      ? "md:col-span-5"
                      : "md:col-span-6 md:col-start-7 md:mt-28"
                  }
                >
                  <HoloPanel
                    as="article"
                    variant={i === 0 ? "prism" : "glass"}
                    intensity={6}
                    className="relative overflow-hidden"
                    innerClassName="p-6 sm:p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-10 h-36 w-36 rounded-full bg-brand-400/15 blur-2xl"
                    />
                    <div className="relative flex items-start justify-between gap-4">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-16 w-16 items-center justify-center rounded-[1.2rem] bg-gradient-to-br from-brand-300 via-brand-500 to-brand-700 font-mono text-xl font-extrabold text-white shadow-[0_8px_0_-2px_rgba(15,118,110,0.55),0_18px_26px_-14px_rgba(15,118,110,0.6)] [transform:rotateY(-12deg)_rotateX(8deg)]"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Icon3D name={v.icon} tone={v.tone} size="lg" glow />
                    </div>
                    <h3 className="relative mt-6 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                      {s.title}
                    </h3>
                    <p className="relative mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                      {s.desc}
                    </p>
                  </HoloPanel>
                </div>
              );
            })}
          </div>
        </Reveal>
      </SpatialSection>

      {/* 05 — APPLY: 3D PORTAL DECK */}
      <SpatialSection id="apply" bleed className="overflow-hidden">
        <div className="spatial-container">
          <Reveal y={30} rotateX={8}>
            <div className="stage-fullbleed relative overflow-hidden rounded-[2rem] px-5 py-16 sm:px-10 sm:py-20">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-0 [perspective:1000px]">
                  <span
                    className="orbital-ring"
                    style={{ "--ring-size": "28rem", left: "50%", top: "50%" } as CSSProperties}
                  />
                  <span
                    className="orbital-ring orbital-ring--sky"
                    style={{ "--ring-size": "19rem", left: "50%", top: "50%" } as CSSProperties}
                  />
                  <span
                    className="orbital-ring orbital-ring--soft"
                    style={{ "--ring-size": "40rem", left: "50%", top: "50%" } as CSSProperties}
                  />
                </div>
                <div className="grid-floor absolute inset-x-0 bottom-0 h-56 opacity-60" />
                <div className="absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
              </div>

              <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
                <div className="relative [perspective:600px]">
                  <Icon3D name="mail" tone="teal" size="lg" glow />
                </div>
                <h2 className="display-lg mt-6 text-brand-50">{c.cta.title}</h2>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-100/85 sm:text-lg">
                  {c.cta.subtitle}
                </p>

                <div className="mt-9 flex w-full max-w-2xl flex-col items-stretch gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.8)] backdrop-blur-md sm:flex-row sm:items-center">
                  <span
                    data-testid="careers-email"
                    className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 font-mono text-sm font-semibold text-brand-50 select-all"
                  >
                    <MailIcon className="h-5 w-5 shrink-0 text-teal-300" />
                    <span className="truncate">{COMPANY_EMAIL}</span>
                  </span>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <CopyButton className="min-h-11 shrink-0 justify-center" />
                    <a
                      href={mailto("Application: [Role]")}
                      className="btn-primary min-h-11 shrink-0 justify-center"
                    >
                      {c.cta.button}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </SpatialSection>
    </>
  );
}
