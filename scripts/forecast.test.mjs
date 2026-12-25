/**
 * Regression guard for the TecnoIndicator scenario chart.
 *
 * The reported bug: clicking "Max" drew the *minimum* line and vice versa. The
 * cause was hand-written SVG paths with the min/max geometry swapped — SVG y
 * grows downwards, so the larger forecast has to be the smaller y. These tests
 * fail if the geometry is ever inverted again.
 */
import assert from "node:assert/strict";
import test from "node:test";

import { SCENARIOS, SCENARIO_ORDER, SCENARIO_COLORS, buildChart } from "../src/lib/forecast.ts";

const chart = buildChart();

test("every series has the same number of points", () => {
  const lengths = new Set(Object.values(SCENARIOS).map((series) => series.length));
  assert.equal(lengths.size, 1);
  for (const key of Object.keys(SCENARIOS)) {
    assert.equal(chart.points[key].length, SCENARIOS.avg.length);
  }
});

test("a higher forecast is drawn higher up the chart", () => {
  // SVG y grows downwards: max must have the smallest y at every horizon.
  for (let i = 0; i < SCENARIOS.avg.length; i += 1) {
    const maxY = chart.points.max[i].y;
    const avgY = chart.points.avg[i].y;
    const minY = chart.points.min[i].y;
    assert.ok(maxY < avgY, `horizon ${i}: max (${maxY}) should sit above avg (${avgY})`);
    assert.ok(avgY < minY, `horizon ${i}: avg (${avgY}) should sit above min (${minY})`);
    assert.ok(SCENARIOS.max[i] > SCENARIOS.avg[i], `horizon ${i}: max value must exceed avg`);
    assert.ok(SCENARIOS.avg[i] > SCENARIOS.min[i], `horizon ${i}: avg value must exceed min`);
  }
});

test("the max ribbon sits above the min ribbon and the lines never cross", () => {
  chart.points.max.forEach((point, i) => {
    assert.ok(point.y < chart.points.min[i].y, `horizon ${i}: max must be above min`);
  });
  // The top of the chart is the max series' best case, not the min series'.
  assert.ok(Math.min(...chart.points.max.map((p) => p.y)) < Math.min(...chart.points.min.map((p) => p.y)));
});

test("paths are valid polylines inside the viewBox", () => {
  for (const key of Object.keys(SCENARIOS)) {
    const path = chart.paths[key];
    assert.ok(path.startsWith("M"), `${key} path must start with a moveto`);
    assert.equal(path.match(/L/g)?.length, SCENARIOS.avg.length - 1);
    for (const point of chart.points[key]) {
      assert.ok(point.x >= 0 && point.x <= 240, `${key}: x out of bounds`);
      assert.ok(point.y >= 0 && point.y <= 90, `${key}: y out of bounds`);
    }
  }
});

test("x is monotonic and the domain matches the data", () => {
  for (const key of Object.keys(SCENARIOS)) {
    const xs = chart.points[key].map((p) => p.x);
    for (let i = 1; i < xs.length; i += 1) assert.ok(xs[i] > xs[i - 1], `${key}: x must increase`);
  }
  assert.equal(chart.domain.low, Math.min(...Object.values(SCENARIOS).flat()));
  assert.equal(chart.domain.high, Math.max(...Object.values(SCENARIOS).flat()));
});

test("the button order and colours are stable", () => {
  assert.deepEqual([...SCENARIO_ORDER], ["max", "avg", "min"]);
  assert.equal(SCENARIO_COLORS.max, "#fb7185");
  assert.equal(SCENARIO_COLORS.min, "#5eead4");
});
