import type { ReactNode } from "react";

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative scroll-mt-24 py-20 sm:py-28 ${className}`}>
      <div className="horizon-rule pointer-events-none absolute top-0 right-0 left-0 opacity-60" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  center = true,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <div data-gsap="fade-up" className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-400 shadow-[0_0_8px_#2dd4bf]" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.05] dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-teal-50/75">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function NumberBadge({ n }: { n: number }) {
  return (
    <span className="emblem-3d inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-300/60 bg-gradient-to-br from-brand-500 to-cyan-500 font-mono text-sm font-black text-white shadow-[0_10px_24px_-4px_rgba(20,184,166,0.55),inset_0_1px_1px_rgba(255,255,255,0.65)]">
      {String(n).padStart(2, "0")}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  sceneVariant?: string;
  children?: ReactNode;
}) {
  return (
    <div className="hero-canvas relative overflow-hidden pt-20 pb-20 sm:pt-28 sm:pb-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <span className="eyebrow">
            <span className="h-2 w-2 animate-pulse rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]" aria-hidden="true" />
            {eyebrow}
          </span>
          <h1 className="animate-fade-up mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-6xl lg:text-[4.25rem] lg:leading-[1.02] dark:text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="animate-fade-up mt-6 max-w-2xl text-lg leading-relaxed text-slate-700 sm:text-xl dark:text-teal-50/80">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </div>
  );
}
