import type { ReactNode } from "react";

/**
 * Canonical role ids for every LoBot role, in the same order as
 * `careers.roles.items` in the i18n dictionaries.
 */
export const ROLE_IDS = [
  "software-engineer",
  "devops-engineer",
  "hr-specialist",
  "external-relations-coordinator",
  "market-research-analyst",
  "content-manager",
  "graphic-designer",
] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export type RoleAccent = {
  /** Primary accent hex (used for glows, markers and 3D emblems). */
  hex: string;
  /** Gradient start (slightly deeper). */
  from: string;
  /** Gradient end (brighter). */
  to: string;
};

/** Unique accent palette per role. Reused by cards, emblems and mind maps. */
export const ROLE_ACCENTS: Record<RoleId, RoleAccent> = {
  "software-engineer": { hex: "#14b8a6", from: "#0d9488", to: "#2dd4bf" },
  "devops-engineer": { hex: "#3b82f6", from: "#2563eb", to: "#38bdf8" },
  "hr-specialist": { hex: "#f43f5e", from: "#e11d48", to: "#fb7185" },
  "external-relations-coordinator": { hex: "#f59e0b", from: "#d97706", to: "#fbbf24" },
  "market-research-analyst": { hex: "#8b5cf6", from: "#7c3aed", to: "#c084fc" },
  "content-manager": { hex: "#10b981", from: "#059669", to: "#34d399" },
  "graphic-designer": { hex: "#d946ef", from: "#c026d3", to: "#f472b6" },
};

function RoleMark({ roleId }: { roleId: RoleId }): ReactNode {
  switch (roleId) {
    case "software-engineer":
      return (
        <g fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 22 14 32l10 10" />
          <path d="M40 22l10 10-10 10" />
          <path d="M35 17l-7 30" />
        </g>
      );
    case "devops-engineer":
      return (
        <g>
          <rect x="17" y="17" width="30" height="9" rx="3" fill="#ffffff" fillOpacity="0.95" />
          <rect x="17" y="28" width="30" height="9" rx="3" fill="#ffffff" fillOpacity="0.8" />
          <rect x="17" y="39" width="30" height="9" rx="3" fill="#ffffff" fillOpacity="0.65" />
          <circle cx="41" cy="21.5" r="1.8" fill="#2563eb" />
          <circle cx="41" cy="32.5" r="1.8" fill="#2563eb" />
          <circle cx="41" cy="43.5" r="1.8" fill="#2563eb" />
        </g>
      );
    case "hr-specialist":
      return (
        <g fill="#ffffff">
          <circle cx="24" cy="23" r="5.2" />
          <path d="M13.5 44c0-6.2 4.6-10.4 10.5-10.4S34.5 37.8 34.5 44z" />
          <circle cx="41" cy="27" r="4.2" fillOpacity="0.85" />
          <path d="M34.5 44c0-5.2 2.9-8.6 6.8-8.6 4.1 0 7.2 3.4 7.2 8.6z" fillOpacity="0.85" />
        </g>
      );
    case "external-relations-coordinator":
      return (
        <g fill="none" stroke="#ffffff" strokeLinecap="round">
          <circle cx="25" cy="32" r="10" strokeWidth="3.4" />
          <circle cx="39" cy="32" r="10" strokeWidth="3.4" />
          <path d="M32 22.5v19" strokeWidth="2.2" strokeOpacity="0.7" />
        </g>
      );
    case "market-research-analyst":
      return (
        <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 45V34M26 45V28" strokeWidth="3.4" />
          <path d="M34 45V37" strokeWidth="3.4" />
          <circle cx="39" cy="25" r="8.5" strokeWidth="3.4" />
          <path d="M45.5 31.5 51 37" strokeWidth="3.6" />
        </g>
      );
    case "content-manager":
      return (
        <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <rect x="17" y="14" width="25" height="36" rx="4" />
          <path d="M23 23h13M23 30h13M23 37h7" />
          <path d="M41 42l11-11 4 4-11 11-5 1z" fill="#ffffff" fillOpacity="0.9" strokeWidth="2.4" />
        </g>
      );
    case "graphic-designer":
      return (
        <g>
          <circle cx="25" cy="26" r="10" fill="#ffffff" fillOpacity="0.95" />
          <rect x="29" y="29" width="18" height="18" rx="4" fill="#ffffff" fillOpacity="0.75" transform="rotate(12 38 38)" />
          <path d="M19 48 29 32l10 16z" fill="#ffffff" fillOpacity="0.9" />
        </g>
      );
  }
}

/**
 * Representative SVG logo for a LoBot role. Unique gradient + mark per role.
 * Decorative by default (`aria-hidden`); pass `title` for a labelled standalone image.
 */
export function RoleLogo({
  roleId,
  className = "h-12 w-12",
  title,
}: {
  roleId: RoleId;
  className?: string;
  title?: string;
}) {
  const accent = ROLE_ACCENTS[roleId];
  const gradientId = `role-logo-gradient-${roleId}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent.from} />
          <stop offset="100%" stopColor={accent.to} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${gradientId})`} />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="18"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <RoleMark roleId={roleId} />
    </svg>
  );
}
