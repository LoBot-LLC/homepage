"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, useApp, type Lang } from "../Providers";
import { ArrowLeft, ArrowRight, LoBotMark } from "../Icons";
import { MagneticButton, PageHero, Section } from "../ui";
import { Chapter, Parallax, Reveal, SplitText } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { ZoneTag } from "../world/ZoneInstruments";
import type { PublicPost } from "@/lib/blog";
import { TECNO_LAUNCH_URL, TECNO_URL } from "@/lib/site";
import { clearZonePairings, refreshZonePairings, setZoneSectionPairings } from "@/lib/zone-pairing";

function formatDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOCALES[lang], {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function readingTime(body: string[]) {
  const words = body
    .filter(
      (paragraph) =>
        !paragraph.startsWith("__IMAGE__:") &&
        !paragraph.startsWith("__VIDEO__:") &&
        !paragraph.startsWith("__SUBTITLE__:") &&
        paragraph !== "__CAREERS_CTA__" &&
        paragraph !== "__LAUNCH_CTA__" &&
        paragraph !== "__CTA__",
    )
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function renderTextWithCitations(text: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, index) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (match) {
      const n = match[1];
      return (
        <a
          key={`cite-${n}-${index}`}
          href={`#ref-${n}`}
          className="font-medium text-teal-300 no-underline hover:underline"
          aria-label={`Reference ${n}`}
        >
          [{n}]
        </a>
      );
    }
    return part ? <span key={`txt-${index}`}>{part}</span> : null;
  });
}

