/**
 * Pure-geometry checks for the core-problem mind map.
 *
 *   npm test
 *
 * The map exists in two coordinate systems (a three.js ring and an SVG tether
 * box). Both are derived from `src/lib/coremap.ts`, so the numbers can be
 * asserted here instead of in a browser: if a satellite drifts off the ring, or
 * a wire stops ending at the hub, the map looks broken in a way no screenshot
 * test would name.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  CARD_ANCHORS,
  CORE_RING,
  HUB_TARGETS,
  WIRES,
  focusYaw,
  ringPoint,
  rotateY,
  wirePath,
} from "../src/lib/coremap.ts";

const close = (a, b, epsilon = 1e-3) => Math.abs(a - b) <= epsilon;

test("the four satellites sit on one tilted ring", () => {
  const points = [0, 1, 2, 3].map((index) => ringPoint(index));
  for (const [x, y, z] of points) {
    const radius = Math.sqrt(x * x + y * y + z * z);
    assert.ok(close(radius, CORE_RING.radius, 2e-3), `offset ${radius} != ring radius ${CORE_RING.radius}`);
  }
  // the tilt lifts the ones that sit behind the hub and drops the ones in front
  assert.ok(points[0][1] > 0 && points[2][1] < 0, "the ring must be tilted, not flat");
  assert.ok(close(points[1][1], 0, 3e-3) && close(points[3][1], 0, 3e-3));
});

test("satellites are evenly spaced and never coincide", () => {
  const points = [0, 1, 2, 3].map((index) => ringPoint(index));
  const key = (p) => p.map((n) => n.toFixed(3)).join(",");
  assert.equal(new Set(points.map(key)).size, 4);

  // a square on the ring: all four edges (and both diagonals) equal length
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const edges = points.map((p, i) => dist(p, points[(i + 1) % 4]));
  for (const edge of edges) assert.ok(close(edge, edges[0], 2e-3), `edge ${edge} != ${edges[0]}`);
  assert.ok(close(dist(points[0], points[2]), dist(points[1], points[3]), 2e-3), "diagonals must match");
  assert.ok(close(dist(points[0], points[2]), Math.SQRT2 * edges[0], 3e-3));
});

test("ring points are deterministic and stable under a different count", () => {
  assert.deepEqual(ringPoint(2), ringPoint(2));
  const six = [0, 1, 2, 3, 4, 5].map((index) => ringPoint(index, 6));
  assert.equal(new Set(six.map((p) => p.map((n) => n.toFixed(3)).join(","))).size, 6);
  assert.ok(close(Math.hypot(...six[3]), CORE_RING.radius, 2e-3));
});

test("every card gets one wire, and every wire lands on the hub", () => {
  assert.equal(WIRES.length, 4);
  assert.equal(new Set(WIRES).size, 4);
  assert.equal(CARD_ANCHORS.length, HUB_TARGETS.length);

  WIRES.forEach((path, index) => {
    assert.match(path, /^M[\d.-]+ [\d.-]+ C /);
    const [start, ...rest] = path.slice(1).split(" C ");
    const [ax, ay] = start.split(" ").map(Number);
    const end = rest[0].split(", ").pop().split(" ").map(Number);
    assert.ok(close(ax, CARD_ANCHORS[index][0]) && close(ay, CARD_ANCHORS[index][1]), "wire must start in its card");
    assert.ok(close(end[0], HUB_TARGETS[index][0]) && close(end[1], HUB_TARGETS[index][1]), "wire must end at the hub");
  });
});

test("the tether box keeps the wires out of each other's cards", () => {
  // left cards must aim right of centre, right cards left of centre, and all of
  // them must stay inside the 0–100 box they are stretched over
  for (const [x, y] of [...CARD_ANCHORS, ...HUB_TARGETS]) {
    assert.ok(x > 0 && x < 100 && y > 0 && y < 100, `${x},${y} escapes the tether box`);
  }
  assert.ok(CARD_ANCHORS[0][0] < 50 && CARD_ANCHORS[1][0] > 50);
  assert.ok(CARD_ANCHORS[2][0] < 50 && CARD_ANCHORS[3][0] > 50);
  assert.ok(CARD_ANCHORS[0][1] < HUB_TARGETS[0][1] && CARD_ANCHORS[2][1] > HUB_TARGETS[2][1]);
});

test("wirePath is a plain smooth curve, not a stack of segments", () => {
  const path = wirePath([10, 20], [90, 80]);
  assert.equal(path.match(/C /g)?.length, 1);
  assert.equal(path.match(/[MCL]/g)?.length, 2);
  assert.ok(!path.includes("L"), "the wire is one cubic curve, not a polyline");
  assert.ok(!path.includes("NaN"));
});

test("focus swings a satellite edge-on to its own card's side", () => {
  for (let index = 0; index < 4; index += 1) {
    const side = index % 2 === 0 ? "left" : "right";
    const turned = rotateY(ringPoint(index), focusYaw(index, side));
    // edge-on: full ring radius to that side, no depth offset (the hub badge is
    // 8 rem wide in the middle of the stage, so a node in front of it vanishes)
    // the ring is tilted, so an edge-on satellite reads at 1.55 for the pair whose
    // own radius is untilted and at radius·cos(tilt) for the other pair
    assert.ok(Math.abs(turned[0]) > 1.39, `node ${index} x=${turned[0]} is too close to the hub`);
    assert.ok(Math.abs(turned[0]) <= CORE_RING.radius + 1e-3, `node ${index} x=${turned[0]} overshoots the ring`);
    assert.ok(Math.abs(turned[2]) < 0.02, `node ${index} is ${turned[2]} deep, not edge-on`);
    assert.equal(Math.sign(turned[0]), side === "left" ? -1 : 1, `node ${index} ended on the wrong side`);
  }
});

test("rotateY is a real rotation: it preserves length and undoes itself", () => {
  const point = ringPoint(1);
  const yaw = 0.9;
  const there = rotateY(point, yaw);
  const back = rotateY(there, -yaw);
  assert.ok(close(Math.hypot(...point), Math.hypot(...there), 2e-3));
  assert.ok(close(back[0], point[0], 2e-3) && close(back[2], point[2], 2e-3));
});
