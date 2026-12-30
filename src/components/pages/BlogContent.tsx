"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { LOCALES, useApp, type Lang } from "../Providers";
import { ArrowLeft, ArrowRight, LoBotMark } from "../Icons";
import { ActionLink, PageHero, Reveal, Section } from "../ui";
import type { PublicPost } from "@/lib/blog";
import { TECNO_LAUNCH_URL, TECNO_URL } from "@/lib/site";

function formatDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOCALES[lang], { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function readingTime(body: string[]) {
  const words = body.filter((paragraph) => !paragraph.startsWith("__IMAGE__:") && !paragraph.startsWith("__VIDEO__:") && !paragraph.startsWith("__SUBTITLE__:") && paragraph !== "__CAREERS_CTA__" && paragraph !== "__LAUNCH_CTA__" && paragraph !== "__CTA__").join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function renderTextWithCitations(text: string) {
  return text.split(/(\[\d+\])/g).map((part, index) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (match) return <a key={`cite-${match[1]}-${index}`} href={`#ref-${match[1]}`} aria-label={`Reference ${match[1]}`}>[{match[1]}]</a>;
    return part ? <span key={`txt-${index}`}>{part}</span> : null;
  });
}

function renderBodyBlock(block: string, index: number) {
  if (block === "__CAREERS_CTA__" || block === "__LAUNCH_CTA__" || block === "__CTA__") return null;
  if (block.startsWith("__IMAGE__:")) {
    const [src = "", alt = "", caption = ""] = block.slice("__IMAGE__:".length).split("|");
    return <figure key={index}><div className="relative aspect-[16/9]"><Image src={src.trim()} alt={alt.trim()} fill className="object-cover" sizes="(min-width: 768px) 768px, 100vw" /></div>{caption.trim() ? <figcaption>{caption.trim()}</figcaption> : null}</figure>;
  }
  if (block.startsWith("__VIDEO__:")) {
    const [src = "", label = "", caption = ""] = block.slice("__VIDEO__:".length).split("|");
    const trimmedSrc = src.trim();
    if (!trimmedSrc) return null;
    return <figure key={index}><div><video controls playsInline preload="metadata" {...({ loading: "lazy" } as Record<string, string>)} width={1280} height={720} aria-label={label.trim() || undefined}><source src={trimmedSrc} type="video/mp4" /></video></div>{caption.trim() ? <figcaption>{caption.trim()}</figcaption> : null}</figure>;
  }
  if (block.startsWith("__SUBTITLE__:")) return <h2 key={index}>{block.slice("__SUBTITLE__:".length).trim()}</h2>;
  return <p key={index}>{renderTextWithCitations(block)}</p>;
}

export function BlogList({ posts }: { posts: PublicPost[] }) {
  const { t, lang } = useApp();
  const [featured, ...rest] = posts;
  const featuredTr = featured ? (featured.translations[lang] ?? featured.translations.en) : null;
  return (
    <div className="blog-page">
      <PageHero index="B1" eyebrow={t.blog.eyebrow} title={t.blog.title} subtitle={t.blog.subtitle} />
      <Section id="posts">
        {posts.length === 0 ? <p className="empty-state">{t.blog.empty}</p> : <>
          {featured && featuredTr ? <Reveal><Link href={`/blog/${featured.slug}`} data-testid="blog-card" className="blog-feature"><div className="blog-feature__cover">{featured.coverImage ? <Image src={featured.coverImage} alt="" fill className="object-cover" sizes="(min-width: 1024px) 640px, 100vw" priority /> : <div className="post-cover-fallback"><LoBotMark className="h-24 w-24" /></div>}<span className="post-cover-label">Featured</span></div><div className="blog-feature__body"><div className="post-meta"><time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt, lang)}</time><i /><span>{readingTime(featuredTr.body)} {t.blog.minRead}</span></div><h2>{featuredTr.title}</h2><p>{featuredTr.excerpt}</p><span className="text-link">{t.blog.readMore}<ArrowRight className="h-4 w-4" /></span></div></Link></Reveal> : null}
          <div className="post-grid">{rest.map((post, index) => { const tr = post.translations[lang] ?? post.translations.en; return <Reveal key={post.slug} delay={(index % 3) * 0.05}><Link href={`/blog/${post.slug}`} data-testid="blog-card" className="post-card"><div className="post-card__cover">{post.coverImage ? <Image src={post.coverImage} alt="" fill className="object-cover" sizes="(min-width: 1024px) 400px, 50vw, 100vw" /> : <div className="post-cover-fallback"><LoBotMark className="h-16 w-16" /><span>{post.coverEmoji}</span></div>}<span className="post-cover-label"><time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time></span></div><div className="post-card__body"><h3>{tr.title}</h3><p>{tr.excerpt}</p><div className="post-card__footer"><span>{readingTime(tr.body)} {t.blog.minRead}</span><ArrowRight className="h-4 w-4" /></div></div></Link></Reveal>; })}</div>
        </>}
      </Section>
    </div>
  );
}