function renderBodyBlock(block: string, index: number) {
  if (block === "__CAREERS_CTA__" || block === "__LAUNCH_CTA__" || block === "__CTA__") {
    return null;
  }
  if (block.startsWith("__IMAGE__:")) {
    const payload = block.slice("__IMAGE__:".length);
    const [src = "", alt = "", caption = ""] = payload.split("|");
    return (
      <figure key={index} className="my-10">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--surface-2)]">
          <Image src={src.trim()} alt={alt.trim()} fill className="object-cover" sizes="(min-width: 768px) 768px, 100vw" />
        </div>
        {caption.trim() ? (
          <figcaption className="mt-3 text-center font-mono text-[10.5px] tracking-[0.12em] text-[var(--ink-mute)] uppercase">
            {caption.trim()}
          </figcaption>
        ) : null}
      </figure>
    );
  }
  if (block.startsWith("__VIDEO__:")) {
    const payload = block.slice("__VIDEO__:".length);
    const [src = "", label = "", caption = ""] = payload.split("|");
    const trimmedSrc = src.trim();
    if (!trimmedSrc) return null;
    return (
      <figure key={index} className="my-10">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-black">
          <video
            controls
            playsInline
            preload="metadata"
            {...({ loading: "lazy" } as Record<string, string>)}
            width={1280}
            height={720}
            className="h-full w-full"
            aria-label={label.trim() || undefined}
          >
            <source src={trimmedSrc} type="video/mp4" />
          </video>
        </div>
        {caption.trim() ? (
          <figcaption className="mt-3 text-center font-mono text-[10.5px] tracking-[0.12em] text-[var(--ink-mute)] uppercase">
            {caption.trim()}
          </figcaption>
        ) : null}
      </figure>
    );
  }
  if (block.startsWith("__SUBTITLE__:")) {
    const text = block.slice("__SUBTITLE__:".length).trim();
    return (
      <div key={index} className="mt-12">
        <h2 className="font-display text-[1.6rem] leading-tight text-[var(--ink)]">{text}</h2>
        <div className="mt-3 h-px w-16 bg-gradient-to-r from-teal-300 to-transparent" />
      </div>
    );
  }
  return (
    <p key={index} className="whitespace-pre-line">
      {renderTextWithCitations(block)}
    </p>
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

export function BlogList({ posts }: { posts: PublicPost[] }) {
  const { t, lang } = useApp();
  const pathname = usePathname();
  const [featured, ...rest] = posts;
  const featuredTr = featured ? (featured.translations[lang] ?? featured.translations.en) : null;

  // Explicit zone ↔ section pairings for the 3D world: the dispatch desk is
  // the origin (Z-00) and the post constellation maps to the lattice (Z-02).
  // Cleared on unmount so the next route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "blog-hero" },
      { zone: 2, sectionId: "posts" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  return (
    <div className="relative">
      <div id="blog-hero" data-zone="origin">
        <PageHero index="B1" eyebrow={t.blog.eyebrow} title={t.blog.title} subtitle={t.blog.subtitle}>
          <ZoneTag zone="origin" label={t.blog.eyebrow} hint={t.product.problem.mapHint} />
        </PageHero>
      </div>

      {/* Chapter index 2 == zone 2 (lattice): the engine resolves a chapter
          element to its data-chapter index, so the post constellation pairs
          with the lattice in both directions. */}
      <Chapter index={2} id="posts" label="Posts">
        <Section className="pt-4">
          <ZoneCallSign zone={2} name="lattice" />
          {posts.length === 0 ? (
            <FloatPanel
              lift={12}
              tether
              className="rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-8 text-center text-[var(--ink-soft)] backdrop-blur-md"
            >
              <p>{t.blog.empty}</p>
            </FloatPanel>
          ) : (
            <>
              <div className="relative mb-8 hidden items-center gap-3 font-mono text-[9.5px] tracking-[0.26em] text-[var(--ink-mute)] uppercase lg:flex" aria-hidden="true">
                <span className="hud-dot" />
                transmission log · {String(posts.length).padStart(2, "0")} entries
                <span className="hud-strip ml-3 flex-1 opacity-60" />
              </div>
              {featured && featuredTr && (
                <Reveal y={36}>
                  <Parallax distance={26} className="relative lg:w-[96%]">
                    <span
                      className="pointer-events-none absolute -top-3 left-8 hidden h-px w-24 bg-gradient-to-r from-teal-400/50 to-transparent lg:block"
                      aria-hidden="true"
                    />
                  <FloatPanel
                    max={4}
                    lift={14}
                    tether
                    className="hud-frame relative overflow-hidden rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] shadow-[0_34px_96px_-52px_rgba(0,0,0,0.75)] backdrop-blur-md"
                  >
                  <Link
                    href={`/blog/${featured.slug}`}
                    data-testid="blog-card"
                    className="group relative grid h-full overflow-hidden rounded-[2rem] lg:grid-cols-[1.05fr_0.95fr]"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-8 top-3 z-10 opacity-60" aria-hidden="true" />
                    <div className="relative min-h-[260px] overflow-hidden bg-[#04110f]">
                      {featured.coverImage ? (
                        <Image
                          src={featured.coverImage}
                          alt=""
                          fill
                          className="object-cover transition duration-[900ms] group-hover:scale-[1.05]"
                          sizes="(min-width: 1024px) 640px, 100vw"
                          priority
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <LoBotMark className="h-24 w-24 text-white/85" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#04060b]/60 via-transparent to-transparent" />
                      <span className="absolute top-5 left-5 rounded-full border border-white/25 bg-black/40 px-3 py-1 font-mono text-[9.5px] tracking-[0.2em] text-white/90 uppercase backdrop-blur">
                        Featured
                      </span>
                    </div>
                    <div className="flex flex-col justify-center p-7 sm:p-10">
                      <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-mute)] uppercase">
                        <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt, lang)}</time>
                        <span className="h-1 w-1 rounded-full bg-teal-400/60" />
                        <span>{readingTime(featuredTr.body)} {t.blog.minRead}</span>
                      </div>
                      <h2 className="display-md mt-4 text-[var(--ink)] transition group-hover:text-teal-300">{featuredTr.title}</h2>
                      <p className="mt-4 text-[0.94rem] leading-relaxed text-[var(--ink-soft)]">{featuredTr.excerpt}</p>
                      <span className="mt-6 inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-teal-300 uppercase">
                        {t.blog.readMore}
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                  </FloatPanel>
                  </Parallax>
                </Reveal>
              )}

              <div className="relative mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:items-start">
                <span
                  className="pointer-events-none absolute top-1/2 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-teal-400/20 to-transparent lg:block"
                  aria-hidden="true"
                />
                {rest.map((post, index) => {
                  const tr = post.translations[lang] ?? post.translations.en;
                  return (
                    <Reveal
                      key={post.slug}
                      delay={(index % 3) * 0.06}
                      y={30}
                      className={`relative ${["lg:mt-0", "lg:mt-12", "lg:mt-5"][index % 3] ?? ""}`}
                    >
                      <Parallax distance={[22, 44, 32][index % 3] ?? 28}>
                      <FloatPanel
                        max={6}
                        lift={18}
                        tether
                        wrapperClassName="h-full"
                        className="h-full overflow-hidden rounded-3xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] shadow-[0_28px_80px_-46px_rgba(0,0,0,0.72)] backdrop-blur-md"
                      >
                      <Link
                        href={`/blog/${post.slug}`}
                        data-testid="blog-card"
                        className="group transmission relative flex h-full flex-col overflow-hidden rounded-3xl"
                      >
                        <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 z-10 opacity-55" aria-hidden="true" />
                        <div className="relative h-44 overflow-hidden bg-[#04110f]">
                          {post.coverImage ? (
                            <Image
                              src={post.coverImage}
                              alt=""
                              fill
                              className="object-cover transition duration-[900ms] group-hover:scale-[1.06]"
                              sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <LoBotMark className="h-16 w-16 text-white/80" />
                              <span className="absolute top-4 right-4 text-2xl">{post.coverEmoji}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#04060b]/70 via-transparent to-transparent opacity-80" />
                          <span className="absolute bottom-4 left-5 font-mono text-[9.5px] tracking-[0.16em] text-white/75 uppercase">
                            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                          <h3 className="text-[1.02rem] leading-snug font-semibold text-[var(--ink)] transition group-hover:text-teal-300">
                            {tr.title}
                          </h3>
                          <p className="mt-2.5 flex-1 text-[0.87rem] leading-relaxed text-[var(--ink-soft)]">{tr.excerpt}</p>
                          <div className="mt-5 flex items-center justify-between border-t border-[var(--edge)] pt-4">
                            <span className="font-mono text-[9.5px] tracking-[0.14em] text-[var(--ink-mute)] uppercase">
                              {readingTime(tr.body)} {t.blog.minRead}
                            </span>
                            <ArrowRight className="h-4 w-4 text-teal-300 transition group-hover:translate-x-1" />
                          </div>
                        </div>
                      </Link>
                      </FloatPanel>
                      </Parallax>
                    </Reveal>
                  );
                })}
              </div>
            </>
          )}
        </Section>
      </Chapter>
    </div>
  );
}

export function BlogArticle({ post }: { post: PublicPost }) {
  const { t, lang } = useApp();
  const pathname = usePathname();
  const tr = post.translations[lang] ?? post.translations.en;
  const hasCustomCta = tr.body.some((block) => block === "__CTA__");
  const hasCareersCta = tr.body.some((block) => block === "__CAREERS_CTA__");
  const hasLaunchCta = tr.body.some((block) => block === "__LAUNCH_CTA__");
  const isCathayCargoPost = post.slug === "how-cathay-cargo-terminal-powers-hkia-daily-logistics";

  // Explicit zone ↔ section pairings for the 3D world on the article route:
  // the transmission itself is the origin (Z-00) and the reference index
  // reads through the neural net (Z-04). Cleared on unmount so the next
  // route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "blog-article" },
      { zone: 4, sectionId: "references" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  return (
    <article id="blog-article" data-zone="origin" className="relative mx-auto max-w-3xl px-5 pt-32 pb-16 sm:px-8 sm:pt-40">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--edge)] bg-[var(--surface-2)] px-4 py-1.5 font-mono text-[10px] tracking-[0.16em] text-teal-300 uppercase transition hover:border-teal-400/40"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t.blog.back}
      </Link>

      <div className="relative mt-8 h-64 overflow-hidden rounded-[1.8rem] border border-[var(--edge)] bg-[#04110f] sm:h-80">
        {post.coverImage ? (
          <Image src={post.coverImage} alt={tr.title} fill className="object-cover" priority sizes="(min-width: 768px) 768px, 100vw" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <LoBotMark className="h-24 w-24 text-white" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#04060b]/70 to-transparent" />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-mute)] uppercase">
        <span className="flex items-center gap-2 text-teal-300/80" aria-hidden="true">
          <span className="hud-dot" /> Z-00 · origin
        </span>
        <span className="h-1 w-1 rounded-full bg-teal-400/60" aria-hidden="true" />
        <time dateTime={post.publishedAt} data-testid="post-date">
          {formatDate(post.publishedAt, lang)}
        </time>
        <span className="h-1 w-1 rounded-full bg-teal-400/60" />
        <span>{t.blog.by} {post.author}</span>
        <span className="h-1 w-1 rounded-full bg-teal-400/60" />
        <span>{readingTime(tr.body)} {t.blog.minRead}</span>
      </div>

      <SplitText as="h1" text={tr.title} className="reading-text display-lg mt-5 text-[var(--ink)]" />
      <Reveal delay={0.1}>
        <p className="reading-text mt-5 text-lg leading-relaxed text-[var(--ink-soft)]">{tr.excerpt}</p>
      </Reveal>

      {/* A 700-word article centred over a live shader needs a sheet, not a halo:
          `reading-sheet` paints a feathered page-coloured backdrop behind the
          whole column, so the world frames the article instead of crossing it. */}
      <div className="reading-sheet reading-text mt-12 space-y-6 border-t border-[var(--edge)] pt-10 text-[1.02rem] leading-8 text-[var(--ink-soft)]">
        {tr.body.map((block, index) => (
          <Fragment key={index}>{renderBodyBlock(block, index)}</Fragment>
        ))}
      </div>

      {hasLaunchCta ? (
        <div className="mt-12 flex flex-wrap gap-3">
          <MagneticButton href={TECNO_LAUNCH_URL} external className="!px-5 !py-3">
            {t.blog.tryTecnoIndicator}
          </MagneticButton>
          <MagneticButton href="/careers#apply" variant="ghost" className="!px-5 !py-3">
            {t.blog.applyNow}
          </MagneticButton>
        </div>
      ) : hasCareersCta ? (
        <div className="mt-12 flex flex-wrap gap-3">
          <MagneticButton href="/careers" variant="ghost" className="!px-5 !py-3">
            {t.nav.careers}
          </MagneticButton>
          <MagneticButton href="/careers#apply" className="!px-5 !py-3">
            {t.blog.applyNow}
          </MagneticButton>
        </div>
      ) : (
        !isCathayCargoPost && (
          <div className="mt-12 flex flex-wrap gap-3">
            {hasCustomCta ? (
              <>
                <MagneticButton href={TECNO_URL} external className="!px-5 !py-3">
                  {t.blog.tryTecnoIndicator}
                </MagneticButton>
                <MagneticButton href="/careers#apply" variant="ghost" className="!px-5 !py-3">
                  {t.blog.applyNow}
                </MagneticButton>
              </>
            ) : (
              <>
                <MagneticButton href="/careers" variant="ghost" className="!px-5 !py-3">
                  {t.nav.careers}
                </MagneticButton>
                <MagneticButton href="/careers#apply" className="!px-5 !py-3">
                  {t.careers.cta.title}
                </MagneticButton>
              </>
            )}
          </div>
        )
      )}

      {tr.references && tr.references.length > 0 ? (
        <FloatPanel
          as="section"
          id="references"
          data-zone="neural"
          lift={10}
          tether
          wrapperClassName="mt-14"
          className="transmission scroll-mt-24 rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-7 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
          aria-labelledby="references-heading"
        >
          <h2 id="references-heading" className="flex items-center gap-3 font-mono text-[11px] tracking-[0.24em] text-teal-300 uppercase">
            {t.blog.references}
            <span className="font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)]" aria-hidden="true">
              Z-04 · neural
            </span>
          </h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6 text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">
            {tr.references.map((ref, index) => (
              <li key={index} id={`ref-${index + 1}`} className="scroll-mt-24 rounded px-2 py-0.5 target:bg-teal-400/10">
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-teal-300 hover:underline">
                  {ref.label}
                </a>
              </li>
            ))}
          </ol>
        </FloatPanel>
      ) : null}
    </article>
  );
}
