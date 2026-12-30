import type { CSSProperties } from "react";

const STARS = Array.from({ length: 48 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53 + 7) % 100}%`,
  size: index % 7 === 0 ? 3 : index % 3 === 0 ? 2 : 1,
  delay: `${(index % 9) * 0.37}s`,
}));

/** A complete, server-rendered decorative space composition. */
export function CSSSpaceScene() {
  return (
    <div className="css-space" data-testid="css-space-fallback" data-space-fallback="true" aria-hidden="true">
      <div className="css-space__grid" />
      <div className="css-space__stars">
        {STARS.map((star, index) => (
          <span
            key={index}
            className="css-space__star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            } as CSSProperties}
          />
        ))}
      </div>
      <div className="css-space__planet-wrap">
        <div className="css-space__halo" />
        <div className="css-space__planet">
          <span className="css-space__continent css-space__continent--one" />
          <span className="css-space__continent css-space__continent--two" />
          <span className="css-space__terminator" />
        </div>
        <div className="css-space__ring css-space__ring--one" />
        <div className="css-space__ring css-space__ring--two" />
        <div className="css-space__satellite" />
      </div>
      <div className="css-space__horizon" />
    </div>
  );
}
