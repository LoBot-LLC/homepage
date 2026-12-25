"use client";

import Image from "next/image";
import Link from "next/link";
import { LOCALES, useApp, type Lang } from "../Providers";
import { ArrowLeft, ArrowRight, LoBotMark } from "../Icons";
import { HoloPanel, Icon3D, PageHero3D, SpatialSection } from "../ui";
import { Reveal } from "../motion/Reveal";
import { BlogScene } from "../three/BlogScene";
import { TiltCard } from "../three/TiltCard";
import { useHorizontalScroll, useReveal } from "@/lib/motion";
import type { PublicPost } from "@/lib/blog";
import { TECNO_LAUNCH_URL, TECNO_URL } from "@/lib/site";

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
    .filter((p) => !p.startsWith("__IMAGE__:"))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function renderTextWithCitations(text: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (match) {
      const n = match[1];
      return (
        <a
          key={`cite-${n}-${i}`}
          href={`#ref-${n}`}
          className="font-medium text-brand-600 no-underline hover:underline dark:text-brand-300"
          aria-label={`Reference ${n}`}
        >
          [{n}]
        </a>
      );
    }
    return part ? <span key={`txt-${i}`}>{part}</span> : null;
  });
}

function renderBodyBlock(block: string, index: number, subtitleNo?: number) {
  if (block === "__CAREERS_CTA__") {
    return null;
  }
  if (block === "__LAUNCH_CTA__") {
    return null;
  }
  if (block.startsWith("__IMAGE__:")) {
    const payload = block.slice("__IMAGE__:".length);
    const [src = "", alt = "", caption = ""] = payload.split("|");
    return (
      <figure key={index} data-article-block="" className="group relative my-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden translate-x-2.5 translate-y-2.5 rounded-[1.75rem] border border-brand-400/25 bg-gradient-to-br from-brand-500/10 to-sky-400/10 sm:block"
        />
        <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/85 shadow-[0_26px_60px_-30px_rgba(15,23,42,0.35)] ring-1 ring-white/40 dark:border-white/10 dark:bg-white/[0.03] dark:ring-white/5">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-white/5">
            <Image
              src={src.trim()}
              alt={alt.trim()}
              fill
              className="object-cover transition duration-300 ease-out group-hover:scale-[1.02]"
              sizes="(min-width: 1024px) 768px, 100vw"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-300/70 to-transparent"
            />
          </div>
          {caption.trim() ? (
            <figcaption className="border-t border-slate-200/70 px-5 py-3 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              {caption.trim()}
            </figcaption>
          ) : null}
        </div>
      </figure>
    );
  }
  if (block.startsWith("__SUBTITLE__:")) {
    const text = block.slice("__SUBTITLE__:".length).trim();
    return (
      <div key={index} data-article-block="" className="mt-12 flex items-start gap-4">
        {subtitleNo !== undefined && (
          <span aria-hidden="true" className="chapter-num chapter-num--sm shrink-0">
            {pad2(subtitleNo)}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="display-md text-slate-900 dark:text-white">{text}</h2>
          <div className="mt-3 h-0.5 w-16 rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-sky-400" />
        </div>
      </div>
    );
  }
  return (
    <p key={index} data-article-block="" className="whitespace-pre-line">
      {renderTextWithCitations(block)}
    </p>
  );
}

export function BlogList({ posts }: { posts: PublicPost[] }) {
  const { t, lang } = useApp();
  const [featured, ...rest] = posts;
  const shelfRef = useHorizontalScroll<HTMLElement>({
    start: "top 48px",
    minWidth: 1024,
    scrub: 1,
  });

  return (
    <div className="relative">
      <PageHero3D
        eyebrow={t.blog.eyebrow}
        title={t.blog.title}
        subtitle={t.blog.subtitle}
        tone="dark"
        index="01"
        meta={["LoBot LLC", t.blog.eyebrow]}
        scene={<BlogScene className="h-full w-full" />}
      >
        {featured && (
          <>
            <span className="inline-flex items-center gap-2.5">
              <Icon3D name="spark" tone="teal" size="sm" glow />
              <time
                dateTime={featured.publishedAt}
                className="font-mono text-xs font-semibold tracking-[0.2em] text-brand-200/85 uppercase"
              >
                {formatDate(featured.publishedAt, lang)}
              </time>
            </span>
            <span aria-hidden="true" className="hidden h-4 w-px bg-brand-300/40 sm:block" />
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-brand-200/85">
              {pad2(posts.length)}
            </span>
          </>
        )}
      </PageHero3D>

      {posts.length === 0 ? (
        <SpatialSection className="relative z-10">
          <HoloPanel variant="prism" className="mx-auto max-w-xl" innerClassName="p-10 text-center">
            <p className="text-base text-slate-600 dark:text-slate-300">{t.blog.empty}</p>
          </HoloPanel>
        </SpatialSection>
      ) : (
        <>
          {featured && (
            <SpatialSection className="relative z-10 pt-14 pb-10 sm:pt-16 lg:pt-20 lg:pb-14">
              <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="hidden lg:col-span-1 lg:flex lg:justify-center">
                  <div className="chapter-rail flex flex-col items-center gap-4">
                    <span className="chapter-num chapter-num--sm">01</span>
                    <span className="beam-line-v h-24" aria-hidden="true" />
                    <span
                      className="font-mono text-[10px] font-bold tracking-[0.28em] text-slate-400 uppercase dark:text-white/35"
                      style={{ writingMode: "vertical-rl" }}
                    >
                      {t.blog.eyebrow}
                    </span>
                  </div>
                </div>

                <div className="relative lg:col-span-11">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden translate-x-4 translate-y-4 rounded-[2rem] border border-brand-400/25 bg-gradient-to-br from-brand-500/10 to-sky-400/10 sm:block"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden translate-x-8 translate-y-8 rounded-[2rem] border border-brand-400/15 bg-brand-500/5 md:block"
                  />
                  <Reveal y={36} rotateX={7} duration={0.85} className="relative">
                    <HoloPanel
                      variant="prism"
                      intensity={4}
                      className="overflow-hidden rounded-[2rem]"
                      innerClassName="p-0"
                    >
                      <Link
                        href={`/blog/${featured.slug}`}
                        data-testid="blog-card"
                        className="group grid h-full lg:grid-cols-12"
                      >
                        <div className="relative min-h-[16rem] overflow-hidden bg-gradient-to-br from-slate-900 via-[#0a2a30] to-brand-800 sm:min-h-[21rem] lg:col-span-7 lg:min-h-[32rem]">
                          {featured.coverImage ? (
                            <Image
                              src={featured.coverImage}
                              alt=""
                              fill
                              priority
                              className="object-cover transition duration-300 ease-out group-hover:scale-[1.04]"
                              sizes="(min-width: 1024px) 58vw, 100vw"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <LoBotMark className="h-24 w-24 text-white/90 sm:h-32 sm:w-32" />
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent"
                          />
                          <span
                            aria-hidden="true"
                            className="chapter-num chapter-num--solid absolute bottom-4 left-5 sm:bottom-6 sm:left-7"
                          >
                            01
                          </span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-5 top-5 h-px bg-gradient-to-r from-brand-300/60 via-brand-200/20 to-transparent sm:inset-x-7 sm:top-7"
                          />
                        </div>

                        <div className="flex flex-col justify-between gap-7 p-6 sm:p-8 lg:col-span-5 lg:p-9">
                          <div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <time dateTime={featured.publishedAt}>
                                {formatDate(featured.publishedAt, lang)}
                              </time>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-brand-700 dark:text-brand-300">
                                {readingTime(featured.translations[lang]?.body ?? featured.translations.en.body)}{" "}
                                {t.blog.minRead}
                              </span>
                            </div>
                            <h2 className="display-lg mt-4 break-words text-slate-900 transition-colors duration-200 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                              {(featured.translations[lang] ?? featured.translations.en).title}
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                              {(featured.translations[lang] ?? featured.translations.en).excerpt}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-300">
                            {t.blog.readMore}
                            <ArrowRight className="h-4 w-4 transition duration-200 ease-out group-hover:translate-x-1" />
                          </span>
                        </div>
                      </Link>
                    </HoloPanel>
                  </Reveal>
                </div>
              </div>
            </SpatialSection>
          )}

          {rest.length > 0 && (
            <section ref={shelfRef} className="relative">
              <div
                data-h-viewport
                className="h-scroll-viewport relative lg:flex lg:h-[calc(100svh-var(--strip-h))] lg:min-h-[36rem] lg:items-center lg:overflow-hidden"
              >
                <div
                  data-h-track
                  className="h-scroll-track px-4 pb-6 sm:px-6 lg:items-center lg:gap-8 lg:px-[clamp(2.5rem,4vw,4rem)] lg:py-16 lg:pr-[20vw] lg:pb-16"
                >
                  <div className="flex shrink-0 items-end justify-between gap-4 pb-2 lg:w-[15rem] lg:flex-col lg:items-start lg:justify-center lg:gap-4 lg:pb-0 lg:pr-4">
                    <span className="chapter-num chapter-num--sm">02</span>
                    <div className="flex items-center gap-2.5">
                      <Icon3D name="orbit" tone="teal" size="sm" />
                      <span className="kicker kicker--bare">{t.blog.eyebrow}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.25em] text-slate-400 dark:text-white/35">
                      {pad2(rest.length)} / {pad2(posts.length)}
                    </span>
                  </div>

                  {rest.map((p, i) => {
                    const tr = p.translations[lang] ?? p.translations.en;
                    return (
                      <article
                        key={p.slug}
                        data-shelf-card
                        className={`w-full shrink-0 lg:w-[24rem] xl:w-[26rem] ${
                          i % 2 === 1 ? "lg:translate-y-6" : ""
                        }`}
                      >
                        <Reveal
                          y={26}
                          rotateY={i % 2 === 0 ? 7 : -7}
                          duration={0.75}
                          delay={Math.min(i * 0.06, 0.3)}
                          className="h-full"
                        >
                          <HoloPanel
                            variant={i % 2 === 0 ? "prism" : "glass"}
                            intensity={7}
                            className="overflow-hidden"
                            innerClassName="p-0 h-full"
                          >
                            <Link
                              href={`/blog/${p.slug}`}
                              data-testid="blog-card"
                              className="group flex h-full flex-col"
                            >
                              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-900 via-[#0a2a30] to-brand-800">
                                {p.coverImage ? (
                                  <Image
                                    src={p.coverImage}
                                    alt=""
                                    fill
                                    className="object-cover transition duration-300 ease-out group-hover:scale-[1.04]"
                                    sizes="(min-width: 1280px) 26rem, (min-width: 1024px) 24rem, 100vw"
                                  />
                                ) : (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <LoBotMark className="h-20 w-20 text-white/90" />
                                  </div>
                                )}
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-white/5"
                                />
                                <span
                                  aria-hidden="true"
                                  className="chapter-num chapter-num--sm chapter-num--solid absolute bottom-3 left-4 opacity-90"
                                >
                                  {pad2(i + 2)}
                                </span>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-300/70 to-transparent"
                                />
                              </div>
                              <div className="flex flex-1 flex-col p-5 sm:p-6">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                                  <time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-brand-700 dark:text-brand-300">
                                    {readingTime(tr.body)} {t.blog.minRead}
                                  </span>
                                </div>
                                <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 transition-colors duration-200 group-hover:text-brand-700 sm:text-xl dark:text-white dark:group-hover:text-brand-300">
                                  {tr.title}
                                </h3>
                                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                  {tr.excerpt}
                                </p>
                                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300">
                                  {t.blog.readMore}
                                  <ArrowRight className="h-4 w-4 transition duration-200 ease-out group-hover:translate-x-0.5" />
                                </span>
                              </div>
                            </Link>
                          </HoloPanel>
                        </Reveal>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export function BlogArticle({ post }: { post: PublicPost }) {
  const { t, lang } = useApp();
  const tr = post.translations[lang] ?? post.translations.en;
  const hasCustomCta = tr.body.some((b) => b === "__CTA__");
  const hasCareersCta = tr.body.some((b) => b === "__CAREERS_CTA__");
  const hasLaunchCta = tr.body.some((b) => b === "__LAUNCH_CTA__");
  const isCathayCargoPost = post.slug === "how-cathay-cargo-terminal-powers-hkia-daily-logistics";
  const bodyRef = useReveal<HTMLDivElement>({
    selector: "[data-article-block]",
    y: 24,
    rotateX: 5,
    scale: 0.985,
    stagger: 0.04,
    duration: 0.65,
    start: "top 90%",
  });
  let subtitleIndex = 0;

  return (
    <div className="relative">
      <header className="stage-fullbleed relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <BlogScene className="h-full w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05070d]/85 via-[#05070d]/50 to-[#05070d]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070d] to-transparent"
        />
        <div className="spatial-container relative py-14 sm:py-16 lg:py-24">
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-brand-300/25 bg-white/5 px-4 py-2 text-sm font-medium text-brand-100 backdrop-blur transition duration-200 hover:border-brand-300/60 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" /> {t.blog.back}
          </Link>

          <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-8">
            <Reveal y={30} rotateX={6} duration={0.85} className="relative z-10 lg:col-span-7">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-semibold tracking-[0.16em] text-brand-200/80 uppercase">
                <time dateTime={post.publishedAt} data-testid="post-date">
                  {formatDate(post.publishedAt, lang)}
                </time>
                <span aria-hidden="true">·</span>
                <span>
                  {t.blog.by} {post.author}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {readingTime(tr.body)} {t.blog.minRead}
                </span>
              </p>
              <h1 className="display-xl mt-6 break-words text-brand-50">{tr.title}</h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-brand-100/80 sm:text-lg">{tr.excerpt}</p>
            </Reveal>

            <Reveal y={40} rotateY={-10} duration={0.9} delay={0.08} className="relative z-10 lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:mx-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rotate-2 rounded-[2rem] border border-brand-300/25 bg-brand-400/10"
                />
                <TiltCard className="relative rounded-[2rem]" intensity={6}>
                  <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-[2rem] border border-brand-200/20 bg-gradient-to-br from-slate-900 via-[#0a2a30] to-brand-800 shadow-[0_34px_80px_-30px_rgba(20,184,166,0.65)] ring-1 ring-white/15 sm:h-72 lg:h-80">
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={tr.title}
                        fill
                        priority
                        className="object-cover"
                        sizes="(min-width: 1024px) 40vw, 100vw"
                      />
                    ) : (
                      <LoBotMark className="h-28 w-28 text-white" />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-white/10"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-300/70 to-transparent"
                    />
                  </div>
                </TiltCard>
              </div>
            </Reveal>
          </div>
        </div>
      </header>

      <div className="relative z-10 -mt-8 pb-20 sm:-mt-10 lg:-mt-12">
        <div className="spatial-container">
          <div className="grid gap-8 lg:grid-cols-12">
            <aside className="hidden lg:col-span-2 lg:block">
              <div className="chapter-rail flex flex-col items-center gap-4 pt-12">
                <span className="chapter-num chapter-num--sm">02</span>
                <span className="beam-line-v h-28" aria-hidden="true" />
                <span
                  className="font-mono text-[10px] font-bold tracking-[0.28em] text-slate-400 uppercase dark:text-white/35"
                  style={{ writingMode: "vertical-rl" }}
                >
                  {t.blog.eyebrow}
                </span>
              </div>
            </aside>

            <div className="lg:col-span-10">
              <HoloPanel
                variant="prism"
                intensity={0}
                glare={false}
                className="overflow-hidden rounded-[2rem]"
                innerClassName="p-0"
              >
                <div className="bg-white/55 px-5 py-9 backdrop-blur-sm sm:px-9 sm:py-12 lg:px-12 lg:py-14 dark:bg-[#05070d]/45">
                  <div
                    ref={bodyRef}
                    className="space-y-6 text-base leading-8 text-slate-700 dark:text-slate-200/90"
                  >
                    {tr.body.map((para, i) => {
                      const subNo = para.startsWith("__SUBTITLE__:") ? ++subtitleIndex : undefined;
                      return renderBodyBlock(para, i, subNo);
                    })}
                  </div>

                  {hasLaunchCta ? (
                    <div className="mt-12 flex flex-wrap gap-3">
                      <a href={TECNO_LAUNCH_URL} className="btn-primary">
                        {t.blog.tryTecnoIndicator}
                      </a>
                      <Link href="/careers#apply" className="btn-secondary">
                        {t.blog.applyNow}
                      </Link>
                    </div>
                  ) : hasCareersCta ? (
                    <div className="mt-12 flex flex-wrap gap-3">
                      <Link href="/careers" className="btn-secondary">
                        {t.nav.careers}
                      </Link>
                      <Link href="/careers#apply" className="btn-primary">
                        {t.blog.applyNow}
                      </Link>
                    </div>
                  ) : !isCathayCargoPost ? (
                    <div className="mt-12 flex flex-wrap gap-3">
                      {hasCustomCta ? (
                        <>
                          <a href={TECNO_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
                            {t.blog.tryTecnoIndicator}
                          </a>
                          <Link href="/careers#apply" className="btn-secondary">
                            {t.blog.applyNow}
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href="/careers" className="btn-secondary">
                            {t.nav.careers}
                          </Link>
                          <Link href="/careers#apply" className="btn-primary">
                            {t.careers.cta.title}
                          </Link>
                        </>
                      )}
                    </div>
                  ) : null}

                  {tr.references && tr.references.length > 0 ? (
                    <section
                      className="mt-14 scroll-mt-24 border-t border-slate-200/70 pt-10 dark:border-white/10"
                      aria-labelledby="references-heading"
                    >
                      <div className="flex items-center gap-4">
                        <Icon3D name="research" tone="teal" size="sm" />
                        <h2 id="references-heading" className="display-md text-slate-900 dark:text-white">
                          {t.blog.references}
                        </h2>
                      </div>
                      <ol className="mt-5 list-decimal space-y-3 pl-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {tr.references.map((ref, i) => (
                          <li
                            key={i}
                            id={`ref-${i + 1}`}
                            className="scroll-mt-24 rounded-lg px-2 py-0.5 target:bg-brand-50 dark:target:bg-brand-500/10"
                          >
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-300"
                            >
                              {ref.label}
                            </a>
                            <span className="block break-all text-xs text-slate-500 dark:text-slate-500">{ref.url}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  ) : null}
                </div>
              </HoloPanel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
