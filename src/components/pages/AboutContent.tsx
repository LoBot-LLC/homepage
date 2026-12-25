"use client";

import Image from "next/image";
import { useApp } from "../Providers";
import { GithubIcon } from "../Icons";
import { PageHero, Section, SectionHeader } from "../ui";
import { Emblem3D, type EmblemKind } from "../ui/Emblem3D";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import AudioPlayer from "../ui/AudioPlayer";
import type { CommunityStats } from "@/lib/github";
import { GITHUB_ORG } from "@/lib/site";

const missionEmblems: EmblemKind[] = ["factory", "brain", "cube", "layers"];
const cultureEmblems: EmblemKind[] = ["bolt", "nodes", "heart", "search", "users", "globe", "spark"];

const STACK = [
  { name: "TypeScript", color: "#3178c6" },
  { name: "JavaScript", color: "#f7df1e" },
  { name: "Next.js", color: "#888888" },
  { name: "React", color: "#61dafb" },
  { name: "Three.js", color: "#14b8a6" },
  { name: "GSAP", color: "#88ce02" },
  { name: "Lenis", color: "#2dd4bf" },
  { name: "WebGL / GLSL", color: "#38bdf8" },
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

export function AboutContent({ stats }: { stats: CommunityStats }) {
  const { t } = useApp();
  const a = t.about;
  const c = a.community;

  const statCards = [
    { value: `${stats.developers}+`, label: c.developers, note: c.developersNote },
    { value: stats.humans, label: c.humans },
    { value: stats.agents, label: c.agents },
    { value: `${stats.contributions}+`, label: c.contributions, note: c.contributionsNote },
    { value: stats.pulls, label: c.pulls },
    { value: stats.forks, label: c.forks },
  ];

  const mad = stats.mostActiveDeveloper;
  const madLabel = c.mostActiveDeveloper ?? "Most Active Developer";
  const map = stats.mostActiveProject;
  const mapLabel = c.mostActiveProject ?? "Most Active Project";

  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} subtitle={a.subtitle} />

      {/* 3D HOLOGRAPHIC ANTHEM DECK */}
      <Section id="anthem" className="pt-8">
        <div data-gsap="scale-in" className="monolith hud-corners grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[auto_1fr]">
          {/* Spinning 3D Holographic Disc */}
          <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border-2 border-teal-400/50 bg-gradient-to-br from-[#061822] via-[#0a2d36] to-[#0f766e] shadow-[0_0_45px_rgba(45,212,191,0.35)]">
            <div className="animate-spin-slow absolute inset-2 rounded-full border border-dashed border-teal-300/60" />
            <div className="absolute inset-6 rounded-full border border-cyan-300/40" />
            <div className="h-8 w-8 rounded-full border-2 border-teal-300 bg-[#050d15] shadow-[0_0_16px_#2dd4bf]" />
          </div>
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-teal-700 uppercase dark:text-teal-300">
              AUDIO // OFFICIAL ANTHEM
            </span>
            <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">{a.anthem.title}</h2>
            <p className="mt-2 text-sm text-slate-700 dark:text-teal-50/75">{a.anthem.desc}</p>
            <div className="mt-5">
              <AudioPlayer
                src="/audio/official company anthem.mp3"
                label={a.anthem.title}
                fallback={a.error || "Could not load audio"}
                className="max-w-lg"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* MISSION — ASYMMETRIC BENTO */}
      <Section id="mission" className="pt-8">
        <SectionHeader eyebrow="01 // MISSION" title={a.mission.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-gsap="stagger">
          {a.mission.items.map((m, i) => (
            <Tilt3DCard key={m.title} className={`rounded-[1.5rem] ${i === 0 ? "sm:col-span-2" : ""} ${i === 3 ? "sm:col-span-2" : ""}`}>
              <div className="monolith monolith-hover group flex h-full flex-col justify-between p-7">
                <Emblem3D kind={missionEmblems[i]} tone={i % 2 === 0 ? "teal" : "emerald"} size="lg" />
                <div className="mt-6">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">{m.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{m.desc}</p>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>

      {/* VALUES + 46-CHIP STACK CLOUD */}
      <Section id="deliver">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="monolith hud-corners p-8" data-gsap="fade-up">
            <SectionHeader center={false} eyebrow="02 // VALUES" title={a.deliver.title} />
            <ul className="mt-8 space-y-4">
              {a.deliver.items.map((d, i) => (
                <li key={d} className="flex items-start gap-4 text-sm leading-relaxed text-slate-800 sm:text-base dark:text-teal-50/85">
                  <span className="mt-0.5 font-mono text-xs font-black text-teal-600 dark:text-teal-300">
                    0{i + 1}
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div className="monolith hud-corners p-8" data-gsap="fade-up">
            <SectionHeader center={false} eyebrow="03 // ARCHITECTURE" title={a.stack.title} subtitle={a.stack.subtitle} />
            <div className="mt-8 flex flex-wrap gap-2">
              {STACK.map((s) => (
                <span
                  key={s.name}
                  className="inline-flex items-center gap-2 rounded-lg border border-teal-900/12 bg-white/75 px-3 py-1.5 font-mono text-xs font-bold text-slate-800 shadow-xs backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-teal-400 dark:border-teal-300/20 dark:bg-teal-400/10 dark:text-teal-50"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ALTERNATING 3D JOURNEY SPINE */}
      <Section id="milestones">
        <SectionHeader eyebrow="04 // TIMELINE" title={a.milestones.title} />
        <ol className="relative mx-auto mt-14 max-w-4xl space-y-8" data-gsap="stagger">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-5 w-[2px] bg-gradient-to-b from-teal-400 via-cyan-400 to-emerald-400 opacity-65 md:left-1/2 md:-translate-x-1/2"
          />
          {a.milestones.items.map((m, i) => {
            const isLeft = i % 2 === 0;
            const isLast = i === a.milestones.items.length - 1;
            return (
              <li key={m.title} className={`relative pl-14 md:w-1/2 md:pl-0 ${isLeft ? "md:pr-10 md:text-right" : "md:ml-auto md:pl-10"}`}>
                <span
                  className={`absolute top-6 left-[11px] h-5 w-5 rounded-full border-2 border-white shadow-[0_0_14px_#2dd4bf] dark:border-[#03080f] md:left-auto ${
                    isLeft ? "md:-right-[10px]" : "md:-left-[10px]"
                  } ${isLast ? "animate-pulse bg-emerald-400" : "bg-teal-400"}`}
                />
                <Tilt3DCard intensity={5} className="rounded-[1.5rem]">
                  <div className="monolith monolith-hover p-6 text-left">
                    <p className="font-mono text-xs font-bold tracking-widest text-teal-700 uppercase dark:text-teal-300">
                      {m.date}
                    </p>
                    <h3 className="mt-2 text-xl font-black text-slate-900 dark:text-white">{m.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{m.desc}</p>
                  </div>
                </Tilt3DCard>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* LIVE COMMUNITY STATS PODIUM */}
      <Section id="community">
        <SectionHeader eyebrow="05 // OPEN SOURCE" title={c.title} subtitle={c.subtitle} />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
          {statCards.map((s) => (
            <Tilt3DCard key={s.label} className="rounded-[1.5rem]">
              <div className="monolith monolith-hover hud-corners h-full p-7 text-center">
                <p className="text-gradient font-mono text-5xl font-black">{s.value}</p>
                <p className="mt-3 font-bold text-slate-900 dark:text-white">{s.label}</p>
                {s.note && <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-teal-200/60">{s.note}</p>}
              </div>
            </Tilt3DCard>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-6" data-gsap="stagger">
          <Tilt3DCard className="w-full max-w-xs rounded-[1.5rem]">
            <div className="monolith monolith-hover flex h-full flex-col items-center p-7 text-center">
              <div className="emblem-3d flex h-12 w-12 items-center justify-center rounded-xl border border-teal-400/50 bg-teal-500/15 text-teal-700 dark:text-teal-200">
                <GithubIcon className="h-6 w-6" />
              </div>
              <p className="mt-4 font-mono text-[11px] font-bold tracking-widest text-teal-700 uppercase dark:text-teal-300">{madLabel}</p>
              <div className="mt-4">
                {mad ? (
                  <a href={`https://github.com/${encodeURIComponent(mad.login)}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-teal-500/10">
                    {mad.avatarUrl ? (
                      <Image src={mad.avatarUrl} alt={`${mad.name} avatar`} width={84} height={84} className="h-20 w-20 rounded-full ring-2 ring-teal-400/60" unoptimized />
                    ) : (
                      <span className="h-20 w-20 rounded-full bg-teal-500/20" aria-hidden="true" />
                    )}
                    <span className="text-lg font-black text-slate-900 dark:text-white">{mad.name}</span>
                    <span className="font-mono text-xs text-slate-500 dark:text-teal-200/70">@{mad.login}</span>
                    <span className="rounded-md bg-teal-500/15 px-3 py-0.5 font-mono text-xs font-bold text-teal-800 dark:text-teal-200">{mad.contributions} commits</span>
                  </a>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                )}
              </div>
            </div>
          </Tilt3DCard>

          <Tilt3DCard className="w-full max-w-xs rounded-[1.5rem]">
            <div className="monolith monolith-hover flex h-full flex-col items-center p-7 text-center">
              <Image src="/images/badge/lobotmostactiveproject.png" alt={mapLabel} width={68} height={68} className="h-16 w-16 object-contain" unoptimized />
              <p className="mt-4 font-mono text-[11px] font-bold tracking-widest text-teal-700 uppercase dark:text-teal-300">{mapLabel}</p>
              <div className="mt-4">
                {map ? (
                  <a href={`https://github.com/${map.full_name}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-teal-500/10">
                    <span className="text-lg font-black text-slate-900 dark:text-white">{map.name}</span>
                    {map.description && <p className="max-w-[220px] text-xs text-slate-600 dark:text-teal-50/75">{map.description}</p>}
                    <span className="rounded-md bg-teal-500/15 px-3 py-0.5 font-mono text-xs font-bold text-teal-800 dark:text-teal-200">{map.commits} commits</span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-teal-200/65">
                      {map.stargazers_count} stars{map.language ? ` · ${map.language}` : ""}
                    </span>
                  </a>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                )}
              </div>
            </div>
          </Tilt3DCard>
        </div>

        <p className="mt-8 flex items-center justify-center gap-2 text-center font-mono text-xs text-slate-600 dark:text-teal-200/70">
          <GithubIcon className="h-4 w-4" />
          <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" className="hover:underline">{c.source}</a>
          {stats.live ? <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" title="live" /> : null}
        </p>
      </Section>

      {/* CULTURE BENTO WITH 3D EMBLEMS */}
      <Section id="culture">
        <SectionHeader eyebrow="06 // CULTURE" title={a.culture.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-gsap="stagger">
          {a.culture.items.map((cu, i) => (
            <Tilt3DCard key={cu.title} className={`rounded-[1.5rem] ${i === 6 ? "sm:col-span-2 lg:col-span-2" : ""}`}>
              <div className="monolith monolith-hover group h-full p-7">
                <Emblem3D kind={cultureEmblems[i]} tone={i % 2 === 0 ? "teal" : "sky"} size="md" />
                <h3 className="mt-5 text-lg font-black text-slate-900 dark:text-white">{cu.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">{cu.desc}</p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </Section>
    </>
  );
}
