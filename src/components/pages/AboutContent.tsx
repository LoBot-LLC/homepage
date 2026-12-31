"use client";

import Image from "next/image";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "../Providers";
import { GithubIcon } from "../Icons";
import { MagneticButton, PageHero, Section, SectionHead } from "../ui";
import AudioPlayer from "../ui/AudioPlayer";
import { Chapter, Counter, Parallax, Reveal, SplitText } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { Glyph } from "../Glyphs";
import type { CommunityStats } from "@/lib/github";
import { ZoneTag } from "../world/ZoneInstruments";
import { GITHUB_ORG } from "@/lib/site";
import { clearZonePairings, refreshZonePairings, setZoneSectionPairings } from "@/lib/zone-pairing";

const MISSION_GLYPHS = ["building", "bot", "unlock", "ruler"];
const CULTURE_GLYPHS = ["bolt", "bot", "heart", "eye", "users", "globe", "bulb"];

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
  { name: "Three.js", color: "#2dd4bf" },
  { name: "React Three Fiber", color: "#7dd3fc" },
  { name: "drei", color: "#a7f3ea" },
  { name: "GSAP + ScrollTrigger", color: "#88ce02" },
  { name: "Lenis", color: "#5eead4" },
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
  { name: "Playwright", color: "#2ead33" },
  { name: "tsx", color: "#3178c6" },
  { name: "ESLint", color: "#4b32c3" },
  { name: "dotenv", color: "#e9d758" },
];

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

