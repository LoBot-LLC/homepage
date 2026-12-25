"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useApp } from "../Providers";
import { GithubIcon } from "../Icons";
import { SectionHeader, SpatialSection } from "../ui";
import AudioPlayer from "../ui/AudioPlayer";
import { Reveal } from "../motion/Reveal";
import { HoloPanel } from "../spatial/HoloPanel";
import { Icon3D, type Icon3DName, type Icon3DTone } from "../spatial/Icon3D";
import { BentoGrid } from "../spatial/BentoGrid";
import { BentoCard, type BentoAccent } from "../spatial/BentoCard";
import { PageHero3D } from "../spatial/PageHero3D";
import { AboutScene } from "../three/AboutScene";
import { AboutTimeline } from "../three/AboutTimeline";
import { gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";
import type { CommunityStats } from "@/lib/github";
import { GITHUB_ORG } from "@/lib/site";

type Visual = { icon: Icon3DName; tone: Icon3DTone; accent: BentoAccent };
type ValueVisual = { icon: Icon3DName; tone: Icon3DTone };

const missionVisuals: Visual[] = [
  { icon: "building", tone: "teal", accent: "teal" },
  { icon: "bot", tone: "sky", accent: "sky" },
  { icon: "code", tone: "emerald", accent: "emerald" },
  { icon: "rocket", tone: "amber", accent: "amber" },
];

const valueVisuals: ValueVisual[] = [
  { icon: "cube", tone: "teal" },
  { icon: "bolt", tone: "amber" },
  { icon: "brain", tone: "sky" },
  { icon: "shield", tone: "emerald" },
  { icon: "rocket", tone: "teal" },
];

const cultureVisuals: Visual[] = [
  { icon: "bolt", tone: "amber", accent: "amber" },
  { icon: "bot", tone: "sky", accent: "sky" },
  { icon: "people", tone: "teal", accent: "teal" },
  { icon: "search", tone: "emerald", accent: "emerald" },
  { icon: "handshake", tone: "teal", accent: "teal" },
  { icon: "globe", tone: "sky", accent: "sky" },
  { icon: "bulb", tone: "emerald", accent: "emerald" },
];

const STACK: Array<{ name: string; color: string }> = [
  { name: "TypeScript", color: "#3178c6" },
  { name: "JavaScript", color: "#f7df1e" },
  { name: "Next.js", color: "#888888" },
  { name: "React", color: "#61dafb" },
  { name: "Node.js", color: "#5fa04e" },
  { name: "Tailwind CSS", color: "#38bdf8" },
  { name: "PostCSS", color: "#dd3a0a" },
  { name: "PostgreSQL", color: "#4169e1" },
  { name: "Drizzle ORM", color: "#c5f74f" },
  { name: "Drizzle Kit", color: "#c5f74f" },
  { name: "Supabase", color: "#3ecf8e" },
  { name: "@supabase/ssr", color: "#3ecf8e" },
  { name: "@supabase/supabase-js", color: "#3ecf8e" },
  { name: "Upstash Redis", color: "#00e9a3" },
  { name: "Chart.js", color: "#ff6384" },
  { name: "npm", color: "#cb3837" },
  { name: "pnpm", color: "#f69220" },
  { name: "Vercel", color: "#999999" },
  { name: "Vercel Analytics", color: "#000000" },
  { name: "Vercel Speed Insights", color: "#000000" },
  { name: "OpenNext Cloudflare", color: "#f38020" },
  { name: "Cloudflare Workers", color: "#f38020" },
  { name: "Wrangler", color: "#f38020" },
  { name: "GitHub Actions", color: "#2088ff" },
  { name: "GitHub API", color: "#181717" },
  { name: "Kilo Gateway", color: "#0ea5e9" },
  { name: "TinyFish", color: "#14b8a6" },
  { name: "GDELT", color: "#2563eb" },
  { name: "Google News RSS", color: "#4285f4" },
  { name: "ExchangeRate-API", color: "#16a34a" },
  { name: "Frankfurter", color: "#0f172a" },
  { name: "HTML / CSS", color: "#e34f26" },
  { name: "JSON / YAML", color: "#cb171e" },
  { name: "Markdown", color: "#7c8590" },
  { name: "lucide-react", color: "#f56565" },
  { name: "clsx", color: "#a0aec0" },
  { name: "tailwind-merge", color: "#38bdf8" },
  { name: "flags", color: "#805ad5" },
  { name: "Playwright", color: "#2ead33" },
  { name: "tsx", color: "#3178c6" },
  { name: "ESLint", color: "#4b32c3" },
  { name: "dotenv", color: "#e9d758" },
];

const STACK_GROUPS = [STACK.slice(0, 14), STACK.slice(14, 28), STACK.slice(28)];

const STACK_SLAB_TONES = [
  "from-brand-400/20 via-sky-400/10 to-transparent",
  "from-teal-400/20 via-emerald-400/10 to-transparent",
  "from-sky-400/20 via-brand-400/10 to-transparent",
];

/** Count-up value: renders the final value in SSR/no-JS/reduced-motion, animates once in view. */
function CountValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const match = /^(\D*)([\d,]+)(.*)$/.exec(value);
    if (!match) return;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits.replace(/,/g, ""));
    if (!Number.isFinite(target) || target <= 0) return;

    const original = el.textContent ?? value;
    const g = registerGsap();
    const counter = { v: 0 };
    const ctx = g.context(() => {
      g.to(counter, {
        v: target,
        duration: 1.25,
        ease: "power2.out",
        snap: { v: 1 },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.v)}${suffix}`;
        },
        onComplete: () => {
          el.textContent = original;
        },
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    }, el);

    return () => {
      el.textContent = original;
      ctx.revert();
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}

export function AboutContent({ stats }: { stats: CommunityStats }) {
  const { t } = useApp();
  const a = t.about;
  const c = a.community;
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = stackRef.current;
    if (!root || prefersReducedMotion()) return;
    const g = registerGsap();
    const mm = g.matchMedia();

    const ctx = g.context(() => {
      mm.add("(min-width: 1024px)", () => {
        const fan = root.querySelector<HTMLElement>("[data-stack-fan]");
        const slabs = Array.from(root.querySelectorAll<HTMLElement>("[data-stack-slab]"));
        if (!fan || slabs.length === 0) return;

        const fanTween = g.fromTo(
          fan,
          { rotateX: 18, rotateY: -8, yPercent: 4 },
          {
            rotateX: 4,
            rotateY: 4,
            yPercent: -4,
            ease: "none",
            transformPerspective: 1500,
            scrollTrigger: {
              trigger: root,
              start: "top 88%",
              end: "bottom 25%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          },
        );

        const slabTweens = slabs.map((slab, i) => {
          const tilt = i === 0 ? -9 : i === 2 ? 9 : 0;
          const tiltFrom = i === 0 ? -22 : i === 2 ? 22 : 0;
          return g.fromTo(
            slab,
            { rotateY: tiltFrom, z: -70 - Math.abs(i - 1) * 24 },
            {
              rotateY: tilt,
              z: 0,
              ease: "none",
              transformPerspective: 1400,
              scrollTrigger: {
                trigger: root,
                start: "top 88%",
                end: "bottom 25%",
                scrub: 1,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        return () => {
          fanTween.kill();
          slabTweens.forEach((tw) => tw.kill());
        };
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const statCards = [
    { value: `${stats.developers}+`, label: c.developers, note: c.developersNote },
    { value: stats.humans, label: c.humans },
    { value: stats.agents, label: c.agents },
    { value: `${stats.contributions}+`, label: c.contributions, note: c.contributionsNote },
    { value: stats.pulls, label: c.pulls },
    { value: stats.forks, label: c.forks },
  ];

  const statSpans = [
    "bento-span-5",
    "bento-span-3",
    "bento-span-4",
    "bento-span-4",
    "bento-span-4",
    "bento-span-4",
  ];
  const statIcons: Array<{ icon: Icon3DName; tone: Icon3DTone }> = [
    { icon: "people", tone: "teal" },
    { icon: "handshake", tone: "emerald" },
    { icon: "bot", tone: "sky" },
    { icon: "trend", tone: "emerald" },
    { icon: "cube", tone: "sky" },
    { icon: "orbit", tone: "amber" },
  ];

  const mad = stats.mostActiveDeveloper;
  const madLabel = c.mostActiveDeveloper ?? "Most Active Developer";
  const map = stats.mostActiveProject;
  const mapLabel = c.mostActiveProject ?? "Most Active Project";

  return (
    <>
      {/* HERO — full-bleed asymmetric 3D milestone world */}
      <PageHero3D
        eyebrow={a.eyebrow}
        title={a.title}
        subtitle={a.subtitle}
        meta={["LoBot LLC", "TecnoIndicator"]}
        scene={<AboutScene className="h-full w-full" />}
      />

      {/* 01 — ANTHEM SOUND DECK */}
      <SpatialSection id="anthem" chapter="01">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-5" y={30} rotateX={6}>
            <h2 className="display-lg text-slate-900 dark:text-white">{a.anthem.title}</h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300/85">
              {a.anthem.desc}
            </p>
            <div className="mt-8 flex items-end gap-1.5" aria-hidden="true">
              {[14, 26, 18, 34, 22, 40, 16, 30, 12, 24, 36, 20, 28, 10, 32, 18, 38, 22, 14, 26].map(
                (h, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-gradient-to-t from-brand-600 via-brand-400 to-teal-200 dark:from-brand-300 dark:via-brand-400 dark:to-sky-300"
                    style={{ height: `${h}px`, opacity: 0.3 + (i % 4) * 0.16 }}
                  />
                ),
              )}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7" y={34} rotateY={-8} delay={0.08}>
            <HoloPanel variant="prism" intensity={6} className="overflow-hidden" innerClassName="p-3 sm:p-5">
              <div className="relative overflow-hidden rounded-[1.35rem] bg-gradient-to-br from-slate-900 via-[#0a2a30] to-[#0f2a33] p-5 text-white sm:p-7">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full border border-teal-300/20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-8 h-44 w-44 rounded-full border border-teal-300/15"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
                />

                <div className="relative mb-5 flex items-center justify-between gap-4">
                  <span className="kicker kicker--light">{a.eyebrow}</span>
                  <span className="inline-flex items-center">
                    <Icon3D name="play" tone="teal" size="sm" glow />
                  </span>
                </div>

                <div className="relative">
                  <AudioPlayer
                    src="/audio/official company anthem.mp3"
                    label={a.anthem.title}
                    fallback={a.error || "Could not load audio"}
                    className="mx-auto max-w-xl"
                  />
                </div>
              </div>
            </HoloPanel>
          </Reveal>
        </div>
      </SpatialSection>

      {/* 02 — CORE MISSIONS BENTO */}
      <SpatialSection id="mission">
        <SectionHeader chapter="02" title={a.mission.title} />
        <Reveal className="mt-12" y={26}>
          <BentoGrid>
            {a.mission.items.map((m, i) => {
              const v = missionVisuals[i % missionVisuals.length];
              const span = i === 0 ? 7 : i === 1 ? 5 : i === 2 ? 5 : 7;
              const start = i === 2 ? 2 : undefined;
              return (
                <BentoCard
                  key={m.title}
                  span={span}
                  start={start}
                  variant={i === 0 ? "prism" : i === 3 ? "prism" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={m.title}
                  desc={m.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 03 — VALUES SLABS */}
      <SpatialSection id="deliver">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--strip-h)+2.5rem)]">
            <SectionHeader chapter="03" title={a.deliver.title} />
            <div
              className="relative mt-10 hidden h-44 overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-gradient-to-br from-brand-50/70 via-white to-sky-50/60 p-6 lg:block dark:border-white/10 dark:from-[#08161c] dark:via-white/[0.02] dark:to-[#061116]"
              aria-hidden="true"
            >
              <div className="absolute inset-0 [perspective:700px]">
                <span
                  className="orbital-ring"
                  style={{ "--ring-size": "17rem", left: "72%", top: "55%" } as CSSProperties}
                />
                <span
                  className="orbital-ring orbital-ring--sky"
                  style={{ "--ring-size": "11rem", left: "72%", top: "55%" } as CSSProperties}
                />
              </div>
              <Icon3D name="compass" tone="teal" size="lg" glow className="relative" />
            </div>
          </div>

          <Reveal className="lg:col-span-7" selector="li" stagger={0.07} y={16} rotateX={4}>
            <HoloPanel variant="prism" intensity={6} className="overflow-hidden" innerClassName="p-5 sm:p-7">
              <ul className="space-y-3.5">
                {a.deliver.items.map((d, i) => {
                  const v = valueVisuals[i % valueVisuals.length];
                  return (
                    <li
                      key={d}
                      className="relative flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-4 shadow-[0_2px_0_rgba(15,23,42,0.05),0_14px_26px_-20px_rgba(15,118,110,0.5)] sm:px-5 dark:border-white/10 dark:bg-white/[0.04]"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs font-bold tracking-widest text-brand-600/80 dark:text-brand-300/80"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Icon3D name={v.icon} tone={v.tone} size="sm" />
                      <span className="text-sm leading-relaxed font-medium text-slate-700 sm:text-base dark:text-slate-200">
                        {d}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </HoloPanel>
          </Reveal>
        </div>
      </SpatialSection>

      {/* 04 — STACK PRISM WALL */}
      <SpatialSection id="stack" bleed className="overflow-hidden">
        <div ref={stackRef} className="spatial-container">
          <SectionHeader chapter="04" title={a.stack.title} subtitle={a.stack.subtitle} />

          <div className="relative mt-12 [perspective:1500px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-400/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-400/15"
            />

            <div
              data-stack-fan
              className="relative grid gap-5 [transform-style:preserve-3d] lg:grid-cols-3 lg:gap-6"
            >
              {STACK_GROUPS.map((group, gi) => (
                <div
                  key={gi}
                  data-stack-slab
                  className="relative [transform-style:preserve-3d]"
                >
                  <HoloPanel
                    variant={gi === 1 ? "prism" : "glass"}
                    intensity={5}
                    className="h-full overflow-hidden"
                    innerClassName="flex h-full flex-col p-5 sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br ${STACK_SLAB_TONES[gi]} opacity-70`}
                    />
                    <div className="relative mb-4 flex items-center justify-between">
                      <span className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-700/70 uppercase dark:text-brand-300/70">
                        {["A", "B", "C"][gi]}
                      </span>
                      <span aria-hidden="true" className="beam-line w-16" />
                    </div>
                    <div className="relative flex flex-wrap gap-2">
                      {group.map((s) => (
                        <span
                          key={s.name}
                          data-stack-chip
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-[0.7rem] font-semibold text-slate-700 shadow-[0_2px_0_rgba(15,23,42,0.06),0_10px_18px_-12px_rgba(15,118,110,0.45)] transition-colors duration-200 hover:border-brand-300 sm:text-xs dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:border-brand-400/40"
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-[0.2rem] shadow-[0_0_8px_rgba(45,212,191,0.35)]"
                            style={{ backgroundColor: s.color }}
                            aria-hidden="true"
                          />
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </HoloPanel>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SpatialSection>

      {/* 05 — PINNED HORIZONTAL MILESTONE RAIL */}
      <SpatialSection id="milestones" bleed>
        <div className="spatial-container mb-8 sm:mb-10">
          <SectionHeader chapter="05" title={a.milestones.title} />
        </div>
        <AboutTimeline items={a.milestones.items} />
      </SpatialSection>

      {/* 06 — COMMUNITY STAT MONOLITHS + LIVE CARDS */}
      <SpatialSection id="community" className="overflow-hidden">
        <SectionHeader chapter="06" title={c.title} subtitle={c.subtitle} />

        <Reveal className="mt-12" selector="[data-stat]" stagger={0.06} y={28} rotateX={6}>
          <BentoGrid>
            {statCards.map((s, i) => {
              const monolith = i === 3;
              const icon = statIcons[i];
              return (
                <div key={s.label} data-stat className={`${statSpans[i]} h-full`}>
                  {monolith ? (
                    <div className="monolith flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <Icon3D name={icon.icon} tone="emerald" size="md" glow />
                        <span
                          aria-hidden="true"
                          className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-brand-200/50"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div>
                        <p className="text-extrude bg-gradient-to-br from-brand-50 via-brand-200 to-sky-300 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl">
                          <CountValue value={String(s.value)} />
                        </p>
                        <p className="mt-2 font-bold text-brand-50">{s.label}</p>
                        {s.note && <p className="mt-1 text-xs text-brand-200/70">{s.note}</p>}
                      </div>
                    </div>
                  ) : (
                    <HoloPanel
                      variant={i === 0 ? "prism" : "glass"}
                      intensity={7}
                      className="h-full overflow-hidden"
                      innerClassName="flex h-full flex-col justify-between gap-6 p-6 sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Icon3D name={icon.icon} tone={icon.tone} size={i === 0 ? "lg" : "md"} glow={i === 0} />
                        <span
                          aria-hidden="true"
                          className="font-mono text-[0.65rem] font-bold tracking-[0.3em] text-slate-400 dark:text-white/35"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div>
                        <p
                          className={`text-gradient font-extrabold tracking-tight ${
                            i === 0 ? "text-6xl sm:text-7xl" : "text-5xl"
                          }`}
                        >
                          <CountValue value={String(s.value)} />
                        </p>
                        <p className="mt-2 font-bold text-slate-900 dark:text-white">{s.label}</p>
                        {s.note && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.note}</p>
                        )}
                      </div>
                    </HoloPanel>
                  )}
                </div>
              );
            })}
          </BentoGrid>
        </Reveal>

        <Reveal className="mt-6" selector="[data-community-card]" stagger={0.09} y={26} rotateX={6}>
          <BentoGrid>
            {/* Most active developer */}
            <div data-community-card className="bento-span-5 h-full">
              <HoloPanel
                variant="prism"
                intensity={7}
                className="h-full overflow-hidden"
                innerClassName="flex h-full flex-col p-6 sm:p-7"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 shadow-[0_6px_0_-2px_rgba(15,118,110,0.2)] dark:bg-brand-500/10 dark:text-brand-300">
                    <GithubIcon className="h-5 w-5" />
                  </span>
                  <p className="text-xs font-bold tracking-[0.18em] text-brand-700 uppercase dark:text-brand-300">
                    {madLabel}
                  </p>
                </div>

                <div className="mt-6 flex flex-1 flex-col">
                  {mad ? (
                    <a
                      href={`https://github.com/${encodeURIComponent(mad.login)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-1 flex-col gap-4 rounded-2xl border border-transparent p-2 transition-colors duration-200 hover:border-brand-200/80 hover:bg-brand-50/40 sm:flex-row sm:items-start dark:hover:border-brand-400/25 dark:hover:bg-white/[0.03]"
                    >
                      <div className="relative shrink-0 [perspective:500px]">
                        <span
                          aria-hidden="true"
                          className="absolute -inset-3 rounded-full bg-gradient-to-br from-brand-400/30 to-sky-400/20 blur-lg"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -inset-1.5 rounded-full border border-brand-400/40"
                        />
                        {mad.avatarUrl ? (
                          <Image
                            src={mad.avatarUrl}
                            alt={`${mad.name} avatar`}
                            width={96}
                            height={96}
                            className="relative h-24 w-24 rounded-full ring-2 ring-brand-200 shadow-[0_18px_30px_-16px_rgba(15,118,110,0.7)] dark:ring-brand-500/40 [transform:rotateY(-8deg)]"
                            unoptimized
                          />
                        ) : (
                          <span
                            className="relative block h-24 w-24 rounded-full bg-brand-500/20"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                          {mad.name}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">@{mad.login}</p>
                        <span className="mt-2 inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          {mad.contributions} commits
                        </span>
                        {mad.bio && (
                          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {mad.bio}
                          </p>
                        )}
                        {mad.createdAt && (
                          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                            Joined {new Date(mad.createdAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </a>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                  )}
                </div>
              </HoloPanel>
            </div>

            {/* Most active project */}
            <div data-community-card className="bento-span-4 h-full">
              <HoloPanel
                variant="glass"
                intensity={7}
                className="h-full overflow-hidden"
                innerClassName="flex h-full flex-col p-6 sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="relative [perspective:400px]">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 translate-y-2 rounded-full bg-teal-400/25 blur-lg"
                    />
                    <Image
                      src="/images/badge/lobotmostactiveproject.png"
                      alt={mapLabel}
                      width={64}
                      height={64}
                      className="relative h-16 w-16 object-contain [transform:rotateY(10deg)_rotateX(4deg)] drop-shadow-[0_12px_16px_rgba(15,118,110,0.35)]"
                      unoptimized
                    />
                  </div>
                  <Icon3D name="spark" tone="amber" size="md" glow />
                </div>
                <p className="mt-4 text-xs font-bold tracking-[0.18em] text-brand-700 uppercase dark:text-brand-300">
                  {mapLabel}
                </p>
                <div className="mt-4 flex flex-1 flex-col">
                  {map ? (
                    <a
                      href={`https://github.com/${map.full_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 flex-col gap-2 rounded-2xl border border-transparent p-2 transition-colors duration-200 hover:border-brand-200/80 hover:bg-brand-50/40 dark:hover:border-brand-400/25 dark:hover:bg-white/[0.03]"
                    >
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {map.name}
                      </span>
                      {map.description && (
                        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                          {map.description}
                        </p>
                      )}
                      <span className="mt-1 inline-flex w-fit rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                        {map.commits} commits
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {map.stargazers_count} stars{map.language ? ` · ${map.language}` : ""}
                      </span>
                    </a>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                  )}
                </div>
              </HoloPanel>
            </div>

            {/* Source signal slab */}
            <div data-community-card className="bento-span-3 h-full">
              <HoloPanel
                variant="solid"
                intensity={6}
                className="h-full overflow-hidden"
                innerClassName="flex h-full flex-col justify-between gap-6 p-6"
              >
                <div className="relative [perspective:500px]">
                  <div className="absolute -top-1 left-3 h-16 w-16 rounded-2xl bg-brand-400/20 blur-xl" aria-hidden="true" />
                  <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-[1.15rem] bg-gradient-to-br from-slate-800 via-[#0f2a33] to-[#07141a] text-brand-200 shadow-[0_8px_0_-2px_rgba(15,118,110,0.45),0_18px_26px_-14px_rgba(15,118,110,0.6)] [transform:rotateY(-14deg)_rotateX(8deg)]">
                    <GithubIcon className="h-8 w-8" />
                  </span>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    <a
                      href={GITHUB_ORG}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
                    >
                      {c.source}
                    </a>
                  </p>
                  <p className="mt-3 flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        stats.live
                          ? "animate-pulse bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]"
                          : "bg-slate-300 dark:bg-white/20"
                      }`}
                      title={stats.live ? "live" : undefined}
                    />
                    <span aria-hidden="true" className="beam-line w-16" />
                  </p>
                </div>
              </HoloPanel>
            </div>
          </BentoGrid>
        </Reveal>
      </SpatialSection>

      {/* 07 — CULTURE ORBIT BENTO */}
      <SpatialSection id="culture">
        <SectionHeader chapter="07" title={a.culture.title} />
        <Reveal className="mt-12" y={26}>
          <BentoGrid>
            {a.culture.items.map((cu, i) => {
              const v = cultureVisuals[i % cultureVisuals.length];
              const spans = [7, 5, 4, 4, 4, 4, 8];
              return (
                <BentoCard
                  key={cu.title}
                  span={spans[i] as 4 | 5 | 7 | 8}
                  variant={i === 0 ? "prism" : i === 6 ? "prism" : "glass"}
                  icon={v.icon}
                  iconTone={v.tone}
                  accent={v.accent}
                  index={String(i + 1).padStart(2, "0")}
                  title={cu.title}
                  desc={cu.desc}
                />
              );
            })}
          </BentoGrid>
        </Reveal>
      </SpatialSection>
    </>
  );
}
