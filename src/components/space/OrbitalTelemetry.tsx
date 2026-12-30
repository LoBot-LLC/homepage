"use client";

import { useApp } from "@/components/Providers";
import { Glyph } from "@/components/Glyphs";
import { LoBotMark } from "@/components/Icons";

/**
 * A small, canvas-free observatory for the three inputs behind TecnoIndicator.
 * The orbital drawing is decorative; the commodity names and horizon labels are
 * real DOM so the panel remains useful with WebGL, CSS transforms, or JS off.
 */
export function OrbitalTelemetry() {
  const { t } = useApp();
  const sc = t.home.showcase;
  const signals = [
    { key: "oil", label: sc.nodeOil, detail: sc.nodeOilSub, glyph: "volatility" },
    { key: "power", label: sc.nodePower, detail: sc.nodePowerSub, glyph: "bolt" },
    { key: "water", label: sc.nodeWater, detail: sc.nodeWaterSub, glyph: "globe" },
  ] as const;

  return (
    <div className="orbital-telemetry" role="group" aria-label={sc.cardTitle} data-testid="orbital-telemetry">
      <div className="orbital-telemetry__head">
        <span className="orbital-telemetry__title">
          <span className="orbital-telemetry__live" aria-hidden="true" />
          {sc.cardTitle}
        </span>
        <span className="orbital-telemetry__horizon">{sc.horizon}</span>
      </div>

      <div className="orbital-telemetry__stage" aria-hidden="true">
        <svg viewBox="0 0 320 180" className="orbital-telemetry__drawing" focusable="false">
          <ellipse className="orbital-telemetry__orbit orbital-telemetry__orbit--outer" cx="160" cy="90" rx="132" ry="60" />
          <ellipse className="orbital-telemetry__orbit orbital-telemetry__orbit--middle" cx="160" cy="90" rx="98" ry="48" transform="rotate(-18 160 90)" />
          <ellipse className="orbital-telemetry__orbit orbital-telemetry__orbit--inner" cx="160" cy="90" rx="58" ry="28" transform="rotate(24 160 90)" />
          <path className="orbital-telemetry__route" d="M28 90 C70 18 112 22 160 90 S250 162 292 90" />
          <path className="orbital-telemetry__route orbital-telemetry__route--reverse" d="M28 90 C70 162 112 158 160 90 S250 18 292 90" />
          <circle className="orbital-telemetry__star" cx="42" cy="42" r="2" />
          <circle className="orbital-telemetry__star" cx="278" cy="132" r="1.5" />
          <circle className="orbital-telemetry__star" cx="248" cy="30" r="1.5" />
        </svg>
        <div className="orbital-telemetry__core">
          <LoBotMark className="h-6 w-6" />
          <span>{sc.nodeAi}</span>
        </div>
        {signals.map((signal, index) => (
          <span key={signal.key} className={`orbital-telemetry__satellite orbital-telemetry__satellite--${index}`}>
            <Glyph name={signal.glyph} className="h-3.5 w-3.5" />
          </span>
        ))}
      </div>

      <ol className="orbital-telemetry__signals">
        {signals.map((signal, index) => (
          <li key={signal.key} data-testid={`orbital-signal-${signal.key}`}>
            <span className="orbital-telemetry__signal-icon" aria-hidden="true">
              <Glyph name={signal.glyph} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="orbital-telemetry__signal-label">{signal.label}</span>
              <span className="orbital-telemetry__signal-detail">{signal.detail}</span>
            </span>
            <span className="orbital-telemetry__signal-index" aria-hidden="true">0{index + 1}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
