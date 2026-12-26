"use client";

import { useApp } from "@/components/Providers";
import { MODE_KEYS, storePref, type WorldPref } from "@/lib/world-mode";
import { useWorld } from "@/lib/use-world";

const OPTIONS: WorldPref[] = ["auto", "full", "static"];

/**
 * Small, honest control in the footer: which engine is live, and a way to
 * override it. A visitor on a software rasteriser sees `WebGL lite` or
 * `CSS only` and can still ask for the full scene.
 */
export function WorldToggle() {
  const { t } = useApp();
  const { mode, pref, probe } = useWorld();

  const labels: Record<WorldPref, string> = {
    auto: t.world.auto,
    full: t.world.full,
    static: t.world.static,
  };
  const modeText = t.world[MODE_KEYS[mode]];

  return (
    <div className="flex items-center gap-1.5" data-testid="world-toggle">
      <span className="mr-1 hidden text-[var(--ink-mute)] sm:inline">{t.world.label}</span>
      <span
        aria-hidden="true"
        title={probe.renderer || probe.reason || modeText}
        data-testid="world-mode"
        className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-1 text-[9.5px] tracking-[0.1em] text-teal-300"
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-teal-400"
          style={{ opacity: mode === "dom" ? 0.35 : 1 }}
        />
        {modeText}
      </span>
      <div role="group" aria-label={t.world.label} className="flex items-center gap-1">
        {OPTIONS.map((option) => {
          const active = pref === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => storePref(option)}
              aria-pressed={active}
              data-testid={`world-${option}`}
              className={`cursor-pointer rounded-full border px-2 py-1 text-[9.5px] tracking-[0.1em] uppercase transition ${
                active
                  ? "border-teal-400/50 bg-teal-400/10 text-teal-200"
                  : "border-transparent text-[var(--ink-mute)] hover:border-[var(--edge)] hover:text-[var(--ink)]"
              }`}
            >
              {labels[option]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
