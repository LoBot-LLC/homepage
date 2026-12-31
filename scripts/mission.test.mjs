import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import en from "../src/i18n/en.ts";
import es from "../src/i18n/es.ts";
import vi from "../src/i18n/vi.ts";
import {
  DRAG_THRESHOLD_PX,
  INITIAL_MISSION_ORBIT,
  MISSION_IDS,
  MISSION_LAYOUT,
  dragExceedsThreshold,
  isMissionId,
  missionReading,
  nextMissionId,
  orbitFromDrag,
  pointerNdc,
  rotationFromDrag,
} from "../src/lib/mission.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("mission IDs are stable, unique, and shared by every layout", () => {
  assert.deepEqual(MISSION_IDS, ["origin", "oil", "power", "water", "ai"]);
  assert.equal(new Set(MISSION_IDS).size, MISSION_IDS.length);
  for (const id of MISSION_IDS) {
    assert.ok(isMissionId(id));
    assert.equal(MISSION_LAYOUT[id].position.length, 3);
    assert.match(MISSION_LAYOUT[id].color, /^#[0-9a-f]{6}$/i);
    assert.ok(MISSION_LAYOUT[id].radius > 0);
  }
  assert.equal(isMissionId("translated-label"), false);
  assert.equal(nextMissionId("ai", 1), "origin");
  assert.equal(nextMissionId("origin", -1), "ai");
});

test("pointer coordinates use the actual canvas rectangle", () => {
  const rect = { left: 100, top: 50, width: 400, height: 200 };
  assert.deepEqual(pointerNdc(100, 50, rect), { x: -1, y: 1 });
  assert.deepEqual(pointerNdc(300, 150, rect), { x: 0, y: 0 });
  assert.deepEqual(pointerNdc(500, 250, rect), { x: 1, y: -1 });
  assert.equal(pointerNdc(300, 150, { ...rect, width: 0 }), null);
  assert.equal(pointerNdc(300, 150, { ...rect, height: -1 }), null);
});

test("click and drag are separated by a travel threshold", () => {
  assert.equal(dragExceedsThreshold(10, 10, 10 + DRAG_THRESHOLD_PX, 10), false);
  assert.equal(dragExceedsThreshold(10, 10, 10 + DRAG_THRESHOLD_PX + 1, 10), true);
  assert.equal(dragExceedsThreshold(10, 10, 10, 10 + DRAG_THRESHOLD_PX + 1), true);
});

test("object and orbit rotations remain bounded and reversible", () => {
  const start = { x: 0.2, y: -0.4 };
  const rotated = rotationFromDrag(start, 100, -100);
  assert.notDeepEqual(rotated, start);
  assert.ok(rotated.x >= -Math.PI && rotated.x <= Math.PI);
  assert.ok(Math.abs(rotationFromDrag(rotated, -100, 100).x - start.x) < 1e-10);
  const orbit = orbitFromDrag(INITIAL_MISSION_ORBIT, 0, 10000);
  assert.ok(Math.abs(orbit.x) <= 0.85);
});

test("scan telemetry is deterministic and accepts localized units", () => {
  assert.deepEqual(missionReading("oil", 0), missionReading("oil", 0));
  assert.notDeepEqual(missionReading("oil", 0), missionReading("oil", 1));
  assert.equal(missionReading("origin", 0, { origin: "años" }).unit, "años");
  assert.equal(missionReading("power", 0, { power: { unit: "USD/kWh" } }).unit, "USD/kWh");
});

test("all locales expose the same mission shape and stable signal keys", () => {
  const shape = (dict) => ({
    labels: Object.keys(dict.home.mission).sort(),
    signals: Object.keys(dict.home.mission.signals).sort(),
    values: dict.home.mission.scenarioValues.length,
  });
  const base = shape(en);
  assert.deepEqual(base.signals, [...MISSION_IDS].sort());
  assert.equal(base.values, 3);
  for (const dict of [es, vi]) assert.deepEqual(shape(dict), base);
  for (const dict of [en, es, vi]) {
    for (const id of MISSION_IDS) {
      const signal = dict.home.mission.signals[id];
      assert.ok(signal.name.length > 1);
      assert.ok(signal.description.length > 20);
      assert.ok(signal.unit.length > 1);
    }
  }
});

test("the preserved mission stages and the new universe home keep their own contracts", () => {
  const scene = read("src/components/mission/MissionScene.tsx");
  const css = read("src/components/mission/MissionCssStage.tsx");
  const consoleSource = read("src/components/mission/MissionConsole.tsx");
  const home = read("src/components/pages/HomeContent.tsx");
  const explorer = read("src/components/world/WorldExplorer.tsx");
  assert.match(home, /<WorldExplorer \/>/);
  assert.doesNotMatch(home, /id="mission-console"|<MissionConsole/);
  assert.match(explorer, /data-universe-object=/);
  assert.match(explorer, /universe-scan/);
  assert.match(explorer, /universe-reset/);
  for (const contract of [
    "Raycaster",
    "intersectObject",
    "setPointerCapture",
    "releasePointerCapture",
    "pointercancel",
    "lostpointercapture",
    "dragExceedsThreshold",
    "pointerNdc",
  ]) assert.ok(scene.includes(contract), `WebGL missing ${contract}`);
  for (const contract of ["data-mission-css-object", "setPointerCapture", "onKeyDown", "rotationFromDrag"]) {
    assert.ok(css.includes(contract), `CSS fallback missing ${contract}`);
  }
  for (const contract of ["mission-scan", "mission-reset", "mission-rotate-left", "aria-live", "MissionCssStage"]) {
    assert.ok(consoleSource.includes(contract), `console missing ${contract}`);
  }
});
