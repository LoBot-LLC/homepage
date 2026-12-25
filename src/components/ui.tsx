import type { ReactNode } from "react";
import { Reveal } from "./motion/Reveal";

/** Shared section wrapper. Keeps the existing `{ id?, children, className? }` API. */
export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative scroll-mt-20 py-20 sm:py-24 ${className}`}>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

/** Shared section heading with a GSAP scroll reveal. API unchanged. */
export function SectionHeader({ eyebrow, title, subtitle, center = true }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <Reveal className={`relative max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{title}</h2>
      {subtitle && <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </Reveal>
  );
}

export function NumberBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-400 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(20,184,166,0.55)] ring-1 ring-white/25">
      {String(n).padStart(2, "0")}
    </span>
  );
}

/**
 * Page hero with a translucent 3D-friendly backdrop (CSS orbit rings + orb accents on top of the
 * global WebGL background). API, semantic `<h1>` and `children` support are unchanged.
 */
export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="hero-canvas relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="hero-orbit pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
        <span className="hero-ring hero-ring-a" />
        <span className="hero-ring hero-ring-b" />
        <span className="hero-orb hero-orb-a" />
        <span className="hero-orb hero-orb-b" />
      </div>
      <div className="pointer-events-none absolute -top-36 left-1/2 h-80 w-[50rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/25 via-teal-300/20 to-sky-300/25 blur-3xl dark:from-brand-600/20 dark:via-teal-500/10 dark:to-sky-500/15" />
      <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
            {eyebrow}
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] dark:text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </Reveal>
        {children}
      </div>
    </div>
  );
}
