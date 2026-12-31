import type { ReactNode } from "react";

/**
 * A lightweight, decorative mission instrument for the home hero.
 *
 * The real Three.js core remains behind this component. This SVG/CSS layer adds
 * a readable orbital silhouette even while the WebGL bundle is loading, and it
 * is intentionally aria-hidden: the forecast values and labels remain real DOM
 * in ForecastTerminal rather than living only in an illustration.
 */
export function OrbitalScope({ labels }: { labels: readonly string[] }) {
  const nodes: ReactNode[] = labels.slice(0, 3).map((label, index) => (
    <span key={`${label}-${index}`} className={`space-orbit__label space-orbit__label--${index}`}>
      <i aria-hidden="true" />
      {label}
    </span>
  ));

  return (
    <div className="space-orbit" aria-hidden="true">
      <div className="space-orbit__halo" />
      <div className="space-orbit__ring space-orbit__ring--outer" />
      <div className="space-orbit__ring space-orbit__ring--middle" />
      <div className="space-orbit__ring space-orbit__ring--inner" />
      <div className="space-orbit__axis space-orbit__axis--x" />
      <div className="space-orbit__axis space-orbit__axis--y" />

      <svg className="space-orbit__trajectory" viewBox="0 0 400 400" fill="none">
        <path d="M38 248 C92 102 238 54 360 142 C278 212 174 314 38 248Z" />
        <path className="space-orbit__trajectory-dash" d="M62 290 C154 348 302 278 342 188" />
        <circle cx="82" cy="178" r="4" />
        <circle cx="314" cy="112" r="3" />
        <circle cx="278" cy="294" r="3" />
      </svg>

      <div className="space-orbit__planet">
        <span className="space-orbit__planet-shine" />
        <span className="space-orbit__planet-orbit" />
      </div>
      <span className="space-orbit__satellite space-orbit__satellite--one" />
      <span className="space-orbit__satellite space-orbit__satellite--two" />
      <span className="space-orbit__satellite space-orbit__satellite--three" />

      <div className="space-orbit__labels">{nodes}</div>
      <span className="space-orbit__crosshair space-orbit__crosshair--tl" />
      <span className="space-orbit__crosshair space-orbit__crosshair--br" />
    </div>
  );
}
