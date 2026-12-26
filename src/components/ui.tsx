"use client";

import type { ReactNode } from "react";
import { Magnetic, Reveal, SplitText, TiltCard } from "./fx/motion";

export function Shell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div id={id} className={`scroll-mt-24 py-24 sm:py-28 lg:py-36 ${className}`}>
      <Shell>{children}</Shell>
    </div>
  );
}

export function SectionHead({
  index,
  eyebrow,
  title,
  subtitle,
  align = "left",
  className = "",
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`relative ${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-4xl"} ${className}`}>
      {(eyebrow || index) && (
        <Reveal className={`reading-text flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`} y={14}>
          {index && <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--ink-mute)]">{index}</span>}
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        </Reveal>
      )}
      {/* `reading-text` gives the heading a page-coloured halo, so it keeps its
          edge wherever the world drifts underneath it. */}
      <SplitText
        as="h2"
        text={title}
        className="reading-text display-lg mt-5 text-[var(--ink)]"
      />
      {subtitle && (
        <Reveal delay={0.08}>
          <p className={`reading-text mt-5 max-w-2xl text-[1.02rem] leading-relaxed text-[var(--ink-soft)] ${align === "center" ? "mx-auto" : ""}`}>
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}

export function Panel({
  children,
  className = "",
  tilt = false,
  max = 6,
}: {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  max?: number;
}) {
  if (tilt) {
    return (
      <TiltCard max={max} className={`glass rounded-3xl ${className}`}>
        {children}
      </TiltCard>
    );
  }
  return <div className={`glass rounded-3xl ${className}`}>{children}</div>;
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`chip ${className}`}>{children}</span>;
}

export function NumberBadge({ n }: { n: number }) {
  return (
    <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-teal-400/30 bg-teal-400/10 font-mono text-sm font-semibold text-teal-300">
      {String(n).padStart(2, "0")}
    </span>
  );
}

export function Stat({
  value,
  suffix,
  label,
  className = "",
}: {
  value: string;
  suffix?: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={`group relative ${className}`}>
      <p className="font-display text-3xl text-[var(--ink)] sm:text-4xl">
        {value}
        {suffix && <span className="text-teal-400">{suffix}</span>}
      </p>
      <p className="mt-1.5 max-w-[14rem] text-xs leading-snug text-[var(--ink-mute)]">{label}</p>
    </div>
  );
}

export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={`ticker overflow-hidden border-y border-[var(--edge)] py-4 ${className}`}>
      <div className="marquee-track gap-10">
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex shrink-0 items-center gap-10 font-mono text-[11px] tracking-[0.28em] text-[var(--ink-mute)] uppercase"
          >
            {item}
            <span className="h-1 w-1 rounded-full bg-teal-400/70" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function PageHero({
  index = "00",
  eyebrow,
  title,
  subtitle,
  children,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
      <Shell>
        <Reveal y={12} className="reading-text flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--ink-mute)]">{index}</span>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
        <SplitText
          as="h1"
          text={title}
          accentLast
          className="reading-text display-xl mt-6 max-w-5xl text-[var(--ink)]"
        />
        {subtitle && (
          <Reveal delay={0.1}>
            <p className="reading-text mt-7 max-w-2xl text-[1.05rem] leading-relaxed text-[var(--ink-soft)] sm:text-lg">
              {subtitle}
            </p>
          </Reveal>
        )}
        {children && <Reveal delay={0.16} className="mt-9">{children}</Reveal>}
      </Shell>
    </header>
  );
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
  ariaLabel,
  testId,
  external,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
  ariaLabel?: string;
  testId?: string;
  external?: boolean;
}) {
  const cls = `btn ${variant === "primary" ? "btn-primary" : "btn-ghost"} ${className}`;
  return (
    <Magnetic className="shrink-0">
      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          data-testid={testId}
          className={cls}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      ) : (
        <button type="button" onClick={onClick} aria-label={ariaLabel} data-testid={testId} className={cls}>
          {children}
        </button>
      )}
    </Magnetic>
  );
}
