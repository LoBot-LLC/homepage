/**
 * `<Icon3D>` — CSS-3D extruded icon token (replaces flat emoji tiles / inline icon tiles).
 *
 * Import: `import { Icon3D, type Icon3DName } from "@/components/spatial/Icon3D";`
 *
 * Props:
 *  - `name`      Glyph name (see `Icon3DName`). Unknown names fall back to the cube glyph.
 *  - `size?`     `"sm" | "md" | "lg"` token size (44px / 48px / 68px approx via CSS vars).
 *  - `tone?`     `"teal" | "emerald" | "sky" | "rose" | "amber" | "slate"` face accent.
 *  - `glow?`     Adds a soft teal halo.
 *  - `className?` Extra classes on the root `<span>`.
 *
 * Purely presentational (no hooks): decorative by default (`aria-hidden="true"`), safe in server
 * and client components. Idle float is a CSS animation; hover tilt is hover-capable only; both
 * are disabled under `prefers-reduced-motion`.
 */
import type { ReactNode } from "react";

export const ICON3D_NAMES = [
  "chart-down",
  "lock",
  "database",
  "turtle",
  "telescope",
  "brain",
  "target",
  "globe",
  "search",
  "puzzle",
  "bulb",
  "trend",
  "handshake",
  "rocket",
  "compass",
  "scale",
  "bot",
  "dove",
  "bolt",
  "sun",
  "medal",
  "shield",
  "check",
  "smoke-free",
  "no-weapon",
  "secret",
  "party",
  "building",
  "code",
  "cloud",
  "people",
  "megaphone",
  "palette",
  "research",
  "mail",
  "play",
  "spark",
  "cube",
  "orbit",
] as const;