export function BlogArticle({ post }: { post: PublicPost }) {
  const { t, lang } = useApp();
  const tr = post.translations[lang] ?? post.translations.en;
  const hasCustomCta = tr.body.some((block) => block === "__CTA__");
  const hasCareersCta = tr.body.some((block) => block === "__CAREERS_CTA__");
  const hasLaunchCta = tr.body.some((block) => block === "__LAUNCH_CTA__");
  const isCathayCargoPost = post.slug === "how-cathay-cargo-terminal-powers-hkia-daily-logistics";
  return (
    <article className="article shell">
      <Link href="/blog" className="article__back"><ArrowLeft className="h-3.5 w-3.5" />{t.blog.back}</Link>
      <div className="article__cover">{post.coverImage ? <Image src={post.coverImage} alt={tr.title} fill className="object-cover" priority sizes="(min-width: 768px) 768px, 100vw" /> : <div className="post-cover-fallback"><LoBotMark className="h-24 w-24" /></div>}</div>
      <div className="post-meta article__meta"><time dateTime={post.publishedAt} data-testid="post-date">{formatDate(post.publishedAt, lang)}</time><i /><span>{t.blog.by} {post.author}</span><i /><span>{readingTime(tr.body)} {t.blog.minRead}</span></div>
      <h1>{tr.title}</h1><p className="article__excerpt">{tr.excerpt}</p>
      <div className="article__body">{tr.body.map((block, index) => <Fragment key={index}>{renderBodyBlock(block, index)}</Fragment>)}</div>
      {hasLaunchCta ? <div className="article__actions"><ActionLink href={TECNO_LAUNCH_URL} external>{t.blog.tryTecnoIndicator}</ActionLink><ActionLink href="/careers#apply" variant="ghost">{t.blog.applyNow}</ActionLink></div> : hasCareersCta ? <div className="article__actions"><ActionLink href="/careers" variant="ghost">{t.nav.careers}</ActionLink><ActionLink href="/careers#apply">{t.blog.applyNow}</ActionLink></div> : !isCathayCargoPost ? <div className="article__actions">{hasCustomCta ? <><ActionLink href={TECNO_URL} external>{t.blog.tryTecnoIndicator}</ActionLink><ActionLink href="/careers#apply" variant="ghost">{t.blog.applyNow}</ActionLink></> : <><ActionLink href="/careers" variant="ghost">{t.nav.careers}</ActionLink><ActionLink href="/careers#apply">{t.careers.cta.title}</ActionLink></>}</div> : null}
      {tr.references && tr.references.length > 0 ? <section className="references panel" aria-labelledby="references-heading"><h2 id="references-heading">{t.blog.references}</h2><ol>{tr.references.map((ref, index) => <li key={index} id={`ref-${index + 1}`}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}</ol></section> : null}
    </article>
  );
}
