import type { SVGProps } from "react";

/**
 * Minimal hand-drawn stroke glyphs. Replacing emoji with a coherent icon set is
 * most of the difference between "template" and "designed".
 */
const PATHS: Record<string, string> = {
  volatility: "M3 5v14h18M6 9l4 5 3-4 5 6",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5",
  columns: "M4 5h5v14H4zM15 5h5v14h-5zM9 5h6",
  horizon: "M3 17h18M6 17a6 6 0 0 1 12 0M12 4v3m6 1 2-2M6 8 4 6",
  brain: "M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.5A3 3 0 0 0 8 18h1V4Zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 1 5.5A3 3 0 0 1 16 18h-1V4Z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-3.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm6-2 4 4",
  sliders: "M4 7h10m4 0h2M4 17h4m4 0h8M14 4v6M8 14v6",
  spark: "m12 3 2.2 6.1L20 11l-5.8 1.9L12 19l-2.2-6.1L4 11l5.8-1.9L12 3Z",
  trend: "M4 18l6-6 4 4 6-8m0 0h-5m5 0v5",
  truck: "M3 7h10v9H3zM13 11h4l3 3v2h-7zM7 19a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 7 19Zm10 0a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 17 19Z",
  box: "m3 8 9-4 9 4v9l-9 4-9-4V8Zm9-4v17M3 8l9 4 9-4",
  briefcase: "M3 8h18v11H3zM9 8V5h6v3M3 13h18",
  factory: "M3 20h18M4 20V10l5 3V10l5 3 5-5v12",
  chart: "M4 20V6m0 14h16M8 17v-4m4 4V9m4 8v-6",
  rocket: "M12 3c3 2 5 5 5 9l-3 3H10l-3-3c0-4 2-7 5-9Zm0 6a1.4 1.4 0 1 0 0-2.8A1.4 1.4 0 0 0 12 9Zm-5 6-3 6 4-2m6-4 3 6-4-2",
  bolt: "m13 3-8 11h5l-1 7 8-11h-5l1-7Z",
  bot: "M7 8h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm5-5v5m-3 6h.01M15 14h.01M2 12h3m14 0h3",
  heart: "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z",
  handshake: "m3 12 4-4 3 3 3-3 3 3 1 1-4 4-2-2-2 2-3-3m12-1 2 2",
  bulb: "M9 18h6m-5 3h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l4 2",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm10 2.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  flag: "M5 21V4m0 0 6 1.5 8-1.5v10l-8 1.5L5 14",
  sun: "M12 4v2m0 12v2M4 12h2m12 0h2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4m0-11.4-1.4 1.4M7.7 16.3l-1.4 1.4M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  check: "m4 12 5 5L20 6",
  nosmoke: "M3 15h16M6 11c0-2 2-3 4-3M2 20 22 4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Zm-3 9 2 2 4-4",
  whisper: "M4 9h3l5-4v14l-5-4H4V9Zm12 0a4 4 0 0 1 0 6",
  party: "m4 20 5-14 9 9-14 5Zm8-11 5 5M9 4v2m8-2v2M4 15h2m12 0h2",
  gem: "m6 4 12 0 3 6-9 10L3 10l3-6Zm-3 6h18M9 4l-3 6 6 10 6-10-3-6",
  scale: "M12 4v16m-6-2h12M5 8h14l-3 5h-8L5 8Z",
  building: "M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M17 12h.01M17 16h.01",
  ruler: "m4 16 12-12 4 4-12 12-4-4Zm4 0 2-2m1-5 2-2m1-1 2-2",
  unlock: "M6 11h12v9H6zM9 11V7a3 3 0 0 1 6-1",
  arrowUpRight: "M7 17 17 7m0 0h-7m7 0v7",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-7 9c0-3.5 3-6 7-6s7 2.5 7 6M17 11a3 3 0 1 0 0-6m1 15c0-2.5-.8-4.3-2-5.4",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14",
  // community-stat logos (About → "LoBot's open-source community") — the
  // git marks GitHub users already read fluently (Octicon/Lucide geometry:
  // git-commit, git-pull-request, git-fork), redrawn as single-path strokes
  // on this same 24px grid. Paired with the existing code/users/bot glyphs
  // above, one per stat card: developers, humans, agents, contributions,
  // pull requests, forks.
  gitCommit: "M3 12h6M15 12h6M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  gitPullRequest: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 9v12M9 6h7a2 2 0 0 1 2 2v7",
  gitFork: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9M12 12v3",
  // role glyphs — one per open role at LoBot, sharing the 24px grid, 1.6px
  // stroke and currentColor so they sit in any theme and never need a fork.
  pipeline: "M3 9h5v6H3zM16 9h5v6h-5zM8 12h8m-2-2 2 2-2 2",
  pen: "M5 19l2.5-.6 9-9-1.9-1.9-9 9L5 19Zm9.6-11.5 2.4-2.4 1.9 1.9-2.4 2.4",
  link: "M9.5 14.5 14.5 9.5M7.5 12.5l-2 2a3.5 3.5 0 0 0 5 5l2-2M16.5 11.5l2-2a3.5 3.5 0 0 0-5-5l-2 2",
};

export type GlyphName = keyof typeof PATHS;

export function Glyph({
  name,
  className = "h-5 w-5",
  ...rest
}: { name: string; className?: string } & SVGProps<SVGSVGElement>) {
  const path = PATHS[name] ?? PATHS.spark;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <path d={path} />
    </svg>
  );
}
