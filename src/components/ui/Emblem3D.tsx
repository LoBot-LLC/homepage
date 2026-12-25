import type { ReactNode } from "react";

export type EmblemKind =
  | "volatility"
  | "lock"
  | "layers"
  | "clock"
  | "radar"
  | "brain"
  | "target"
  | "globe"
  | "search"
  | "nodes"
  | "spark"
  | "trend"
  | "shield"
  | "bolt"
  | "cube"
  | "heart"
  | "users"
  | "compass"
  | "scale"
  | "check"
  | "flame"
  | "award"
  | "truck"
  | "box"
  | "briefcase"
  | "factory"
  | "chart"
  | "rocket";

const ICON_SVG: Record<EmblemKind, ReactNode> = {
  volatility: (
    <>
      <path d="M5 17 10 11l4 4 5-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 8h4v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  lock: (
    <>
      <rect x="6" y="11" width="12" height="9" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.3" fill="currentColor" />
    </>
  ),
  layers: (
    <>
      <path d="M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  radar: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" opacity="0.6" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M12 12 18 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </>
  ),
  brain: (
    <>
      <path d="M12 5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 9.5 18H12V5Zm0 0a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3 3 0 0 1 14.5 18H12V5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="12" cy="11.5" r="1.2" fill="currentColor" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
      <ellipse cx="12" cy="12" rx="4" ry="8.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 12h17" stroke="currentColor" strokeWidth="1.7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  nodes: (
    <>
      <circle cx="6" cy="12" r="2.2" fill="currentColor" />
      <circle cx="18" cy="6.5" r="2.2" fill="currentColor" />
      <circle cx="18" cy="17.5" r="2.2" fill="currentColor" />
      <path d="m8 11 8-3.5M8 13l8 3.5" stroke="currentColor" strokeWidth="1.9" />
    </>
  ),
  spark: (
    <path d="M12 3.5 14.3 9.7 20.5 12l-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3L12 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  ),
  trend: (
    <>
      <path d="M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="5.5" y="12" width="3" height="6" rx="1" fill="currentColor" opacity="0.55" />
      <rect x="10.5" y="9" width="3" height="9" rx="1" fill="currentColor" opacity="0.78" />
      <rect x="15.5" y="5.5" width="3" height="12.5" rx="1" fill="currentColor" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6.5v5.5c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6.5L12 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bolt: (
    <path d="M13 3 5.5 13h6L11 21l7.5-10h-6L13 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  ),
  cube: (
    <>
      <path d="M12 3.5 4.5 7.7v8.6L12 20.5l7.5-4.2V7.7L12 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m4.5 7.7 7.5 4.3 7.5-4.3M12 12v8.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  heart: (
    <path d="M12 19.5s-7-4.3-7-9.8a4.2 4.2 0 0 1 7-3.1 4.2 4.2 0 0 1 7 3.1c0 5.5-7 9.8-7 9.8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  ),
  users: (
    <>
      <circle cx="9.5" cy="8.5" r="3" stroke="currentColor" strokeWidth="2" />
      <path d="M4.5 18.5c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16.5" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
      <path d="M16.5 14c2 0 3.5 1.5 3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M6 20h12M5 8h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m5 8-2.5 5.5h5L5 8Zm14 0-2.5 5.5h5L19 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path d="m8.2 12 2.5 2.5 5.2-5.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  flame: (
    <path d="M12.5 3.5s5 4.2 5 9a5.5 5.5 0 0 1-11 0c0-2.4 1.3-4.6 2.5-5.8-.2 2 .8 3 1.8 2.8C12 8.2 12.5 6 12.5 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  ),
  award: (
    <>
      <circle cx="12" cy="9.5" r="5" stroke="currentColor" strokeWidth="2" />
      <path d="m9 14-1.5 6.5L12 18l4.5 2.5L15 14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  truck: (
    <>
      <path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="7" cy="17.5" r="1.8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="17.5" r="1.8" stroke="currentColor" strokeWidth="1.8" />
    </>
  ),
  box: (
    <>
      <path d="M12 3.5 4 7.5v9L12 20.5l8-4v-9l-8-4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m4 7.5 8 4 8-4M12 11.5v9" stroke="currentColor" strokeWidth="1.8" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3.5 12h17" stroke="currentColor" strokeWidth="1.9" />
    </>
  ),
  factory: (
    <path d="M3.5 20V11l5 3v-3l5 3v-3l7 4v5H3.5ZM16.5 9V4h3v7" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
  ),
  chart: (
    <>
      <path d="M4 20h16M4 20V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m7 15 4-4 3.5 2.5L20 7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  rocket: (
    <>
      <path d="M12 3.5c3.5 2.5 5 6.8 5 11H7c0-4.2 1.5-8.5 5-11Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7 14.5 4 17l3.5.5M17 14.5l3 2.5-3.5.5M10 17.5 12 21l2-3.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="1.5" fill="currentColor" />
    </>
  ),
};

const TONE_CLS = {
  teal: "from-teal-500/28 via-cyan-500/18 to-emerald-500/20 border-teal-400/55 text-teal-700 dark:text-teal-200 shadow-[0_12px_28px_-6px_rgba(20,184,166,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)] dark:shadow-[0_14px_30px_-8px_rgba(45,212,191,0.55),inset_0_1px_1px_rgba(153,246,228,0.4)]",
  emerald: "from-emerald-500/28 via-teal-500/18 to-cyan-500/15 border-emerald-400/55 text-emerald-700 dark:text-emerald-200 shadow-[0_12px_28px_-6px_rgba(16,185,129,0.42),inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[0_14px_30px_-8px_rgba(52,211,153,0.5),inset_0_1px_1px_rgba(167,243,208,0.4)]",
  sky: "from-sky-500/28 via-cyan-500/18 to-teal-500/15 border-sky-400/55 text-sky-700 dark:text-sky-200 shadow-[0_12px_28px_-6px_rgba(14,165,233,0.42),inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[0_14px_30px_-8px_rgba(56,189,248,0.5),inset_0_1px_1px_rgba(186,230,253,0.4)]",
  rose: "from-rose-500/24 via-teal-500/12 to-cyan-500/15 border-rose-400/50 text-rose-700 dark:text-rose-200 shadow-[0_12px_28px_-6px_rgba(244,63,94,0.38),inset_0_1px_1px_rgba(255,255,255,0.55)] dark:shadow-[0_14px_30px_-8px_rgba(251,113,133,0.48),inset_0_1px_1px_rgba(254,205,211,0.35)]",
};

/** Beveled volumetric 3D-layered glass cube emblem replacing flat emoji glyphs. */
export function Emblem3D({
  kind,
  tone = "teal",
  size = "md",
  className = "",
}: {
  kind: EmblemKind;
  tone?: keyof typeof TONE_CLS;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims =
    size === "sm"
      ? "h-10 w-10 rounded-xl"
      : size === "lg"
        ? "h-16 w-16 rounded-[1.25rem]"
        : "h-13 w-13 rounded-2xl";
  const iconDim = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  return (
    <div
      className={`emblem-3d relative inline-flex shrink-0 items-center justify-center border bg-gradient-to-br backdrop-blur-xl transition-transform duration-300 group-hover:scale-105 ${dims} ${TONE_CLS[tone]} ${className}`}
      aria-hidden="true"
    >
      {/* Back beveled plate for extruded Z-depth */}
      <span
        className="pointer-events-none absolute inset-[2px] -z-10 translate-y-[4px] rounded-[inherit] bg-slate-900/15 blur-[3px] dark:bg-teal-400/20"
        aria-hidden="true"
      />
      {/* Diagonal top-left specular gleam */}
      <span
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.45)_0%,transparent_48%)] dark:bg-[linear-gradient(135deg,rgba(255,255,255,0.2)_0%,transparent_48%)]"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`relative drop-shadow-[0_4px_10px_rgba(13,148,136,0.35)] ${iconDim}`}
        style={{ transform: "translateZ(10px)" }}
      >
        {ICON_SVG[kind]}
      </svg>
    </div>
  );
}
