"use client";

import Image from "next/image";

/**
 * 3D logos for the "LoBot's open‑source community" statistic cards.
 *
 * One pre‑rendered 3D emblem per community part, all drawn on the same art
 * direction (glossy translucent teal glass, ember rim light, deep charcoal
 * ground) so the set reads as one family. Pre‑rendered on purpose: the About
 * page already runs the world canvas, and six more live WebGL contexts would
 * spend the mobile context budget for decoration. A static 3D mark keeps the
 * `webgl` / `lite` / `dom` tiers and `prefers‑reduced‑motion` identical, and
 * matches the existing `public/images/badge/lobotmostactiveproject.png`.
 */
export const COMMUNITY_LOGO_SRC = {
  developers: "/images/community/developers.png",
  contributors: "/images/community/contributors.png",
  agents: "/images/community/agents.png",
  contributions: "/images/community/contributions.png",
  pulls: "/images/community/pull-requests.png",
  forks: "/images/community/forks.png",
} as const;

export type CommunityLogoKind = keyof typeof COMMUNITY_LOGO_SRC;

/**
 * A community logo tile.
 *
 * The tile is a fixed square: `width`/`height` on the image plus the explicit
 * tile size reserve the layout, so the counter below never jumps when the
 * artwork loads. Motion is hover‑only and inherits the card's `group`, so it is
 * disabled entirely under `prefers‑reduced‑motion` (no autonomous animation).
 */
export function CommunityLogo({
  kind,
  alt,
  className = "",
}: {
  kind: CommunityLogoKind;
  alt: string;
  className?: string;
}) {
  return (
    <span
      data-community-logo={kind}
      className={`relative mb-5 inline-flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] border border-teal-400/25 bg-[#05070a] shadow-[0_0_0_1px_rgb(4_6_11/0.6),0_18px_40px_-18px_rgba(45_212_191/0.55)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.05] ${className}`}
    >
      <Image
        src={COMMUNITY_LOGO_SRC[kind]}
        alt={alt}
        width={512}
        height={512}
        className="h-full w-full object-cover [filter:drop-shadow(0_0_14px_rgba(45_212_191/0.35))]"
      />
    </span>
  );
}
