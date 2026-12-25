"use client";

import Image from "next/image";
import Link from "next/link";
import { LOCALES, useApp, type Lang } from "../Providers";
import { ArrowLeft, ArrowRight, LoBotMark } from "../Icons";
import { PageHero, Section } from "../ui";
import { Reveal } from "../motion/Reveal";
import { BlogScene } from "../three/BlogScene";
import { TiltCard } from "../three/TiltCard";
import { useReveal } from "@/lib/motion";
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

function renderBodyBlock(block: string, index: number) {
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
      <figure
        key={index}
        data-article-block=""
        className="group my-2 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-[0_18px_50px_-24px_rgba(15,23,42,0.25)] ring-1 ring-white/40 dark:border-white/10 dark:bg-white/[0.02] dark:ring-white/5"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-white/5">
          <Image
            src={src.trim()}
            alt={alt.trim()}
            fill
            className="object-cover transition duration-500 ease-out group-hover:scale-[1.02]"
            sizes="(min-width: 768px) 768px, 100vw"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/15 via-transparent to-transparent"
          />
        </div>
        {caption.trim() ? (
          <figcaption className="px-5 py-3 text-center text-sm text-slate-500 dark:text-slate-400">
            {caption.trim()}
          </figcaption>
        ) : null}
      </figure>
    );
  }
  if (block.startsWith("__SUBTITLE__:")) {
    const text = block.slice("__SUBTITLE__:".length).trim();
    return (
      <div key={index} data-article-block="" className="mt-12">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text}
        </h2>
        <div className="mt-2 h-0.5 w-14 rounded-full bg-brand-500 dark:bg-brand-400" />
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
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[64rem] overflow-hidden opacity-80 dark:opacity-90"
      >
        <BlogScene className="h-full w-full" />
      </div>
      <PageHero eyebrow={t.blog.eyebrow} title={t.blog.title} subtitle={t.blog.subtitle} />
      <Section>
        {posts.length === 0 ? (
          <p className="text-center text-slate-500">{t.blog.empty}</p>
        ) : (
          <Reveal
            className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            selector='[data-testid="blog-card"]'
            stagger={0.08}
            y={26}
          >
            {posts.map((p) => {
              const tr = p.translations[lang] ?? p.translations.en;
              return (
                <TiltCard key={p.slug} className="h-full rounded-3xl" intensity={7}>
                  <Link
                    href={`/blog/${p.slug}`}
                    data-testid="blog-card"
                    className="card card-hover group flex h-full flex-col overflow-hidden p-0"
                  >
                    <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-[#0a2a30] to-brand-800">
                      {p.coverImage ? (
                        <Image
                          src={p.coverImage}
                          alt=""
                          fill
                          className="object-cover transition duration-500 ease-out group-hover:scale-[1.05]"
                          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                        />
                      ) : (
                        <>
                          <LoBotMark className="h-20 w-20 text-white opacity-90" />
                          <span className="absolute top-3 right-3 text-3xl">{p.coverEmoji}</span>
                        </>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-white/10"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-300/70 to-transparent"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time>
                        <span>·</span>
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          {readingTime(tr.body)} {t.blog.minRead}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">{tr.title}</h2>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{tr.excerpt}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300">
                        {t.blog.readMore}{" "}
                        <ArrowRight className="h-4 w-4 transition duration-200 ease-out group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </Reveal>
        )}
      </Section>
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
    y: 20,
    stagger: 0.05,
    duration: 0.6,
    start: "top 88%",
  });
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] overflow-hidden opacity-75 dark:opacity-85"
      >
        <BlogScene className="h-full w-full" />
      </div>
      <article className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link href="/blog" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/80 px-4 py-1.5 text-sm font-medium text-brand-600 shadow-xs transition hover:border-brand-300 dark:border-white/10 dark:bg-white/5 dark:text-brand-300">
          <ArrowLeft className="h-4 w-4" /> {t.blog.back}
        </Link>
        <TiltCard className="mt-8 rounded-[2rem]" intensity={5}>
          <div className="relative flex h-60 items-center justify-center overflow-hidden rounded-[2rem] border border-slate-200/70 bg-gradient-to-br from-slate-900 via-[#0a2a30] to-brand-800 shadow-[0_28px_70px_-30px_rgba(20,184,166,0.55)] ring-1 ring-white/20 dark:border-white/10 dark:ring-brand-400/20">
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={tr.title}
                fill
                className="object-cover"
                priority
                sizes="(min-width: 768px) 768px, 100vw"
              />
            ) : (
              <LoBotMark className="h-28 w-28 text-white" />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-300/70 to-transparent"
            />
          </div>
        </TiltCard>
        <Reveal y={18}>
          <p className="mt-8 text-sm font-medium text-slate-500 dark:text-slate-400">
            <time dateTime={post.publishedAt} data-testid="post-date">{formatDate(post.publishedAt, lang)}</time> · {t.blog.by} {post.author} · {readingTime(tr.body)} {t.blog.minRead}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{tr.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{tr.excerpt}</p>
        </Reveal>
        <div ref={bodyRef} className="mt-10 space-y-6 border-t border-slate-200/80 pt-10 text-base leading-8 text-slate-700 dark:border-white/10 dark:text-slate-300">
          {tr.body.map((para, i) => renderBodyBlock(para, i))}
        </div>
        {hasLaunchCta ? (
          <div className="mt-12 flex flex-wrap gap-3">
            <a href={TECNO_LAUNCH_URL} className="btn-primary">{t.blog.tryTecnoIndicator}</a>
            <Link href="/careers#apply" className="btn-secondary">{t.blog.applyNow}</Link>
          </div>
        ) : hasCareersCta ? (
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/careers" className="btn-secondary">{t.nav.careers}</Link>
            <Link
              href="/careers#apply"
              className="btn-primary"
            >
              {t.blog.applyNow}
            </Link>
          </div>
        ) : !isCathayCargoPost && (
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
                <Link href="/careers" className="btn-secondary">{t.nav.careers}</Link>
                <Link href="/careers#apply" className="btn-primary">{t.careers.cta.title}</Link>
              </>
            )}
          </div>
        )}
        {tr.references && tr.references.length > 0 ? (
          <section className="card mt-14 scroll-mt-24 p-7" aria-labelledby="references-heading">
            <h2 id="references-heading" className="text-xl font-bold text-slate-900 dark:text-white">
              {t.blog.references}
            </h2>
            <ol className="mt-5 list-decimal space-y-3 pl-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {tr.references.map((ref, i) => (
                <li key={i} id={`ref-${i + 1}`} className="scroll-mt-24 rounded-lg px-2 py-0.5 target:bg-brand-50 dark:target:bg-brand-500/10">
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
      </article>
    </div>
  );
}
