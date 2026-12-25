"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { useApp } from "../Providers";
import { CheckIcon, CloseIcon, ExternalIcon, GithubIcon, TecnoLogo } from "../Icons";
import { SectionHeader, SpatialSection } from "../ui";
import { Reveal } from "../motion/Reveal";
import { HoloPanel } from "../spatial/HoloPanel";
import { Icon3D, type Icon3DName, type Icon3DTone } from "../spatial/Icon3D";
import { BentoGrid } from "../spatial/BentoGrid";
import { BentoCard, type BentoAccent } from "../spatial/BentoCard";
import { PageHero3D } from "../spatial/PageHero3D";
import { ProductScene } from "../three/ProductScene";
import { gsap, isFinePointer, prefersReducedMotion } from "@/lib/motion";
import { TECNO_GITHUB, TECNO_URL } from "@/lib/site";

type Visual = { icon: Icon3DName; tone: Icon3DTone; accent: BentoAccent };

const problemVisuals: Visual[] = [
  { icon: "chart-down", tone: "rose", accent: "rose" },
  { icon: "lock", tone: "rose", accent: "rose" },
  { icon: "search", tone: "amber", accent: "amber" },
  { icon: "turtle", tone: "rose", accent: "rose" },
];

const featureVisuals: Visual[] = [
  { icon: "telescope", tone: "teal", accent: "teal" },
  { icon: "scale", tone: "sky", accent: "sky" },
  { icon: "globe", tone: "emerald", accent: "emerald" },
  { icon: "brain", tone: "teal", accent: "teal" },
  { icon: "compass", tone: "amber", accent: "amber" },
  { icon: "bulb", tone: "sky", accent: "sky" },
  { icon: "cloud", tone: "emerald", accent: "emerald" },
  { icon: "shield", tone: "teal", accent: "teal" },
];

const audienceVisuals: Visual[] = [
  { icon: "compass", tone: "teal", accent: "teal" },
  { icon: "handshake", tone: "emerald", accent: "emerald" },
  { icon: "scale", tone: "sky", accent: "sky" },
  { icon: "building", tone: "amber", accent: "amber" },
  { icon: "research", tone: "teal", accent: "teal" },
  { icon: "globe", tone: "sky", accent: "sky" },
];

function ActionButtons({
  center = false,
  onDark = false,
}: {
  center?: boolean;
  onDark?: boolean;
}) {
  const { t } = useApp();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
      <a
        href={TECNO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary px-6 py-3.5"
        data-testid="try-now"
      >
        {t.common.tryNow} <ExternalIcon className="h-4 w-4" />
      </a>
      <a
        href={TECNO_GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.common.viewGithub}
        title={t.common.viewGithub}
        data-testid="tecno-github"
        className={`inline-flex h-[48px] w-[48px] items-center justify-center rounded-2xl border shadow-xs transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 ${
          onDark
            ? "border-white/20 bg-white/10 text-white hover:border-teal-300/60 hover:bg-white/15"
            : "border-slate-200 bg-white/95 text-slate-800 hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-brand-400/40 dark:hover:bg-white/10"
        }`}
      >
        <GithubIcon className="h-5 w-5" />
      </a>
    </div>
  );
}

/** Holographic table row with pointer-driven 3D lift (mouse/fine pointer, motion-safe only). */
function ComparisonRow({ row }: { row: { label: string; us: string; them: string } }) {
  const ref = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el) gsap.killTweensOf(el);
    };
  }, []);

  const lift = (event: ReactPointerEvent<HTMLTableRowElement>, on: boolean) => {
    if (event.pointerType !== "mouse" || !isFinePointer() || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    gsap.to(el, {
      z: on ? 20 : 0,
      y: on ? -3 : 0,
      duration: 0.22,
      ease: "power2.out",
      transformPerspective: 1200,
      overwrite: "auto",
    });
  };

  return (
    <tr
      ref={ref}
      onPointerEnter={(event) => lift(event, true)}
      onPointerLeave={(event) => lift(event, false)}
      className="group border-b border-slate-200/60 transition-colors duration-200 last:border-b-0 hover:bg-brand-50/30 [transform-style:preserve-3d] dark:border-white/10 dark:hover:bg-white/[0.03]"
    >
      <td className="px-5 py-4 align-top font-semibold text-slate-900 sm:px-6 dark:text-white">
        {row.label}
      </td>
      <td className="bg-brand-50/40 px-5 py-4 align-top text-slate-700 sm:px-6 dark:bg-brand-500/[0.06] dark:text-slate-100">
        <span className="inline-flex items-start gap-2">
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          {row.us}
        </span>
      </td>
      <td className="px-5 py-4 align-top text-slate-500 sm:px-6 dark:text-slate-400">
        <span className="inline-flex items-start gap-2">
          <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          {row.them}
        </span>
      </td>
    </tr>
  );
}

