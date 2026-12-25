"use client";

import Image from "next/image";
import { useApp } from "../Providers";
import { GithubIcon } from "../Icons";
import { Section, SectionHeader } from "../ui";
import AudioPlayer from "../ui/AudioPlayer";
import { Reveal } from "../Reveal";
import { AboutScene3D } from "../three/AboutScene3D";
import type { CommunityStats } from "@/lib/github";
import { GITHUB_ORG } from "@/lib/site";

const missionIcons = ["🏢", "🤖", "🔓", "📐"];
const cultureIcons = ["⚡", "🤖", "❤️", "🔍", "🤝", "🌏", "💡"];
const STACK = [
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
      <div className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-36 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/20" />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full opacity-35 md:w-[62%] md:opacity-100 lg:w-[58%]"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 34%)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 34%)",
          }}
        >
          <AboutScene3D className="h-full w-full" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
            {a.eyebrow}
          </span>
          <h1 className="animate-fade-up mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] dark:text-white">
            {a.title}
          </h1>
          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            {a.subtitle}
          </p>
        </div>
      </div>

      <Section id="anthem">
        <Reveal className="mx-auto max-w-4xl">
          <div className="rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-brand-50/60 via-white to-teal-50/40 p-8 shadow-sm sm:p-10 dark:border-white/10 dark:from-[#08161c] dark:via-white/[0.03] dark:to-[#061116]">
            <SectionHeader title={a.anthem.title} subtitle={a.anthem.desc} />
            <div className="mt-8">
              <AudioPlayer
                src="/audio/official company anthem.mp3"
                label={a.anthem.title}
                fallback={a.error || "Could not load audio"}
                className="mx-auto max-w-lg"
              />
            </div>
          </div>
        </Reveal>
      </Section>

      <Section id="mission" className="pt-4">
        <Reveal>
          <SectionHeader title={a.mission.title} />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {a.mission.items.map((m, i) => (
            <Reveal key={m.title} delay={i * 0.06} className="h-full">
              <div className="card card-hover h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {missionIcons[i]}
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{m.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="deliver" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className="card h-full p-8">
              <SectionHeader center={false} title={a.deliver.title} />
              <ul className="mt-8 space-y-4">
                {a.deliver.items.map((d) => (
                  <li key={d} className="flex items-start gap-3.5 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-brand-500 to-teal-400" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="h-full">
            <div className="card h-full p-8">
              <SectionHeader center={false} title={a.stack.title} subtitle={a.stack.subtitle} />
              <div className="mt-8 flex flex-wrap gap-2.5">
                {STACK.map((s) => (
                  <span key={s.name} className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs sm:text-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section id="milestones">
        <Reveal>
          <SectionHeader title={a.milestones.title} />
        </Reveal>
        <ol className="relative mx-auto mt-12 max-w-3xl border-l-2 border-brand-200 pl-8 dark:border-brand-500/30">
          {a.milestones.items.map((m, i) => (
            <li key={m.title} className="relative mb-8 last:mb-0">
              <span className={`absolute top-6 -left-[41px] h-5 w-5 rounded-full border-4 border-white dark:border-[#05070d] ${i === a.milestones.items.length - 1 ? "animate-pulse bg-teal-400" : "bg-brand-500"}`} />
              <Reveal delay={Math.min(i, 4) * 0.05}>
                <div className="card card-hover">
                  <p className="text-xs font-bold tracking-wider text-brand-600 uppercase dark:text-brand-300">{m.date}</p>
                  <h3 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">{m.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">{m.desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="community" className="bg-slate-50/75 dark:bg-white/[0.015]">
        <Reveal>
          <SectionHeader title={c.title} subtitle={c.subtitle} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05} className="h-full">
              <div className="card card-hover h-full text-center">
                <p className="text-gradient text-4xl font-extrabold">{s.value}</p>
                <p className="mt-2 font-bold text-slate-900 dark:text-white">{s.label}</p>
                {s.note && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-6">
          <Reveal className="w-full max-w-xs">
            <div className="card card-hover flex h-full w-full flex-col items-center text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <GithubIcon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-xs font-bold tracking-wider text-brand-600 uppercase dark:text-brand-300">{madLabel}</p>
              <div className="mt-3">
                {mad ? (
                  <a href={`https://github.com/${encodeURIComponent(mad.login)}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-brand-50/60 dark:hover:bg-white/5">
                    {mad.avatarUrl ? (
                      <Image src={mad.avatarUrl} alt={`${mad.name} avatar`} width={80} height={80} className="h-20 w-20 rounded-full ring-2 ring-brand-200 dark:ring-brand-500/40" unoptimized />
                    ) : (
                      <span className="h-20 w-20 rounded-full bg-brand-500/20" aria-hidden="true" />
                    )}
                    <span className="text-lg font-bold text-slate-900 dark:text-white">{mad.name}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">@{mad.login}</span>
                    <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{mad.contributions} commits</span>
                    {mad.bio && <p className="mt-1 max-w-[200px] text-xs text-slate-500 dark:text-slate-400">{mad.bio}</p>}
                    {mad.createdAt && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Joined {new Date(mad.createdAt).toLocaleDateString()}</p>}
                  </a>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                )}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="w-full max-w-xs">
            <div className="card card-hover flex h-full w-full flex-col items-center text-center">
              <Image src="/images/badge/lobotmostactiveproject.png" alt={mapLabel} width={64} height={64} className="h-16 w-16 object-contain" unoptimized />
              <p className="mt-3 text-xs font-bold tracking-wider text-brand-600 uppercase dark:text-brand-300">{mapLabel}</p>
              <div className="mt-3">
                {map ? (
                  <a href={`https://github.com/${map.full_name}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-brand-50/60 dark:hover:bg-white/5">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">{map.name}</span>
                    {map.description && <p className="max-w-[220px] text-xs text-slate-500 dark:text-slate-400">{map.description}</p>}
                    <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{map.commits} commits</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {map.stargazers_count} stars{map.language ? ` · ${map.language}` : ""}
                    </span>
                  </a>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
                )}
              </div>
            </div>
          </Reveal>
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
          <GithubIcon className="h-4 w-4" />
          <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" className="hover:underline">{c.source}</a>
          {stats.live ? <span className="h-2 w-2 rounded-full bg-emerald-500" title="live" /> : null}
        </p>
      </Section>

      <Section id="culture">
        <Reveal>
          <SectionHeader title={a.culture.title} />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {a.culture.items.map((cu, i) => (
            <Reveal key={cu.title} delay={i * 0.05} className={`h-full ${i === 6 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
              <div className="card card-hover h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                  {cultureIcons[i]}
                </div>
                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{cu.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{cu.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
