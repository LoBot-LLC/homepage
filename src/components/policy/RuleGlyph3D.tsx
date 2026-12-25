import type { CSSProperties, ReactNode } from "react";
import styles from "./Policy.module.css";

export type RuleIconName =
  | "respect"
  | "tasks"
  | "no-smoke"
  | "no-weapons"
  | "no-hacking"
  | "no-secrets"
  | "fun";

/** Order matches `policy.employees.items` in every i18n dictionary. */
export const RULE_ICON_ORDER: readonly RuleIconName[] = [
  "respect",
  "tasks",
  "no-smoke",
  "no-weapons",
  "no-hacking",
  "no-secrets",
  "fun",
];

/** Teal-family tones within the existing brand ramp + allowed accent hues. */
export const RULE_TONES: Record<RuleIconName, { from: string; to: string; glow: string }> = {
  respect: { from: "#0d9488", to: "#2dd4bf", glow: "rgba(20,184,166,0.5)" },
  tasks: { from: "#059669", to: "#34d399", glow: "rgba(16,185,129,0.45)" },
  "no-smoke": { from: "#0369a1", to: "#38bdf8", glow: "rgba(56,189,248,0.42)" },
  "no-weapons": { from: "#be123c", to: "#fb7185", glow: "rgba(244,63,94,0.38)" },
  "no-hacking": { from: "#0f766e", to: "#5eead4", glow: "rgba(45,212,191,0.42)" },
  "no-secrets": { from: "#1d4ed8", to: "#60a5fa", glow: "rgba(59,130,246,0.4)" },
  fun: { from: "#b45309", to: "#fbbf24", glow: "rgba(245,158,11,0.4)" },
};

function Glyph({ name }: { name: RuleIconName }): ReactNode {
  switch (name) {
    case "respect":
      return (
        <>
          <circle cx="8" cy="7.5" r="3" />
          <circle cx="16" cy="7.5" r="3" />
          <path d="M2.8 20v-1.4A4.6 4.6 0 0 1 7.4 14h1.2a4.6 4.6 0 0 1 4.6 4.6V20" />
          <path d="M14.8 14h1.8a4.6 4.6 0 0 1 4.6 4.6V20" />
        </>
      );
    case "tasks":
      return (
        <>
          <circle cx="12" cy="12" r="8.4" />
          <path d="M8.3 12.4l2.5 2.5 4.9-5.4" />
        </>
      );
    case "no-smoke":
      return (
        <>
          <path d="M3.5 15.5h12v3.2h-12z" />
          <path d="M17 15.5h3.5v3.2H17z" />
          <path d="M17.5 8.8c0-2 1.4-2.8 1.4-4.8" />
          <path d="M4 4.5l16 15" />
        </>
      );
    case "no-weapons":
      return (
        <>
          <path d="M12 3.2l7 2.9v5.7c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6.1l7-2.9z" />
          <path d="M5.2 5l13.6 14.4" />
        </>
      );
    case "no-hacking":
      return (
        <>
          <rect x="4.6" y="10.2" width="14.8" height="10" rx="3" />
          <path d="M8.2 10.2V7.4a3.8 3.8 0 0 1 7.6 0v2.8" />
          <path d="M4 4l16 16" />
        </>
      );
    case "no-secrets":
      return (
        <>
          <path d="M2.8 12S6.4 6.2 12 6.2 21.2 12 21.2 12 17.6 17.8 12 17.8 2.8 12 2.8 12z" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M4 4l16 16" />
        </>
      );
    case "fun":
      return (
        <>
          <path d="M11 3.8l2 5.2 5.2 2-5.2 2-2 5.2-2-5.2-5.2-2 5.2-2z" />
          <path d="M19 2.8v3M17.5 4.3h3" />
          <path d="M19.4 15.6v2.2M18.3 16.7h2.2" />
        </>
      );
  }
}

/**
 * CSS-3D extruded icon token (no emoji): stacked physical layers, gradient
 * face, specular rim and inline vector glyph. Decorative (`aria-hidden`).
 */
export function RuleGlyph3D({
  name,
  className = "",
  size = "md",
  delay = 0,
}: {
  name: RuleIconName;
  className?: string;
  size?: "sm" | "md" | "lg";
  delay?: number;
}) {
  const tone = RULE_TONES[name];
  const sizeClass = size === "sm" ? styles.iconSm : size === "lg" ? styles.iconLg : styles.iconMd;
  const style = {
    "--tone-from": tone.from,
    "--tone-to": tone.to,
    "--tone-glow": tone.glow,
    "--icon-delay": `${delay}s`,
  } as CSSProperties;

  return (
    <span aria-hidden="true" className={`${styles.iconToken} ${sizeClass} ${className}`} style={style}>
      <span className={styles.iconLayer2} />
      <span className={styles.iconLayer1} />
      <span className={styles.iconFace}>
        <span className={styles.iconShine} />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.iconGlyph}
        >
          <Glyph name={name} />
        </svg>
      </span>
    </span>
  );
}