export function ProductContent() {
  const { t } = useApp();
  const p = t.product;

  const featureSpans = [7, 5, 4, 4, 4, 4, 4, 4] as const;
  const audienceSpans = [5, 7, 4, 4, 4] as const;

  return (
    <>
      {/* HERO — full-bleed 3D energy forecast world + floating Tecno emblem */}
      <PageHero3D
        eyebrow={`${t.nav.flagship} · LoBot LLC`}
        title="TecnoIndicator"
        subtitle={p.intro}
        meta={["TecnoIndicator", "MIT", "Open source"]}
        scene={
          <>
            <ProductScene className="absolute inset-0 h-full w-full" />
            <div className="absolute top-[16%] right-[5%] hidden [perspective:800px] lg:block xl:right-[9%]">
              <div className="relative [transform-style:preserve-3d] [transform:rotateY(-20deg)_rotateX(10deg)]">
                <span
                  aria-hidden="true"
                  className="absolute -inset-7 rounded-[2rem] bg-teal-400/25 blur-2xl"
                />
                <div className="relative rounded-[1.6rem] border border-teal-300/40 bg-gradient-to-br from-[#0f2a33] via-[#07141a] to-[#05070d] p-5 shadow-[10px_12px_0_-4px_rgba(15,118,110,0.45),0_40px_60px_-30px_rgba(0,0,0,0.8)]">
                  <TecnoLogo className="h-24 w-24 drop-shadow-[0_0_28px_rgba(45,212,191,0.65)]" />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -top-4 -right-4 h-3 w-3 rounded-full bg-teal-300 shadow-[0_0_14px_rgba(94,234,212,0.9)]"
                />
              </div>
            </div>
          </>
        }
      >
        <div className="flex w-full flex-col gap-5">
          <p className="text-gradient max-w-xl text-xl leading-snug font-extrabold sm:text-2xl">
            {p.tagline}
          </p>
          <ActionButtons />
        </div>
      </PageHero3D>

      {/* 01 — PROBLEM: 3D STACKED PRESSURE SLABS */}
      <SpatialSection id="problem">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--strip-h)+2.5rem)] lg:col-span-4 lg:self-start">
            <SectionHeader chapter="01" title={p.problem.title} subtitle={p.problem.lead} />
            <div
              className="relative mt-10 hidden h-44 overflow-hidden rounded-[1.75rem] border border-rose-200/60 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/50 p-6 lg:block dark:border-rose-400/15 dark:from-[#1a1115] dark:via-white/[0.02] dark:to-[#0f1418]"
              aria-hidden="true"
            >
              <div className="absolute inset-0 [perspective:700px]">
                <span
                  className="orbital-ring"
                  style={
                    { "--ring-size": "16rem", left: "70%", top: "55%", borderColor: "rgb(251 113 133 / 0.3)" } as CSSProperties
                  }
                />
              </div>
              <Icon3D name="chart-down" tone="rose" size="lg" glow className="relative" />
              <div className="relative mt-5 flex items-end gap-1.5">
                {[30, 22, 38, 18, 44, 12].map((h, i) => (
                  <span
                    key={i}
                    className="w-2 rounded-full bg-gradient-to-t from-rose-500 to-rose-300"
                    style={{ height: `${h}px`, opacity: 0.35 + i * 0.1 }}
                  />
                ))}
              </div>
            </div>
          </div>

          <Reveal
            className="lg:col-span-8"
            selector="[data-pressure-slab]"
            stagger={0.09}
            y={28}
            rotateX={8}
          >
            <ul className="relative space-y-4 [perspective:1400px] lg:space-y-3">
              {p.problem.items.map((it, i) => {
                const v = problemVisuals[i % problemVisuals.length];
                const offsets = ["lg:mr-0", "lg:ml-6", "lg:ml-12", "lg:ml-16"];
                return (
                  <li key={i} data-pressure-slab className={`relative ${offsets[i % offsets.length]}`}>
                    <HoloPanel
                      as="article"
                      variant={i === 2 ? "prism" : "glass"}
                      intensity={6}
                      className="overflow-hidden"
                      style={{ borderColor: "rgba(244, 63, 94, 0.24)" }}
                      innerClassName="flex items-start gap-4 p-5 sm:gap-5 sm:p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-10 h-36 w-36 rounded-full bg-rose-400/15 blur-2xl"
                      />
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs font-bold tracking-widest text-rose-500 dark:text-rose-300"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Icon3D name={v.icon} tone={v.tone} size="md" />
                      <p className="relative pt-1 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                        {it}
                      </p>
                    </HoloPanel>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </SpatialSection>

      {/* 02 — FEATURES: ASYMMETRIC 3D BENTO CONSTELLATION */}
      <SpatialSection id="features">
        <SectionHeader chapter="02" title={p.features.title} />
        <Reveal className="mt-12" y={26}>
          <BentoGrid>
            {p.features.items.map((f, i) => {
              const v = featureVisuals[i % featureVisuals.length];
              return (
                <BentoCard
                  key={f.title}
                  span={featureSpans[i]}
                  variant={i === 0 || i === 5 ? "prism" : i === 3 ? "solid" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={f.title}
                  desc={f.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 03 — COMPARISON: HOLOGRAPHIC 3D TABLE */}
      <SpatialSection id="why">
        <SectionHeader chapter="03" title={p.better.title} subtitle={p.better.lead} />

        <Reveal className="mt-12" y={28} rotateX={6}>
          <HoloPanel variant="prism" intensity={4} innerClassName="p-2 sm:p-3">
            <div className="overflow-hidden rounded-[1.35rem] border border-slate-200/70 bg-white/70 lg:overflow-visible dark:border-white/10 dark:bg-[#07141a]/70">
              <div className="overflow-x-auto lg:overflow-visible">
                <div className="[perspective:1400px]">
                  <table className="w-full min-w-[680px] text-left text-sm [transform-style:preserve-3d]">
                    <thead>
                      <tr>
                        <th className="rounded-tl-[1.1rem] bg-slate-50/95 px-5 py-4 font-bold text-slate-700 backdrop-blur-md sm:px-6 lg:sticky lg:top-[calc(var(--strip-h)+1.25rem)] lg:z-20 dark:bg-[#0b1c23]/95 dark:text-slate-200">
                          {p.better.headers.capability}
                        </th>
                        <th className="bg-brand-50/95 px-5 py-4 font-bold text-teal-700 backdrop-blur-md sm:px-6 lg:sticky lg:top-[calc(var(--strip-h)+1.25rem)] lg:z-20 dark:bg-[#0b2a2c]/95 dark:text-teal-300">
                          <span className="inline-flex items-center gap-2">
                            <TecnoLogo className="h-5 w-5" />
                            {p.better.headers.us}
                          </span>
                        </th>
                        <th className="rounded-tr-[1.1rem] bg-slate-50/95 px-5 py-4 font-bold text-slate-500 backdrop-blur-md sm:px-6 lg:sticky lg:top-[calc(var(--strip-h)+1.25rem)] lg:z-20 dark:bg-[#0b1c23]/95 dark:text-slate-400">
                          {p.better.headers.them}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="[transform-style:preserve-3d]">
                      {p.better.rows.map((r) => (
                        <ComparisonRow key={r.label} row={r} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </HoloPanel>
        </Reveal>
      </SpatialSection>

      {/* 04 — AUDIENCE: 3D ORBITAL BENTO */}
      <SpatialSection id="audience" className="overflow-hidden">
        <SectionHeader chapter="04" title={p.audience.title} />
        <Reveal className="mt-12" y={26}>
          <BentoGrid>
            {p.audience.items.map((a, i) => {
              const v = audienceVisuals[i % audienceVisuals.length];
              if (i === 5) {
                return (
                  <BentoCard
                    key={a.title}
                    span={12}
                    variant="prism"
                    accent={v.accent}
                    innerClassName="justify-center"
                  >
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 right-0 hidden h-56 w-56 rounded-full border border-brand-400/20 lg:block"
                      />
                      <Icon3D name={v.icon} tone={v.tone} size="lg" glow />
                      <div className="relative max-w-2xl">
                        <h3 className="display-md text-slate-900 dark:text-white">{a.title}</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                          {a.desc}
                        </p>
                      </div>
                    </div>
                  </BentoCard>
                );
              }
              return (
                <BentoCard
                  key={a.title}
                  span={audienceSpans[i]}
                  variant={i === 0 ? "prism" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={a.title}
                  desc={a.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 05 — CTA: 3D PORTAL */}
      <section className="relative isolate overflow-hidden">
        <div className="stage-fullbleed relative overflow-hidden px-4 py-20 sm:py-28">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute inset-0 [perspective:1000px]">
              <span
                className="orbital-ring"
                style={{ "--ring-size": "30rem", left: "50%", top: "50%" } as CSSProperties}
              />
              <span
                className="orbital-ring orbital-ring--sky"
                style={{ "--ring-size": "21rem", left: "50%", top: "50%" } as CSSProperties}
              />
              <span
                className="orbital-ring orbital-ring--soft"
                style={{ "--ring-size": "42rem", left: "50%", top: "50%" } as CSSProperties}
              />
            </div>
            <div className="grid-floor absolute inset-x-0 bottom-0 h-64 opacity-60" />
            <div className="absolute -top-24 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
          </div>

          <Reveal y={30} rotateX={8} className="spatial-container relative z-10">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <div className="relative [perspective:700px]">
                <div className="relative [transform-style:preserve-3d] [transform:rotateY(-14deg)_rotateX(8deg)]">
                  <span
                    aria-hidden="true"
                    className="absolute -inset-4 rounded-[1.7rem] bg-teal-400/30 blur-2xl"
                  />
                  <TecnoLogo className="relative h-16 w-16 drop-shadow-[0_0_26px_rgba(45,212,191,0.6)]" />
                </div>
              </div>
              <h2 className="display-lg mt-7 text-brand-50">{p.cta.title}</h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100/80 sm:text-lg">
                {p.cta.subtitle}
              </p>
              <div className="mt-9">
                <ActionButtons center onDark />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
