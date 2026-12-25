"use client";

import Image from "next/image";
import Link from "next/link";
import { LOCALES, useApp, type Lang } from "../Providers";
import { ArrowLeft, ArrowRight, LoBotMark } from "../Icons";
import { PageHero, Section } from "../ui";
import { Tilt3DCard } from "../motion/Tilt3DCard";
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
          className="font-semibold text-teal-600 no-underline hover:underline dark:text-teal-300"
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
  if (block === "__CAREERS_CTA__" || block === "__LAUNCH_CTA__") return null;
  if (block.startsWith("__IMAGE__:")) {
    const payload = block.slice("__IMAGE__:".length);
    const [src = "", alt = "", caption = ""] = payload.split("|");
    return (
      <figure key={index} className="monolith my-4 overflow-hidden">
        <div className="relative aspect-[16/9] w-full bg-slate-900/10">
          <Image src={src.trim()} alt={alt.trim()} fill className="object-cover" sizes="(min-width: 768px) 768px, 100vw" />
        </div>
        {caption.trim() ? (
          <figcaption className="px-5 py-3 text-center font-mono text-xs text-slate-600 dark:text-teal-200/75">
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
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{text}</h2>
        <div className="mt-2 h-0.5 w-16 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400" />
      </div>
    );
  }
  return <p key={index} className="whitespace-pre-line">{renderTextWithCitations(block)}</p>;
}

export function BlogList({ posts }: { posts: PublicPost[] }) {
  const { t, lang } = useApp();
  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero eyebrow={t.blog.eyebrow} title={t.blog.title} subtitle={t.blog.subtitle} />
      <Section className="pt-8">
        {posts.length === 0 ? (
          <p className="text-center text-slate-500">{t.blog.empty}</p>
        ) : (
          <div className="space-y-8">
            {/* FEATURED LEAD DISPATCH */}
            {featured && (() => {
              const tr = featured.translations[lang] ?? featured.translations.en;
              return (
                <Tilt3DCard intensity={3} className="rounded-[1.75rem]" >
                  <Link
                    href={`/blog/${featured.slug}`}
                    data-testid="blog-card"
                    className="monolith monolith-hover hud-corners group grid overflow-hidden lg:grid-cols-[1.2fr_0.8fr]"
                  >
                    <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#061822] via-[#0a2a30] to-brand-700 lg:min-h-[360px]">
                      {featured.coverImage ? (
                        <Image
                          src={featured.coverImage}
                          alt=""
                          fill
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                          sizes="(min-width: 1024px) 640px, 100vw"
                        />
                      ) : (
                        <LoBotMark className="h-28 w-28 text-teal-200" />
                      )}
                    </div>
                    <div className="flex flex-col justify-between p-8 sm:p-10">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
                          <span className="rounded bg-teal-500/20 px-2.5 py-0.5 text-teal-800 uppercase dark:text-teal-200">
                            Featured
                          </span>
                          <time dateTime={featured.publishedAt} className="text-slate-600 dark:text-teal-200/70">
                            {formatDate(featured.publishedAt, lang)}
                          </time>
                          <span className="text-teal-600 dark:text-teal-300">
                            · {readingTime(tr.body)} {t.blog.minRead}
                          </span>
                        </div>
                        <h2 className="mt-4 text-3xl font-black leading-tight text-slate-900 transition group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-300">
                          {tr.title}
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-teal-50/75">
                          {tr.excerpt}
                        </p>
                      </div>
                      <span className="mt-8 inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-teal-700 uppercase dark:text-teal-300">
                        {t.blog.readMore} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Tilt3DCard>
              );
            })()}

            {/* ASYMMETRIC MAGAZINE GRID */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
              {rest.map((p) => {
                const tr = p.translations[lang] ?? p.translations.en;
                return (
                  <Tilt3DCard key={p.slug} intensity={5} className="rounded-[1.5rem]">
                    <Link
                      href={`/blog/${p.slug}`}
                      data-testid="blog-card"
                      className="monolith monolith-hover group flex h-full flex-col overflow-hidden"
                    >
                      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-[#061822] via-[#0a2a30] to-brand-700">
                        {p.coverImage ? (
                          <Image
                            src={p.coverImage}
                            alt=""
                            fill
                            className="object-cover transition duration-500 group-hover:scale-[1.05]"
                            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                          />
                        ) : (
                          <>
                            <LoBotMark className="h-20 w-20 text-white opacity-90" />
                            <span className="absolute top-3 right-3 text-3xl">{p.coverEmoji}</span>
                          </>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-teal-200/70">
                          <time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time>
                          <span>·</span>
                          <span className="rounded bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-200">
                            {readingTime(tr.body)} {t.blog.minRead}
                          </span>
                        </div>
                        <h2 className="mt-3 text-lg font-black leading-snug text-slate-900 transition group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-300">
                          {tr.title}
                        </h2>
                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">
                          {tr.excerpt}
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-teal-700 uppercase dark:text-teal-300">
                          {t.blog.readMore} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </Tilt3DCard>
                );
              })}
            </div>
          </div>
        )}
      </Section>
    </>
  );
}

export function BlogArticle({ post }: { post: PublicPost }) {
  const { t, lang } = useApp();
  const tr = post.translations[lang] ?? post.translations.en;
  const hasCustomCta = tr.body.some((b) => b === "__CTA__");
  const hasCareersCta = tr.body.some((b) => b === "__CAREERS_CTA__");
  const hasLaunchCta = tr.body.some((b) => b === "__LAUNCH_CTA__");
  const isCathayCargoPost = post.slug === "how-cathay-cargo-terminal-powers-hkia-daily-logistics";

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/blog" className="btn-secondary inline-flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase">
        <ArrowLeft className="h-3.5 w-3.5" /> {t.blog.back}
      </Link>

      <div className="monolith hud-corners mt-8 p-6 sm:p-10 lg:p-12">
        <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-teal-500/25 bg-gradient-to-br from-[#061822] via-[#0a2a30] to-brand-700 shadow-lg sm:h-80">
          {post.coverImage ? (
            <Image src={post.coverImage} alt={tr.title} fill className="object-cover" priority sizes="(min-width: 768px) 768px, 100vw" />
          ) : (
            <LoBotMark className="h-28 w-28 text-white" />
          )}
        </div>

        <p className="mt-8 font-mono text-xs font-bold tracking-wider text-teal-700 uppercase dark:text-teal-300">
          <time dateTime={post.publishedAt} data-testid="post-date">{formatDate(post.publishedAt, lang)}</time> · {t.blog.by} {post.author} · {readingTime(tr.body)} {t.blog.minRead}
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08] dark:text-white">
          {tr.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-teal-50/80">{tr.excerpt}</p>

        <div className="mt-10 space-y-6 border-t border-teal-900/12 pt-10 text-base leading-8 text-slate-800 dark:border-teal-300/15 dark:text-teal-50/85">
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
            <Link href="/careers#apply" className="btn-primary">{t.blog.applyNow}</Link>
          </div>
        ) : !isCathayCargoPost && (
          <div className="mt-12 flex flex-wrap gap-3">
            {hasCustomCta ? (
              <>
                <a href={TECNO_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.blog.tryTecnoIndicator}</a>
                <Link href="/careers#apply" className="btn-secondary">{t.blog.applyNow}</Link>
              </>
            ) : (
              <>
                <Link href="/careers" className="btn-secondary">{t.nav.careers}</Link>
                <Link href="/careers#apply" className="btn-primary">{t.careers.cta.title}</Link>
              </>
            )}
          </div>
        )}
      </div>

      {tr.references && tr.references.length > 0 ? (
        <section className="monolith mt-8 scroll-mt-24 p-7 sm:p-9" aria-labelledby="references-heading">
          <h2 id="references-heading" className="text-xl font-black text-slate-900 dark:text-white">
            {t.blog.references}
          </h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">
            {tr.references.map((ref, i) => (
              <li key={i} id={`ref-${i + 1}`} className="scroll-mt-24 rounded-lg px-2 py-0.5 target:bg-teal-500/15">
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-700 underline-offset-2 hover:underline dark:text-teal-300">
                  {ref.label}
                </a>
                <span className="block break-all font-mono text-[11px] text-slate-500 dark:text-teal-200/60">{ref.url}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </article>
  );
}
