"use client";

import { useId, type ReactNode } from "react";

export type RoleKey = "swe" | "devops" | "hr" | "er" | "market" | "content" | "design";

/** Logo keys in the same order as `careers.roles.items`. */
export const ROLE_KEYS: RoleKey[] = ["swe", "devops", "hr", "er", "market", "content", "design"];

type LogoFrameProps = {
  children: (gradientUrl: string) => ReactNode;
  className?: string;
};

function LogoFrame({ children, className = "h-10 w-10" }: LogoFrameProps) {
  const rawId = useId();
  const id = `role-logo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gradientUrl = `url(#${id})`;

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="10" y1="8" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
      </defs>
      {children(gradientUrl)}
    </svg>
  );
}

function SoftwareEngineerMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <rect x="8" y="12" width="48" height="40" rx="9" stroke={g} strokeWidth="2.6" />
          <path d="M8 22h48" stroke={g} strokeWidth="2.2" />
          <circle cx="15" cy="17" r="1.5" fill="currentColor" />
          <circle cx="20" cy="17" r="1.5" fill="currentColor" />
          <circle cx="25" cy="17" r="1.5" fill="currentColor" />
          <g stroke={g} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M27 31l-7 6 7 6" />
            <path d="M37 31l7 6-7 6" />
            <path d="M34 29l-4 16" />
          </g>
        </>
      )}
    </LogoFrame>
  );
}

function DevOpsMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <path
            d="M20 45h25a9 9 0 0 0 1.4-17.9 13 13 0 0 0-25-1.6A9.5 9.5 0 0 0 20 45Z"
            stroke={g}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect x="24" y="28" width="17" height="5" rx="2" stroke={g} strokeWidth="2.2" />
          <rect x="24" y="36" width="17" height="5" rx="2" stroke={g} strokeWidth="2.2" />
          <circle cx="37" cy="30.5" r="1.3" fill="currentColor" />
          <circle cx="37" cy="38.5" r="1.3" fill="currentColor" />
          <path d="M12 24l2-5 5-2-5-2-2-5" stroke={g} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        </>
      )}
    </LogoFrame>
  );
}

function HrMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <circle cx="24" cy="25" r="6" stroke={g} strokeWidth="2.6" />
          <path d="M12 49c0-7 5.4-12 12-12s12 5 12 12" stroke={g} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="44" cy="31" r="4.5" stroke={g} strokeWidth="2.2" opacity="0.75" />
          <path d="M36 49c.8-5.5 4.4-9 9-9 4 0 6.6 2 8 5.5" stroke={g} strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          <path
            d="M48 12.5c-2.4-2.8-6.5-1.6-6.5 1.9 0 2.8 4.1 5 6.5 6.9 2.4-1.9 6.5-4.1 6.5-6.9 0-3.5-4.1-4.7-6.5-1.9Z"
            fill={g}
            opacity="0.9"
          />
        </>
      )}
    </LogoFrame>
  );
}

function ExternalRelationsMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <circle cx="32" cy="32" r="16" stroke={g} strokeWidth="2.6" />
          <ellipse cx="32" cy="32" rx="7" ry="16" stroke={g} strokeWidth="2" opacity="0.8" />
          <path d="M16 32h32" stroke={g} strokeWidth="2" opacity="0.8" />
          <path d="M19 23c8 3 18 3 26 0" stroke={g} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M19 41c8-3 18-3 26 0" stroke={g} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <ellipse
            cx="32"
            cy="32"
            rx="26"
            ry="10"
            transform="rotate(-24 32 32)"
            stroke={g}
            strokeWidth="2"
            strokeDasharray="3 5"
            opacity="0.7"
          />
          <circle cx="53" cy="18" r="3.4" fill={g} />
        </>
      )}
    </LogoFrame>
  );
}

function MarketResearchMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <circle cx="27" cy="27" r="14" stroke={g} strokeWidth="2.6" />
          <path d="M38 38l13 13" stroke={g} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="18.5" y="27" width="4" height="7" rx="1.2" fill={g} opacity="0.85" />
          <rect x="25" y="22" width="4" height="12" rx="1.2" fill={g} opacity="0.85" />
          <rect x="31.5" y="17.5" width="4" height="16.5" rx="1.2" fill={g} />
        </>
      )}
    </LogoFrame>
  );
}

function ContentManagerMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <rect x="13" y="9" width="29" height="46" rx="5" stroke={g} strokeWidth="2.6" />
          <g stroke={g} strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
            <path d="M20 20h12" />
            <path d="M20 28h14" />
            <path d="M20 36h10" />
          </g>
          <path d="M45 24l7 5-12 15-8 2 2-8 11-14Z" stroke={g} strokeWidth="2.4" strokeLinejoin="round" fill="currentColor" fillOpacity="0.08" />
          <path d="M45 24l7 5" stroke={g} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M33 39l-1 6" stroke={g} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </LogoFrame>
  );
}

function GraphicDesignerMark({ className }: { className?: string }) {
  return (
    <LogoFrame className={className}>
      {(g) => (
        <>
          <path
            d="M31.5 11C19.6 11 11 19.6 11 31c0 11.6 9.2 19 20 19 3.2 0 5.2-2 5.2-4.3 0-1.1-.5-2-.5-3.1 0-2.3 1.9-4.2 4.4-4.2h3.6c5.2 0 9.3-3.2 9.3-8.8C53 19.2 43.4 11 31.5 11Z"
            stroke={g}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="36.5" r="3.6" stroke={g} strokeWidth="2.2" />
          <circle cx="22" cy="29" r="2.4" fill={g} />
          <circle cx="26" cy="20.5" r="2.4" fill={g} />
          <circle cx="36" cy="18.5" r="2.4" fill={g} />
          <circle cx="45" cy="25" r="2.4" fill={g} />
        </>
      )}
    </LogoFrame>
  );
}

const marks: Record<RoleKey, (props: { className?: string }) => ReactNode> = {
  swe: SoftwareEngineerMark,
  devops: DevOpsMark,
  hr: HrMark,
  er: ExternalRelationsMark,
  market: MarketResearchMark,
  content: ContentManagerMark,
  design: GraphicDesignerMark,
};

export function RoleLogo({ role, className }: { role: RoleKey; className?: string }) {
  const Mark = marks[role];
  return <Mark className={className} />;
}

export default RoleLogo;
