/**
 * Shared UI primitives for the LoBot spatial 3D design system.
 *
 * Legacy exports (API preserved, restyled to the new editorial/spatial look):
 *  - `Section({ id?, children, className?, chapter?, label? })`
 *  - `SectionHeader({ eyebrow?, title, subtitle?, center?, chapter?, className? })`
 *  - `NumberBadge({ n })`
 *  - `PageHero({ eyebrow, title, subtitle?, children? })` — delegates to `PageHero3D`
 *
 * New exports (re-exported for convenience from `@/components/ui`):
 *  - `SpatialSection` — alias of `Section` with optional `bleed` and `containerClassName`.
 *  - `PageHero3D`     — full-bleed asymmetric 3D page opener (see `spatial/PageHero3D.tsx`).
 *  - `HoloPanel`      — CSS-3D holographic prism panel (see `spatial/HoloPanel.tsx`).
 *  - `Icon3D`         — CSS-3D extruded icon token + `Icon3DName` (see `spatial/Icon3D.tsx`).
 *  - `BentoGrid`, `BentoCard` — asymmetric bento layout primitives.
 *  - `ScrollProgress` — scroll progress rail.
 */
import type { ReactNode } from "react";
import { Reveal } from "./motion/Reveal";
import { PageHero3D } from "./spatial/PageHero3D";

export { PageHero3D } from "./spatial/PageHero3D";
export { HoloPanel } from "./spatial/HoloPanel";
export { Icon3D, ICON3D_NAMES } from "./spatial/Icon3D";
export type { Icon3DName, Icon3DTone, Icon3DProps } from "./spatial/Icon3D";
export type { HoloPanelProps, HoloPanelVariant } from "./spatial/HoloPanel";
export { BentoGrid } from "./spatial/BentoGrid";
export { BentoCard } from "./spatial/BentoCard";
export { ScrollProgress } from "./spatial/ScrollProgress";

export type SpatialSectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Optional oversized chapter numeral (e.g. `"02"`) rendered above the content. */
  chapter?: string | number;
  /** Optional plain uppercase label rendered next to the chapter numeral. */
  label?: string;
  /** Skip the inner `.spatial-container` (for full-bleed stages). */
  bleed?: boolean;
  containerClassName?: string;
};

/** Editorial spatial section wrapper with optional left chapter marker. */
export function SpatialSection({
  id,
  children,
  className = "",
  chapter,
  label,
  bleed = false,
  containerClassName = "",
}: SpatialSectionProps) {
  return (
    <section id={id} data-spatial-section className={`spatial-section scroll-mt-24 ${className}`}>
      {(chapter !== undefined || label) && (
        <div className="spatial-container mb-8 sm:mb-10">
          <div className="flex items-center gap-4">
            {chapter !== undefined && (
              <span className="chapter-num chapter-num--sm shrink-0">{chapter}</span>
            )}
            {label && <span className="kicker shrink-0">{label}</span>}
            <span className="beam-line min-w-8 flex-1" aria-hidden="true" />
          </div>
        </div>
      )}
      {bleed ? (
        <div className={`relative ${containerClassName}`}>{children}</div>
      ) : (
        <div className={`spatial-container relative ${containerClassName}`}>{children}</div>
      )}
    </section>
  );
}

/** Shared section wrapper. Keeps the existing `{ id?, children, className? }` API. */
export function Section(props: SpatialSectionProps) {
  return <SpatialSection {...props} />;
}

/** Shared editorial section heading with a GSAP scroll reveal. API backward compatible. */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  center = false,
  chapter,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  chapter?: string | number;
  className?: string;
}) {
  return (
    <Reveal
      y={28}
      rotateX={6}
      className={`relative ${center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}
    >
      {(eyebrow || chapter !== undefined) && (
        <div className={`flex flex-wrap items-center gap-3.5 ${center ? "justify-center" : ""}`}>
          {chapter !== undefined && (
            <span className="chapter-num chapter-num--sm">{String(chapter).padStart(2, "0")}</span>
          )}
          {eyebrow && <span className={`kicker ${center ? "justify-center" : ""}`}>{eyebrow}</span>}
        </div>
      )}
      <h2
        className={`display-lg text-slate-900 dark:text-white ${
          eyebrow || chapter !== undefined ? "mt-4" : ""
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300/85 ${
            center ? "mx-auto" : ""
          }`}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

/** 3D extruded chapter/number badge (kept for legacy callers). */
export function NumberBadge({ n }: { n: number | string }) {
  const label = typeof n === "number" ? String(n).padStart(2, "0") : n;
  return (
    <span
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 via-brand-500 to-brand-700 text-sm font-extrabold text-white ring-1 ring-white/30 dark:from-brand-500 dark:via-brand-600 dark:to-brand-800"
      style={{
        boxShadow:
          "inset 0 1.5px 0 rgba(255,255,255,0.45), 0 4px 0 -1px rgba(15,118,110,0.55), 0 12px 20px -8px rgba(15,118,110,0.5)",
      }}
    >
      {label}
    </span>
  );
}

/**
 * Page hero with 3D-friendly backdrop. API, semantic `<h1>` and `children` support are
 * unchanged; delegates to the new asymmetric `PageHero3D`.
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <PageHero3D eyebrow={eyebrow} title={title} subtitle={subtitle}>
      {children}
    </PageHero3D>
  );
}
