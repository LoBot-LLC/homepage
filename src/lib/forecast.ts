/**
 * TecnoIndicator forecast geometry.
 *
 * The scenario numbers are the source of truth; the SVG path is derived from
 * them. That matters because SVG y grows downwards: a scenario that forecasts a
 * higher price must be drawn at a *smaller* y. The previous chart hard-coded its
 * paths and had max below min, so the Min / Max buttons looked swapped.
 */

export const SCENARIOS = {
  min: [58, 57.4, 58.2, 59.6, 61, 62.1, 63.8, 65.2, 66.9, 68.6],
  avg: [60, 60.4, 61.8, 63.5, 64.9, 66.8, 69.1, 71.4, 73.6, 75.9],
  max: [62.5, 63.9, 65.8, 68.7, 70.9, 73.8, 76.9, 80.2, 83.4, 86.1],
} as const;

/** Reading order, top of the chart first. */
export const SCENARIO_ORDER = ["max", "avg", "min"] as const;

export const SCENARIO_COLORS = {
  min: "#5eead4",
  avg: "#2dd4bf",
  max: "#fb7185",
} as const;

export type Scenario = keyof typeof SCENARIOS;

export const CHART_W = 240;
export const CHART_H = 90;
export const PAD_TOP = 8;
export const PAD_BOTTOM = 10;

export type ChartPoint = { x: number; y: number };

export type Chart = {
  /** Lowest and highest forecast value across all scenarios (USD). */
  domain: { low: number; high: number };
  points: Record<Scenario, ChartPoint[]>;
  paths: Record<Scenario, string>;
};

/** Build the chart in a single shared y-domain so the lines stay comparable. */
export function buildChart(width = CHART_W, height = CHART_H): Chart {
  const all = Object.values(SCENARIOS).flat();
  const low = Math.min(...all);
  const high = Math.max(...all);
  const length = SCENARIOS.avg.length;

  const x = (index: number) => (index / (length - 1)) * width;
  // Higher value → smaller y (SVG y points down).
  const y = (value: number) => PAD_BOTTOM + (1 - (value - low) / (high - low)) * (height - PAD_TOP - PAD_BOTTOM);

  const points = {} as Record<Scenario, ChartPoint[]>;
  const paths = {} as Record<Scenario, string>;

  for (const key of Object.keys(SCENARIOS) as Scenario[]) {
    points[key] = SCENARIOS[key].map((value, index) => ({ x: x(index), y: y(value) }));
    paths[key] = points[key]
      .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(" ");
  }

  return { domain: { low, high }, points, paths };
}