export function AboutContent({ stats }: { stats: CommunityStats }) {
  const { t } = useApp();
  const a = t.about;
  const c = a.community;
  const pathname = usePathname();

  // Explicit zone ↔ section pairings for the 3D world: the anthem is the
  // company's origin (Z-00), the milestone timeline runs through the fracture
  // (Z-01), the values + stack form the lattice (Z-02), the community counters
  // stand as the monolith (Z-03), the mission logs think through the neural net
  // (Z-04), and the culture chapter is the closing portal (Z-05). The hero
  // keeps its static neural ZoneTag tether. Cleared on unmount so the next
  // route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "anthem" },
      { zone: 1, sectionId: "milestones" },
      { zone: 2, sectionId: "deliver" },
      { zone: 3, sectionId: "community" },
      { zone: 4, sectionId: "mission" },
      { zone: 5, sectionId: "culture" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  // One respective logo per stat, keyed by a stable slug (never by the
  // translated label): code brackets for developers, people for human
  // contributors, the robot for AI agents & bots, and the git marks
  // (commit / pull request / fork) for the activity counts. The glyphs
  // live in Glyphs.tsx; the tile below reuses the Mission-card emblem
  // style so the community grid speaks the same visual language.
  const statCards = [
    { key: "developers", icon: "code", value: stats.developers, suffix: "+", label: c.developers, note: c.developersNote },
    { key: "humans", icon: "users", value: stats.humans, label: c.humans },
    { key: "agents", icon: "bot", value: stats.agents, label: c.agents },
    { key: "contributions", icon: "gitCommit", value: stats.contributions, suffix: "+", label: c.contributions, note: c.contributionsNote },
    { key: "pulls", icon: "gitPullRequest", value: stats.pulls, label: c.pulls },
    { key: "forks", icon: "gitFork", value: stats.forks, label: c.forks },
  ];

  const mad = stats.mostActiveDeveloper;
  const madLabel = c.mostActiveDeveloper ?? "Most Active Developer";
  const map = stats.mostActiveProject;
  const mapLabel = c.mostActiveProject ?? "Most Active Project";

  return (
    <div className="relative">
      {/* Hero ↔ neural (Z-04): the static ZoneTag tether and the scroll
          pairing agree — the wrapper carries data-zone so scrolling the hero
          highlights its zone without being a numbered chapter. */}
      <div id="about-hero" data-zone="neural">
        <PageHero index="A1" eyebrow={a.eyebrow} title={a.title} subtitle={a.subtitle}>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href={GITHUB_ORG} external className="!px-5 !py-3">
              <GithubIcon className="h-4 w-4" />
              {c.source.split("—")[0].replace("Source:", "").trim() || "GitHub"}
            </MagneticButton>
            <MagneticButton href="/careers" variant="ghost" className="!px-5 !py-3">
              {t.nav.careers}
            </MagneticButton>
            <ZoneTag
              zone="neural"
              label={a.eyebrow}
              hint={t.product.problem.mapHint}
              className="ml-1"
            />
          </div>
        </PageHero>
      </div>

      {/* Anthem */}
      <Chapter index={0} id="anthem" label="Anthem">
        <Section className="pt-4">
          <ZoneCallSign zone={0} name="origin" />
          <FloatPanel
            max={4}
            lift={14}
            tether
            className="hud-frame relative overflow-hidden rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 shadow-[0_34px_96px_-52px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-10"
          >
            <span className="archive-lattice" aria-hidden="true" />
            <span className="hud-strip pointer-events-none absolute inset-x-7 top-3.5 sm:inset-x-10" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_80%_0%,rgba(45,212,191,0.14),transparent_70%)]" />
            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl">
                <SectionHead index="01" title={a.anthem.title} subtitle={a.anthem.desc} />
              </div>
              <div className="flex items-end gap-1 pb-1" aria-hidden="true">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span
                    key={i}
                    className="bar-breathe w-1 rounded-full bg-gradient-to-t from-teal-500/40 to-teal-300/90"
                    style={{ height: `${12 + Math.abs(Math.sin(i * 1.4)) * 34}px`, animationDelay: `${i * 0.08}s` }}
                  />
                ))}
              </div>
            </div>
            <AudioPlayer
              src="/audio/official company anthem.mp3"
              label={a.anthem.title}
              fallback={a.error || "Could not load audio"}
              className="relative mt-8"
            />
          </FloatPanel>
        </Section>
      </Chapter>

      {/* Mission — chapter index 4 == zone 4 (neural), like every chapter
          below: the engine resolves a chapter element to its data-chapter
          index, so chapter number == zone number keeps both directions of
          the pairing pointing at the same section. */}
      <Chapter index={4} id="mission" label="Mission">
        <Section>
          <ZoneCallSign zone={4} name="neural" />
          <SectionHead index="02" title={a.mission.title} />
          <div className="relative mt-14">
            {/* archive tether: one hairline threading the mission log */}
            <span
              className="pointer-events-none absolute top-2 bottom-2 left-4 hidden w-px bg-gradient-to-b from-teal-400/45 via-teal-400/15 to-transparent lg:block"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-5 lg:gap-3">
              {a.mission.items.map((mission, index) => {
                const float = index % 2 === 0 ? "lg:w-[88%]" : "lg:ml-auto lg:w-[90%]";
                return (
                  <Reveal key={mission.title} delay={index * 0.06} y={30}>
                    <Parallax distance={index % 2 === 0 ? 22 : 38} className={`relative ${float}`}>
                      <span
                        className="pointer-events-none absolute top-10 -left-5 hidden h-px w-5 bg-gradient-to-r from-teal-400/0 to-teal-400/45 lg:block"
                        aria-hidden="true"
                      />
                      <FloatPanel
                        max={8}
                        lift={20}
                        tether
                        className="transmission hud-frame relative overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_30px_84px_-48px_rgba(0,0,0,0.72)] backdrop-blur-md"
                      >
                        <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-60" aria-hidden="true" />
                        <div className="flex items-start gap-5">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                            <Glyph name={MISSION_GLYPHS[index]} className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] tracking-[0.24em] text-[var(--ink-mute)]" aria-hidden="true">
                              LOG 0{index + 1}
                            </p>
                            <h3 className="mt-1 text-[1rem] font-semibold text-[var(--ink)]">{mission.title}</h3>
                            <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{mission.desc}</p>
                          </div>
                        </div>
                      </FloatPanel>
                    </Parallax>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </Section>
      </Chapter>

      {/* Values + stack */}
      <Chapter index={2} id="deliver" label="Values">
        <Section>
          <ZoneCallSign zone={2} name="lattice" />
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <Reveal>
              <FloatPanel
                tether
                wrapperClassName="h-full lg:mr-3"
                className="hud-frame relative h-full overflow-hidden rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 shadow-[0_30px_84px_-48px_rgba(0,0,0,0.72)] backdrop-blur-md sm:p-9"
              >
                <span className="archive-lattice" aria-hidden="true" />
                <span className="hud-strip pointer-events-none absolute inset-x-7 top-3 opacity-60" aria-hidden="true" />
                <SectionHead align="left" index="03" title={a.deliver.title} />
                <ul className="mt-8 space-y-4">
                  {a.deliver.items.map((item, index) => (
                    <li key={item} className="group flex items-start gap-4 border-b border-[var(--edge)] pb-4 last:border-0">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-teal-300/70">0{index + 1}</span>
                      <span className="text-[0.94rem] leading-relaxed text-[var(--ink-soft)] transition group-hover:text-[var(--ink)]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </FloatPanel>
            </Reveal>
            <Reveal delay={0.08}>
              <Parallax distance={30}>
              <FloatPanel
                tether
                wrapperClassName="h-full lg:mt-8 lg:ml-3"
                className="hud-frame relative h-full overflow-hidden rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 shadow-[0_30px_84px_-48px_rgba(0,0,0,0.72)] backdrop-blur-md sm:p-9"
              >
                <span className="hud-strip pointer-events-none absolute inset-x-7 top-3 opacity-60" aria-hidden="true" />
                <SectionHead align="left" index="04" title={a.stack.title} subtitle={a.stack.subtitle} />
                <div className="mt-8 flex flex-wrap gap-2">
                  {STACK.map((tech) => (
                    <span
                      key={tech.name}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--edge)] bg-[var(--surface-2)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--ink-soft)] transition hover:border-teal-400/40 hover:text-[var(--ink)]"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tech.color }} />
                      {tech.name}
                    </span>
                  ))}
                </div>
              </FloatPanel>
              </Parallax>
            </Reveal>
          </div>
        </Section>
      </Chapter>

      {/* Milestones */}
      <Chapter index={1} id="milestones" label="Milestones">
        <Section>
          <ZoneCallSign zone={1} name="fracture" />
          <SectionHead index="05" title={a.milestones.title} />
          <ol className="relative mx-auto mt-14 max-w-4xl border-l border-[var(--edge-strong)] pl-8 sm:pl-12">
            <span
              className="pointer-events-none absolute top-0 -left-px h-32 w-px bg-gradient-to-b from-teal-300/60 to-transparent"
              aria-hidden="true"
            />
            {a.milestones.items.map((milestone, index) => (
              <li key={milestone.title} className="relative pb-10 last:pb-0">
                <span
                  className={`absolute top-2 -left-[41px] flex h-4 w-4 items-center justify-center rounded-full sm:-left-[57px] ${
                    index === a.milestones.items.length - 1
                      ? "bg-teal-300 shadow-[0_0_20px_4px_rgba(45,212,191,0.35)]"
                      : "border border-teal-400/50 bg-[var(--page)]"
                  }`}
                  aria-hidden="true"
                />
                <Reveal y={22}>
                  <Parallax distance={index % 2 === 0 ? 16 : 28} className={index % 2 === 0 ? "sm:mr-10" : "sm:ml-10"}>
                    <FloatPanel
                      lift={14}
                      tether
                      className="transmission hud-frame relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                    >
                      <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-60" aria-hidden="true" />
                      <p className="font-mono text-[10px] tracking-[0.24em] text-teal-300/80 uppercase">{milestone.date}</p>
                      <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">{milestone.title}</h3>
                      <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--ink-soft)]">{milestone.desc}</p>
                    </FloatPanel>
                  </Parallax>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>
      </Chapter>

      {/* Community — index 3 == zone 3 (monolith); also fixes the duplicate
          data-chapter=5 that community and culture both carried. */}
      <Chapter index={3} id="community" label="Community">
        <Section>
          <ZoneCallSign zone={3} name="monolith" />
          <SectionHead index="06" title={c.title} subtitle={c.subtitle} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
            {statCards.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 0.04} className={index % 3 === 1 ? "lg:mt-8" : index % 3 === 2 ? "lg:mt-3" : ""}>
                <FloatPanel
                  lift={18}
                  tether
                  wrapperClassName="h-full"
                  className="hud-frame relative h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                >
                  <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-55" aria-hidden="true" />
                  <span className="pointer-events-none absolute -top-10 -right-6 h-24 w-24 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20" />
                  {/* Respective logo for this stat. Decorative: the visible
                      label under the number already names the stat in every
                      locale, so the tile is hidden from assistive tech. */}
                  <span
                    data-testid={`community-stat-icon-${stat.key}`}
                    data-glyph={stat.icon}
                    aria-hidden="true"
                    className="relative mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300"
                  >
                    <Glyph name={stat.icon} className="h-5 w-5" />
                  </span>
                  <p className="font-display text-4xl text-[var(--ink)]">
                    <Counter value={stat.value} suffix={stat.suffix ?? ""} />
                  </p>
                  <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-[var(--ink-soft)] uppercase">{stat.label}</p>
                  {stat.note && <p className="mt-1 text-[11px] text-[var(--ink-mute)]">{stat.note}</p>}
                </FloatPanel>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 md:items-start">
            <Reveal>
              <FloatPanel
                lift={14}
                tether
                wrapperClassName="h-full md:mr-3"
                className="hud-frame flex h-full flex-col items-center rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 text-center shadow-[0_28px_80px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                  <GithubIcon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-teal-300/80 uppercase">{madLabel}</p>
                {mad ? (
                  <a
                    href={`https://github.com/${encodeURIComponent(mad.login)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex flex-col items-center gap-2 rounded-2xl p-3 transition hover:bg-teal-400/[0.06]"
                  >
                    {mad.avatarUrl ? (
                      <Image
                        src={mad.avatarUrl}
                        alt={`${mad.name} avatar`}
                        width={88}
                        height={88}
                        className="h-20 w-20 rounded-full ring-2 ring-teal-400/30"
                        unoptimized
                      />
                    ) : (
                      <span className="h-20 w-20 rounded-full bg-teal-400/15" aria-hidden="true" />
                    )}
                    <span className="text-lg font-semibold text-[var(--ink)]">{mad.name}</span>
                    <span className="font-mono text-[11px] text-[var(--ink-mute)]">@{mad.login}</span>
                    <span className="rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-0.5 font-mono text-[10px] text-teal-300">
                      {mad.contributions} commits
                    </span>
                    {mad.bio && <p className="mt-1 max-w-[240px] text-[11.5px] leading-snug text-[var(--ink-mute)]">{mad.bio}</p>}
                  </a>
                ) : (
                  <p className="mt-4 text-sm text-[var(--ink-mute)]">—</p>
                )}
              </FloatPanel>
            </Reveal>

            <Reveal delay={0.06}>
              <Parallax distance={26}>
              <FloatPanel
                lift={14}
                tether
                wrapperClassName="h-full md:mt-6 md:ml-3"
                className="hud-frame flex h-full flex-col items-center rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 text-center shadow-[0_28px_80px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
              >
                <Image
                  src="/images/badge/lobotmostactiveproject.png"
                  alt={mapLabel}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                  unoptimized
                />
                <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-teal-300/80 uppercase">{mapLabel}</p>
                {map ? (
                  <a
                    href={map.url ?? GITHUB_ORG}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex flex-col items-center gap-1.5 rounded-2xl p-3 transition hover:bg-teal-400/[0.06]"
                  >
                    <span className="text-lg font-semibold text-[var(--ink)]">{map.name}</span>
                    <span className="rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-0.5 font-mono text-[10px] text-teal-300">
                      {map.commits} commits
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-mute)]">
                      {map.stargazers_count} ★ {map.language ? `· ${map.language}` : ""}
                    </span>
                  </a>
                ) : (
                  <p className="mt-4 text-sm text-[var(--ink-mute)]">—</p>
                )}
              </FloatPanel>
              </Parallax>
            </Reveal>
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-center font-mono text-[10px] tracking-[0.14em] text-[var(--ink-mute)] uppercase">
            <GithubIcon className="h-3.5 w-3.5" />
            <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" className="hover:text-teal-300">
              {c.source}
            </a>
            {stats.live && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="live" />}
          </p>
        </Section>
      </Chapter>

      {/* Culture */}
      <Chapter index={5} id="culture" label="Culture">
        <Section className="pt-0">
          <ZoneCallSign zone={5} name="portal" />
          <SectionHead index="07" title={a.culture.title} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
            {a.culture.items.map((culture, index) => (
              <Reveal
                key={culture.title}
                delay={index * 0.05}
                className={["lg:mt-0", "lg:mt-10", "lg:mt-4", "lg:mt-14"][index % 4] ?? ""}
              >
                <Parallax distance={[22, 44, 32, 54][index % 4] ?? 30}>
                  <FloatPanel
                    max={7}
                    lift={18}
                    tether
                    wrapperClassName="h-full"
                    className="transmission h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-55" aria-hidden="true" />
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                      <Glyph name={CULTURE_GLYPHS[index] ?? "spark"} className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="mt-5 font-semibold text-[var(--ink)]">{culture.title}</h3>
                    <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">{culture.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14">
            <SplitText
              as="p"
              text={a.subtitle}
              className="mx-auto max-w-3xl text-center text-lg leading-relaxed text-[var(--ink-soft)]"
              stagger={0.02}
            />
          </Reveal>
        </Section>
      </Chapter>
    </div>
  );
}
