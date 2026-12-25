"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { world } from "@/lib/world";
import { Glyph } from "@/components/Glyphs";

export type MindBranch = { id: string; label: string; items: string[] };

const POSITIONS = ["top", "right", "bottom", "left"] as const;

/**
 * Emblem fallback per department. Every open role names its own glyph in the
 * locale files; this map keeps the card readable if a translation forgets one,
 * so the centre card can never end up with an empty icon box.
 */
export const DEPT_GLYPH: Record<string, string> = {
  Technology: "code",
  Operations: "users",
  "Market Research": "search",
  MarCom: "pen",
};

/** The glyph a role card shows, resolved from its own `icon` or its department. */
export function roleGlyph(role: { dept: string; icon?: string }): string {
  return role.icon ?? DEPT_GLYPH[role.dept] ?? "users";
}

/** Where each wire leaves the centre and where it lands, in the 0–100 viewBox. */
const WIRES = [
  "M50 50 C 50 34 50 26 50 12",
  "M50 50 C 66 50 76 50 90 50",
  "M50 50 C 50 66 50 74 50 88",
  "M50 50 C 34 50 24 50 10 50",
];

/**
 * A radial requirements map: the role in the middle, four branches around it, and
 * every requirement as its own leaf. Rendered as HTML nodes with an SVG wire
 * layer on top of a CSS grid, so the labels stay selectable, translatable and
 * readable by assistive tech — a canvas would have cost all three.
 */
export function RoleMindMap({
  title,
  dept,
  icon,
  centerLabel,
  branches,
  label,
}: {
  title: string;
  dept: string;
  /** Glyph name for this role (see `src/components/Glyphs.tsx`). */
  icon?: string;
  centerLabel: string;
  branches: MindBranch[];
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const emblem = roleGlyph({ dept, icon });

  useGSAP(
    () => {
      if (world.reduced) return;
      const tl = gsap.timeline();
      tl.fromTo(
        "[data-mm-wire]",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.62, ease: "power2.out", stagger: 0.05 },
      ).fromTo(
        "[data-mm-node]",
        { autoAlpha: 0, y: 14, scale: 0.97 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, ease: "power3.out", stagger: 0.05 },
        0.04,
      ).fromTo(
        "[data-mm-icon]",
        { autoAlpha: 0, scale: 0.72 },
        { autoAlpha: 1, scale: 1, duration: 0.34, ease: "back.out(2)" },
        0.16,
      );
      return () => tl.kill();
    },
    { scope: root, dependencies: [title] },
  );

  return (
    <div ref={root} className="mind-map" role="group" aria-label={`${label}: ${title}`}>
      <svg className="mind-map__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {WIRES.map((d) => (
          <path
            key={d}
            data-mm-wire
            className="mind-map__wire"
            d={d}
            pathLength={1}
            strokeDasharray={1}
          />
        ))}
      </svg>

      <div data-mm-node className="mind-map__center">
        <span
          data-mm-icon
          data-testid="policy-role-icon"
          data-glyph={emblem}
          aria-hidden="true"
          className="mind-map__center-icon"
        >
          <Glyph name={emblem} className="h-5 w-5" />
        </span>
        <span className="mind-map__center-label">{centerLabel}</span>
        <span className="mind-map__center-role">{title}</span>
        <span className="mind-map__center-dept">{dept}</span>
      </div>

      {branches.slice(0, 4).map((branch, index) => (
        <div
          key={branch.id}
          data-mm-node
          className={`mind-map__branch mind-map__branch--${POSITIONS[index]}`}
        >
          <p className="mind-map__branch-label">
            <span aria-hidden="true" className="mind-map__branch-mark" />
            {branch.label}
          </p>
          <ul className="mind-map__leaves">
            {branch.items.map((item) => (
              <li key={item} className="mind-map__leaf">
                <span aria-hidden="true" className="mind-map__leaf-dot" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
