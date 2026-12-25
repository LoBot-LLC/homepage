import type { SVGProps } from "react";

/** Every role LoBot currently offers – one representative logo each. */
export type RoleLogoName =
  | "software-engineer"
  | "devops-engineer"
  | "hr-specialist"
  | "external-relations-coordinator"
  | "market-research-analyst"
  | "content-manager"
  | "graphic-designer";

export const ROLE_LOGO_NAMES: RoleLogoName[] = [
  "software-engineer",
  "devops-engineer",
  "hr-specialist",
  "external-relations-coordinator",
  "market-research-analyst",
  "content-manager",
  "graphic-designer",
];

/**
 * Representative logo for a role – a single stroke-based glyph so every card
 * keeps the same visual weight as the LoBot and TecnoIndicator marks.
 */
export function RoleLogo({ name, className = "h-7 w-7", ...props }: SVGProps<SVGSVGElement> & { name: RoleLogoName }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...props}>
      {name === "software-engineer" && (
        <g {...common}>
          <path d="M8.5 7.5 4 12l4.5 4.5" />
          <path d="M15.5 7.5 20 12l-4.5 4.5" />
          <path d="M13.6 4.6 10.4 19.4" />
        </g>
      )}
      {name === "devops-engineer" && (
        <g {...common}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.2v2.3M12 18.5v2.3M20.8 12h-2.3M5.5 12H3.2M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6M18.2 18.2l-1.6-1.6M7.4 7.4 5.8 5.8" />
        </g>
      )}
      {name === "hr-specialist" && (
        <g {...common}>
          <circle cx="9.6" cy="8.2" r="3.1" />
          <path d="M4 19.4a5.6 5.6 0 0 1 11.2 0" />
          <path d="M18.2 8.3c1 0 1.8.8 1.8 1.8 0 1.6-2.2 3.2-3.6 4.1-1.4-.9-3.6-2.5-3.6-4.1 0-1 .8-1.8 1.8-1.8.7 0 1.3.4 1.6 1 .3-.6.9-1 1.6-1Z" />
        </g>
      )}
      {name === "external-relations-coordinator" && (
        <g {...common}>
          <circle cx="12" cy="12" r="8.4" />
          <path d="M3.6 12h16.8" />
          <path d="M12 3.6c2.4 2.4 3.6 5.3 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.3-3.6-8.4S9.6 6 12 3.6Z" />
        </g>
      )}
      {name === "market-research-analyst" && (
        <g {...common}>
          <circle cx="10.6" cy="10.6" r="6.1" />
          <path d="M15.1 15.1 20.4 20.4" />
          <path d="M7.6 12.4l2.1-2.7 1.9 1.9 2.1-2.9" />
        </g>
      )}
      {name === "content-manager" && (
        <g {...common}>
          <path d="M6.5 3.5h7l4 4v13H6.5z" />
          <path d="M13.5 3.5v4h4" />
          <path d="M9 12h6M9 15.4h4" />
        </g>
      )}
      {name === "graphic-designer" && (
        <g {...common}>
          <path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.1 0 1.7-.8 1.7-1.7 0-1.3 1-1.6 1.9-1.6h1.3a3.4 3.4 0 0 0 3.4-3.4c0-5.8-3.8-10.1-8.3-10.1Z" />
          <circle cx="8.2" cy="10.4" r="1.1" />
          <circle cx="12" cy="7.8" r="1.1" />
          <circle cx="15.8" cy="9.8" r="1.1" />
        </g>
      )}
    </svg>
  );
}
