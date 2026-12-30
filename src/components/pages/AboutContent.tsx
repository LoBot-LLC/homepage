"use client";

import Image from "next/image";
import { useApp } from "../Providers";
import { ArrowRight, GithubIcon } from "../Icons";
import { ActionLink, Chip, PageHero, Reveal, Section, SectionHead } from "../ui";
import AudioPlayer from "../ui/AudioPlayer";
import { Glyph } from "../Glyphs";
import type { CommunityStats } from "@/lib/github";
import { GITHUB_ORG } from "@/lib/site";

const MISSION_GLYPHS = ["building", "bot", "unlock", "ruler"];
const CULTURE_GLYPHS = ["bolt", "bot", "heart", "eye", "users", "globe", "bulb"];
const STACK = [
  "TypeScript", "JavaScript", "Next.js", "React", "Node.js", "Tailwind CSS", "PostgreSQL", "Drizzle ORM", "Supabase",
  "Upstash Redis", "Three.js", "React Three Fiber", "GSAP + ScrollTrigger", "Lenis", "Vercel", "Cloudflare Workers",
  "GitHub API", "HTML / CSS", "Playwright", "ESLint",
];

export function AboutContent({ stats }: { stats: CommunityStats }) {
  const { t } = useApp();
  const a = t.about;
  const c = a.community;
  const statCards = [
    { key: "developers", icon: "code", value: stats.developers, suffix: "+", label: c.developers, note: c.developersNote },
    { key: "humans", icon: "users", value: stats.humans, label: c.humans },
    { key: "agents", icon: "bot", value: stats.agents, label: c.agents },
    { key: "contributions", icon: "gitCommit", value: stats.contributions, suffix: "+", label: c.contributions, note: c.contributionsNote },
    { key: "pulls", icon: "gitPullRequest", value: stats.pulls, label: c.pulls },
    { key: "forks", icon: "gitFork", value: stats.forks, label: c.forks },
  ];
  const mad = stats.mostActiveDeveloper;
  const map = stats.mostActiveProject;

  return (
    <div className="about-page">
      <PageHero index="A1" eyebrow={a.eyebrow} title={a.title} subtitle={a.subtitle}>
        <ActionLink href={GITHUB_ORG} external><GithubIcon className="h-4 w-4" />{c.source.split("—")[0].replace("Source:", "").trim() || "GitHub"}</ActionLink>
        <ActionLink href="/careers" variant="ghost">{t.nav.careers}<ArrowRight className="h-4 w-4" /></ActionLink>
      </PageHero>

      <Section id="anthem">
        <Reveal className="anthem-panel">
          <SectionHead index="01" title={a.anthem.title} subtitle={a.anthem.desc} />
          <div className="anthem-panel__wave" aria-hidden="true">{Array.from({ length: 32 }, (_, index) => <span key={index} style={{ height: `${12 + Math.abs(Math.sin(index * 1.4)) * 35}px` }} />)}</div>
          <AudioPlayer src="/audio/official company anthem.mp3" label={a.anthem.title} fallback={a.error || "Could not load audio"} className="relative mt-8" />
        </Reveal>
      </Section>

      <Section id="mission">
        <SectionHead index="02" title={a.mission.title} />
        <div className="card-grid mission-grid">
          {a.mission.items.map((mission, index) => (
            <Reveal key={mission.title} delay={index * 0.05}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={MISSION_GLYPHS[index]} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{mission.title}</h3><p>{mission.desc}</p></article></Reveal>
          ))}
        </div>
      </Section>

      <Section id="deliver">
        <div className="values-stack">
          <Reveal className="panel panel--flat values-panel">
            <SectionHead index="03" title={a.deliver.title} />
            <ol className="value-list">{a.deliver.items.map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}</ol>
          </Reveal>
          <Reveal className="panel panel--flat values-panel" delay={0.08}>
            <SectionHead index="04" title={a.stack.title} subtitle={a.stack.subtitle} />
            <div className="stack-cloud">{STACK.map((tech) => <span key={tech}><i />{tech}</span>)}</div>
          </Reveal>
        </div>
      </Section>

      <Section id="milestones">
        <SectionHead index="05" title={a.milestones.title} />
        <ol className="timeline">
          {a.milestones.items.map((milestone) => (
            <li className="timeline__item" key={milestone.title} data-space-reveal>
              <time>{milestone.date}</time><h3>{milestone.title}</h3><p>{milestone.desc}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="community">
        <SectionHead index="06" title={c.title} subtitle={c.subtitle} />
        <div className="community-grid">
          {statCards.map((stat, index) => (
            <Reveal key={stat.key} delay={index * 0.04}>
              <article className="community-card" data-testid={`community-stat-icon-${stat.key}`} data-glyph={stat.icon}>
                <span className="community-card__icon"><Glyph name={stat.icon} className="h-5 w-5" /></span>
                <strong>{stat.value.toLocaleString()}{stat.suffix ?? ""}</strong><p>{stat.label}</p>{stat.note ? <small>{stat.note}</small> : null}
              </article>
            </Reveal>
          ))}
        </div>
        <div className="community-features">
          <Reveal className="community-feature">
            <GithubIcon className="h-6 w-6 accent" /><h3>{c.mostActiveDeveloper ?? "Most Active Developer"}</h3>
            {mad ? <a href={`https://github.com/${encodeURIComponent(mad.login)}`} target="_blank" rel="noopener noreferrer"><span>{mad.name}</span><p>@{mad.login} · {mad.contributions} commits</p>{mad.avatarUrl ? <Image src={mad.avatarUrl} alt={`${mad.name} avatar`} width={64} height={64} className="community-avatar" unoptimized /> : null}{mad.bio ? <p>{mad.bio}</p> : null}</a> : <span>—</span>}
          </Reveal>
          <Reveal className="community-feature" delay={0.06}>
            <Image src="/images/badge/lobotmostactiveproject.png" alt={c.mostActiveProject ?? "Most Active Project"} width={54} height={54} className="community-project-badge" unoptimized />
            <h3>{c.mostActiveProject ?? "Most Active Project"}</h3>
            {map ? <a href={map.url ?? GITHUB_ORG} target="_blank" rel="noopener noreferrer"><span>{map.name}</span><p>{map.commits} commits · {map.stargazers_count} ★ {map.language ? `· ${map.language}` : ""}</p></a> : <span>—</span>}
          </Reveal>
        </div>
        <p className="community-source"><GithubIcon className="h-3.5 w-3.5" /><a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer">{c.source}</a>{stats.live ? <Chip>{t.common.live}</Chip> : null}</p>
      </Section>

      <Section id="culture">
        <SectionHead index="07" title={a.culture.title} />
        <div className="card-grid culture-grid">
          {a.culture.items.map((culture, index) => (
            <Reveal key={culture.title} delay={index * 0.04}><article className="space-card"><div className="space-card__top"><span className="space-card__icon"><Glyph name={CULTURE_GLYPHS[index] ?? "spark"} /></span><span className="space-card__index">0{index + 1}</span></div><h3>{culture.title}</h3><p>{culture.desc}</p></article></Reveal>
          ))}
        </div>
        <p className="about-page__closing">{a.subtitle}</p>
      </Section>
    </div>
  );
}
