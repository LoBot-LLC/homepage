import type { SVGProps } from "react";

export type RoleKey =
  | "software-engineer"
  | "devops-engineer"
  | "hr-specialist"
  | "external-relations"
  | "market-research"
  | "content-manager"
  | "graphic-designer";

export const ROLE_ORDER: RoleKey[] = [
  "software-engineer",
  "devops-engineer",
  "hr-specialist",
  "external-relations",
  "market-research",
  "content-manager",
  "graphic-designer",
];

export const ROLE_ACCENTS: Record<RoleKey, { bg: string; ring: string; text: string; hex: string }> = {
  "software-engineer": {
    bg: "from-teal-500/20 to-cyan-500/15 dark:from-teal-400/20 dark:to-cyan-500/15",
    ring: "border-teal-300/70 dark:border-teal-400/35",
    text: "text-teal-700 dark:text-teal-300",
    hex: "#14b8a6",
  },
  "devops-engineer": {
    bg: "from-sky-500/20 to-indigo-500/15 dark:from-sky-400/20 dark:to-indigo-500/15",
    ring: "border-sky-300/70 dark:border-sky-400/35",
    text: "text-sky-700 dark:text-sky-300",
    hex: "#0ea5e9",
  },
  "hr-specialist": {
    bg: "from-emerald-500/20 to-teal-500/15 dark:from-emerald-400/20 dark:to-teal-500/15",
    ring: "border-emerald-300/70 dark:border-emerald-400/35",
    text: "text-emerald-700 dark:text-emerald-300",
    hex: "#10b981",
  },
  "external-relations": {
    bg: "from-amber-500/20 to-orange-500/15 dark:from-amber-400/20 dark:to-orange-500/15",
    ring: "border-amber-300/70 dark:border-amber-400/35",
    text: "text-amber-700 dark:text-amber-300",
    hex: "#f59e0b",
  },
  "market-research": {
    bg: "from-violet-500/20 to-fuchsia-500/15 dark:from-violet-400/20 dark:to-fuchsia-500/15",
    ring: "border-violet-300/70 dark:border-violet-400/35",
    text: "text-violet-700 dark:text-violet-300",
    hex: "#8b5cf6",
  },
  "content-manager": {
    bg: "from-rose-500/20 to-pink-500/15 dark:from-rose-400/20 dark:to-pink-500/15",
    ring: "border-rose-300/70 dark:border-rose-400/35",
    text: "text-rose-700 dark:text-rose-300",
    hex: "#f43f5e",
  },
  "graphic-designer": {
    bg: "from-cyan-500/20 to-blue-500/15 dark:from-cyan-400/20 dark:to-blue-500/15",
    ring: "border-cyan-300/70 dark:border-cyan-400/35",
    text: "text-cyan-700 dark:text-cyan-300",
    hex: "#06b6d4",
  },
};

export function RoleLogo({ role, className = "h-8 w-8", ...props }: { role: RoleKey } & SVGProps<SVGSVGElement>) {
  switch (role) {
    case "software-engineer":
      // Code brackets + neural chip pulse
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <rect x="4" y="6" width="40" height="36" rx="10" stroke="currentColor" strokeWidth="2.4" opacity="0.3" />
          <path d="M17 17 10 24l7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m31 17 7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m26 14-4 20" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case "devops-engineer":
      // Infinite CI/CD cloud pipeline shield
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <path
            d="M15.5 31c-4.14 0-7.5-3.13-7.5-7s3.36-7 7.5-7c2.96 0 5.38 1.98 8.5 7 3.12 5.02 5.54 7 8.5 7 4.14 0 7.5-3.13 7.5-7s-3.36-7-7.5-7c-2.96 0-5.38 1.98-8.5 7-3.12 5.02-5.54 7-8.5 7Z"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="24" r="2.2" fill="currentColor" />
          <circle cx="33" cy="24" r="2.2" fill="currentColor" />
          <path d="M24 9v4M24 35v4M12 10l2.5 2.5M36 10l-2.5 2.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case "hr-specialist":
      // Human-centric team network nodes
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <circle cx="24" cy="15" r="5.5" stroke="currentColor" strokeWidth="2.8" />
          <path d="M13 36c0-5.52 4.92-9.5 11-9.5s11 3.98 11 9.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="11" cy="20" r="3.2" stroke="currentColor" strokeWidth="2.2" opacity="0.65" />
          <circle cx="37" cy="20" r="3.2" stroke="currentColor" strokeWidth="2.2" opacity="0.65" />
          <path d="M5.5 34c.6-3.2 2.8-5.5 6-6.2M42.5 34c-.6-3.2-2.8-5.5-6-6.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case "external-relations":
      // Connected global bridge & partnership rings
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="2.6" />
          <ellipse cx="24" cy="24" rx="7" ry="15" stroke="currentColor" strokeWidth="2.2" opacity="0.7" />
          <path d="M9.5 24h29" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <circle cx="10" cy="13" r="3" fill="currentColor" />
          <circle cx="38" cy="35" r="3" fill="currentColor" />
          <path d="M13 13h7M28 35h7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "market-research":
      // Trend bars + analytical magnifying lens
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <path d="M9 36h30" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="12" y="25" width="5" height="11" rx="1.5" fill="currentColor" opacity="0.45" />
          <rect x="21" y="19" width="5" height="17" rx="1.5" fill="currentColor" opacity="0.7" />
          <rect x="30" y="12" width="5" height="24" rx="1.5" fill="currentColor" />
          <path d="m11 21 9-6 8 3 9-8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="37" cy="10" r="2.6" fill="currentColor" />
        </svg>
      );

    case "content-manager":
      // Editorial page + broadcast signal waves
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <rect x="10" y="8" width="22" height="32" rx="4" stroke="currentColor" strokeWidth="2.6" />
          <path d="M15 16h12M15 22h12M15 28h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M35 19c3 2.5 3 7.5 0 10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M39 14c5.5 4.8 5.5 15.2 0 20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case "graphic-designer":
      // Precision Bézier pen nib & anchor curve
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
          <path
            d="M24 8 34 25l-6 14h-8L14 25 24 8Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3.2" fill="currentColor" />
          <path d="M24 8v12.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 14c4-4 10-6 16-6s12 2 16 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <rect x="6" y="12" width="4" height="4" rx="1" fill="currentColor" />
          <rect x="38" y="12" width="4" height="4" rx="1" fill="currentColor" />
        </svg>
      );
  }
}
