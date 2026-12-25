import type { ReactNode } from "react";
import { HeroOrbScene, type HeroSceneVariant } from "./three/HeroOrbScene";

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative scroll-mt-20 py-20 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, center = true }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <div data-gsap="fade-up" className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{title}</h2>
      {subtitle && <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </div>
  );
}

export function NumberBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-400 text-sm font-bold text-white shadow-md">
      {String(n).padStart(2, "0")}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  sceneVariant,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  sceneVariant?: HeroSceneVariant;
  children?: ReactNode;
}) {
  return (
    <div className="hero-canvas relative overflow-hidden border-b border-slate-200/70 dark:border-white/10">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-36 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/20" />
      {sceneVariant && (
        <div className="pointer-events-none absolute inset-y-0 right-[-8%] hidden w-[46%] opacity-80 lg:block xl:right-[0%] xl:w-[40%]">
          <HeroOrbScene variant={sceneVariant} className="h-full w-full" />
        </div>
      )}
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-brand-300" aria-hidden="true" />
          {eyebrow}
        </span>
        <h1 className="animate-fade-up mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