export type Icon3DName = (typeof ICON3D_NAMES)[number];
export type Icon3DTone = "teal" | "emerald" | "sky" | "rose" | "amber" | "slate";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const GLYPHS: Record<Icon3DName, ReactNode> = {
  "chart-down": (
    <g {...S}>
      <path d="M4 4v16h16" />
      <path d="m7 8 4 4 3-3 4 6" />
      <path d="m15 15 3 0 0-3" />
    </g>
  ),
  lock: (
    <g {...S}>
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
      <circle cx="12" cy="15" r="1.4" />
    </g>
  ),
  database: (
    <g {...S}>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </g>
  ),
  turtle: (
    <g {...S}>
      <path d="M5 13a7 5 0 0 1 14 0" />
      <path d="M5 13h14" />
      <path d="M19 13h2l1-2" />
      <path d="M8 13v4M16 13v4M4 11 3 9M7 11 6 8.5" />
    </g>
  ),
  telescope: (
    <g {...S}>
      <path d="m4 11 12-5 1.5 4L6 15z" />
      <path d="m16 6 3.5-1.5 1 2.5L17 10" />
      <path d="m11 15-3 6M11 15l4 6M11 15v-2" />
    </g>
  ),
  brain: (
    <g {...S}>
      <path d="M12 5.5a2.5 2.5 0 0 0-4.6-1A2.6 2.6 0 0 0 5 9a3 3 0 0 0 .6 5A2.6 2.6 0 0 0 9 18.5a2.5 2.5 0 0 0 3-1.2z" />
      <path d="M12 5.5a2.5 2.5 0 0 1 4.6-1A2.6 2.6 0 0 1 19 9a3 3 0 0 1-.6 5 2.6 2.6 0 0 1-3.4 4.5 2.5 2.5 0 0 1-3-1.2z" />
      <path d="M12 5.5v11.8" />
    </g>
  ),
  target: (
    <g {...S}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </g>
  ),
  globe: (
    <g {...S}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.5 4 5.5 4 8.5s-1.4 6-4 8.5c-2.6-2.5-4-5.5-4-8.5s1.4-6 4-8.5Z" />
    </g>
  ),
  search: (
    <g {...S}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </g>
  ),
  puzzle: (
    <g {...S}>
      <path d="M5 8h3.5a1.8 1.8 0 1 1 3.5 0H16v3.5a1.8 1.8 0 1 0 0 3.5V19h-4.5a1.8 1.8 0 1 1-3.5 0H5v-4.5a1.8 1.8 0 1 0 0-3.5z" />
    </g>
  ),
  bulb: (
    <g {...S}>
      <path d="M9 17.5a6.5 6.5 0 1 1 6 0" />
      <path d="M9.5 20h5M10.5 22h3" />
    </g>
  ),
  trend: (
    <g {...S}>
      <path d="M4 19V5M4 19h16" />
      <path d="m7 15 4-4 3 3 5-6" />
      <path d="M15.5 8H19v3.5" />
    </g>
  ),
  handshake: (
    <g {...S}>
      <path d="m3 12 4-4 3 2 3-2 4 4" />
      <path d="m7 12 3 3 2-2 2 2 3-3" />
      <path d="m4 15 3 3 3-1M20 15l-3 3-3-1" />
    </g>
  ),
  rocket: (
    <g {...S}>
      <path d="M14 4c3 0 5 2 5 5 0 4-5 7-5 7l-2-2-2 2s-3-3-3-7c0-3 2-5 5-5Z" />
      <circle cx="14" cy="9" r="1.4" />
      <path d="m10 14-3-1 1-3M14 18l-1 3-3-1M8 18l-2 2" />
    </g>
  ),
  compass: (
    <g {...S}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15 9-2 4-4 2 2-4z" />
    </g>
  ),
  scale: (
    <g {...S}>
      <path d="M12 4v16M7 20h10M5 7h14" />
      <path d="M5 7 2.5 13h5zM19 7l-2.5 6h5z" />
    </g>
  ),
  bot: (
    <g {...S}>
      <rect x="4" y="8" width="16" height="11" rx="3" />
      <path d="M12 4v4M8 13h.5M15.5 13h.5M9 16h6" />
      <circle cx="12" cy="3.5" r="1" fill="currentColor" />
    </g>
  ),
  dove: (
    <g {...S}>
      <path d="M3 13c4 0 6-2 7-5 2 3 5 4 9 3-2 4-5 6-9 6-3 0-5-1-7-4Z" />
      <path d="m10 17-1 3M14 16l2 3" />
    </g>
  ),
  bolt: (
    <g {...S}>
      <path d="M13 3 5 13h6l-1 8 8-10h-6z" />
    </g>
  ),
  sun: (
    <g {...S}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
    </g>
  ),
  medal: (
    <g {...S}>
      <circle cx="12" cy="15" r="5" />
      <path d="m8 3 4 7 4-7M10.5 15h3" />
    </g>
  ),
  shield: (
    <g {...S}>
      <path d="M12 3 5 6v5c0 4.5 3 7.7 7 10 4-2.3 7-5.5 7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </g>
  ),
  check: (
    <g {...S}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8 12.5 2.7 2.7L16 9.5" />
    </g>
  ),
  "smoke-free": (
    <g {...S}>
      <rect x="3" y="13" width="12" height="3" rx="1" />
      <path d="M16 13h4M17 10c0-1.5 1.5-1.5 1.5-3" />
      <path d="m4 4 16 16" />
    </g>
  ),
  "no-weapon": (
    <g {...S}>
      <path d="M5 9h11v4H9l-2 3H5v-3H3V10h2z" />
      <path d="m4 4 16 16" />
    </g>
  ),
  secret: (
    <g {...S}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="10" r="2.2" />
      <path d="M12 12.2V16M10 16h4" />
    </g>
  ),
  party: (
    <g {...S}>
      <path d="m4 20 5-12 7 7z" />
      <path d="M13 5.5c.6-1 1.6-1.4 2.6-1.3M17 9c1.2-.2 2 .3 2.6 1.2M15 3v2M20 6l-1.5 1.5M11 8l1-2" />
    </g>
  ),
  building: (
    <g {...S}>
      <path d="M5 21V5l7-2v18M12 8h7v13M3 21h18" />
      <path d="M8 8h1M8 12h1M8 16h1M15 12h1M15 16h1" />
    </g>
  ),
  code: (
    <g {...S}>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
    </g>
  ),
  cloud: (
    <g {...S}>
      <path d="M7.5 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.4 1.8A3.6 3.6 0 0 1 17.5 18z" />
    </g>
  ),
  people: (
    <g {...S}>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M15.5 14.2A4.6 4.6 0 0 1 21 19" />
    </g>
  ),
  megaphone: (
    <g {...S}>
      <path d="M4 10v4l3 1 11 5V4L7 9z" />
      <path d="m7 15 1 4h3l-1-3.2M20 9l1-1M20 14l1 1" />
    </g>
  ),
  palette: (
    <g {...S}>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.8 2-1.7 0-1.6-1.7-1.8-1.7-3.3 0-1 .8-1.7 2-1.7h2.2a5 5 0 0 0 5-5c0-3-4.2-5.3-9.5-5.3Z" />
      <circle cx="8" cy="10" r="1" fill="currentColor" />
      <circle cx="11" cy="7" r="1" fill="currentColor" />
      <circle cx="15" cy="8" r="1" fill="currentColor" />
    </g>
  ),
  research: (
    <g {...S}>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
      <path d="M7.5 15h9" />
    </g>
  ),
  mail: (
    <g {...S}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </g>
  ),
  play: (
    <g {...S}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m10 8.5 5 3.5-5 3.5z" />
    </g>
  ),
  spark: (
    <g {...S}>
      <path d="M12 2.5c.7 5.2 2.8 7.3 8 8-5.2.7-7.3 2.8-8 8-.7-5.2-2.8-7.3-8-8 5.2-.7 7.3-2.8 8-8Z" />
      <path d="M19 16.5c.2 1.5.9 2.2 2.4 2.4-1.5.2-2.2.9-2.4 2.4-.2-1.5-.9-2.2-2.4-2.4 1.5-.2 2.2-.9 2.4-2.4Z" />
    </g>
  ),
  cube: (
    <g {...S}>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </g>
  ),
  orbit: (
    <g {...S}>
      <circle cx="12" cy="12" r="3.6" />
      <ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-22 12 12)" />
    </g>
  ),
};

export type Icon3DProps = {
  name: Icon3DName | (string & {});
  size?: "sm" | "md" | "lg";
  tone?: Icon3DTone;
  glow?: boolean;
  className?: string;
};

export function Icon3D({ name, size = "md", tone = "teal", glow = false, className = "" }: Icon3DProps) {
  const glyph = GLYPHS[name as Icon3DName] ?? GLYPHS.cube;
  return (
    <span
      className={`icon3d icon3d--${size} icon3d--${tone} ${glow ? "icon3d--glow" : ""} ${className}`}
      aria-hidden="true"
    >
      <span className="icon3d-float">
        <span className="icon3d-side icon3d-side-back" />
        <span className="icon3d-side icon3d-side-mid" />
        <span className="icon3d-face">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {glyph}
          </svg>
        </span>
      </span>
    </span>
  );
}

export default Icon3D;
