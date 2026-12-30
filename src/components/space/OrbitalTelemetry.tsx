"use client";

import { useApp } from "@/components/Providers";
import { Glyph } from "@/components/Glyphs";

/** Semantic telemetry: the orbit is decoration, the signals are real HTML. */
export function OrbitalTelemetry() {
  const { t } = useApp();
  const sc = t.home.showcase;
  const signals = [
    { label: sc.nodeOil, sub: sc.nodeOilSub, glyph: "volatility" },
    { label: sc.nodePower, sub: sc.nodePowerSub, glyph: "bolt" },
    { label: sc.nodeWater, sub: sc.nodeWaterSub, glyph: "globe" },
    { label: sc.nodeAi, sub: sc.nodeAiSub, glyph: "brain" },
  ];
  return (
    <div className="orbital-telemetry panel" data-testid="orbital-telemetry">
      <div className="orbital-telemetry__top">
        <span>{sc.cardTitle}</span><span>{sc.horizon}</span>
      </div>
      <svg viewBox="0 0 320 190" aria-hidden="true">
        <circle cx="160" cy="95" r="48" fill="none" stroke="currentColor" strokeOpacity="0.18" />
        <circle cx="160" cy="95" r="72" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 6" />
        <ellipse cx="160" cy="95" rx="135" ry="40" fill="none" stroke="currentColor" strokeOpacity="0.25" transform="rotate(-18 160 95)" />
        <circle cx="160" cy="95" r="8" fill="currentColor" />
        <circle cx="62" cy="74" r="5" fill="currentColor" />
        <circle cx="260" cy="125" r="4" fill="currentColor" />
        <path d="M160 95L62 74M160 95L260 125M160 95L160 22" fill="none" stroke="currentColor" strokeOpacity="0.3" />
      </svg>
      <ol className="orbital-telemetry__signals">
        {signals.map((signal) => (
          <li key={signal.label}>
            <Glyph name={signal.glyph} className="h-4 w-4" />
            <span><strong>{signal.label}</strong><small>{signal.sub}</small></span>
          </li>
        ))}
      </ol>
      <div className="orbital-telemetry__insight">
        <span>{sc.insightTag}</span><p>{sc.insightText}</p>
      </div>
    </div>
  );
}
