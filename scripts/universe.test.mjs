import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import en from "../src/i18n/en.ts";
import es from "../src/i18n/es.ts";
import vi from "../src/i18n/vi.ts";
import {
  INITIAL_UNIVERSE_ORBIT,
  INITIAL_UNIVERSE_ROTATIONS,
  UNIVERSE_OBJECTS,
  finishUniverseScan,
  getUniverseState,
  nextUniverseId,
  resetUniverse,
  scanUniverse,
  selectUniverse,
  setUniverseDrag,
  setUniverseOrbit,
  setUniverseRotation,
} from "../src/lib/universe.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const ids = UNIVERSE_OBJECTS.map((object) => object.id);

test("universe IDs are stable, unique, and map to all six existing anchors", () => {
  assert.deepEqual(ids, ["origin", "problem", "solution", "ecosystem", "ai-core", "contact"]);
  assert.equal(new Set(ids).size, ids.length);
  for (const object of UNIVERSE_OBJECTS) {
    assert.equal(object.chapterId, object.id);
    assert.ok(object.radius > 0);
    assert.match(object.color, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(nextUniverseId("contact", 1), "origin");
  assert.equal(nextUniverseId("origin", -1), "contact");
});

test("selection, rotation, orbit, drag, scan, and reset share one store", () => {
  resetUniverse();
  selectUniverse("problem");
  assert.equal(getUniverseState().selected, "problem");
  setUniverseRotation("problem", { x: 0.4, y: -0.2 });
  setUniverseOrbit({ x: 0.3, y: 0.5 });
  setUniverseDrag(true, "problem");
  assert.deepEqual(getUniverseState().rotations.problem, { x: 0.4, y: -0.2 });
  assert.deepEqual(getUniverseState().orbit, { x: 0.3, y: 0.5 });
  assert.equal(getUniverseState().dragging, true);
  scanUniverse();
  assert.equal(getUniverseState().scanning, true);
  assert.equal(getUniverseState().scanToken, 1);
  finishUniverseScan();
  assert.equal(getUniverseState().scanning, false);
  resetUniverse();
  assert.deepEqual(getUniverseState().rotations, INITIAL_UNIVERSE_ROTATIONS);
  assert.deepEqual(getUniverseState().orbit, INITIAL_UNIVERSE_ORBIT);
  assert.equal(getUniverseState().dragging, false);
  assert.equal(getUniverseState().active, null);
});

test("all locales expose the same universe copy and stable object keys", () => {
  const shape = (dict) => ({
    keys: Object.keys(dict.home.universe).sort(),
    chapters: Object.keys(dict.home.universe.chapters).sort(),
    labels: Object.keys(dict.home.universe.objectLabels).sort(),
  });
  const base = shape(en);
  assert.deepEqual(base.chapters, [...ids].sort());
  assert.deepEqual(base.labels, [...ids].sort());
  for (const dict of [es, vi]) assert.deepEqual(shape(dict), base);
  for (const dict of [en, es, vi]) {
    assert.ok(dict.home.universe.viewportLabel.length > 10);
    assert.ok(dict.home.universe.instructions.length > 40);
    for (const id of ids) assert.ok(dict.home.universe.objectLabels[id].length > 2);
  }
});

test("the home mounts the universe explorer instead of the removed mission section", () => {
  const home = read("src/components/pages/HomeContent.tsx");
  assert.match(home, /<WorldExplorer \/>/);
  assert.doesNotMatch(home, /id="mission-console"|<MissionConsole/);
  for (const id of ids) assert.match(home, new RegExp(`id="${id}"`));
  assert.doesNotMatch(read("src/i18n/en.ts"), /Inspect the signals behind every decision/);
});

test("the WebGL world owns raycast picking and reversible pointer gestures", () => {
  const scene = read("src/components/world/Scene.tsx");
  const interaction = read("src/components/world/WorldInteraction.tsx");
  const camera = read("src/components/world/CameraRig.tsx");
  assert.match(scene, /name="universe-objects"/);
  assert.match(scene, /<UniverseObject/);
  assert.match(scene, /<WorldInteractionController \/>/);
  for (const contract of [
    "Raycaster",
    "intersectObject",
    "setPointerCapture",
    "releasePointerCapture",
    "pointercancel",
    "lostpointercapture",
    "dragExceedsThreshold",
    "pointerNdc",
  ]) assert.ok(interaction.includes(contract), `WebGL missing ${contract}`);
  assert.match(camera, /manipulating/);
  assert.match(camera, /interaction\.orbit/);
  assert.doesNotMatch(interaction, /addEventListener\("wheel"/);
});

test("the CSS fallback exposes real buttons with equivalent drag and keyboard contracts", () => {
  const dom = read("src/components/world/DomWorld.tsx");
  const css = read("src/app/globals.css");
  for (const contract of [
    "data-universe-css-object",
    "setPointerCapture",
    "releasePointerCapture",
    "dragExceedsThreshold",
    "rotationFromDrag",
    "orbitFromDrag",
    "onPointerCancel",
    "onLostPointerCapture",
    "aria-pressed",
  ]) assert.ok(dom.includes(contract), `CSS fallback missing ${contract}`);
  assert.match(css, /\.dom-world__scan[\s\S]{0,180}pointer-events:\s*none/);
  assert.match(css, /body\.world-interactive \.dom-world\[data-active="true"\] \.dom-node[\s\S]{0,100}pointer-events:\s*auto/);
});

test("the preserved core-problem implementations remain in the repository", () => {
  assert.match(read("src/components/product/CoreProblemMap.tsx"), /CoreProblemScene/);
  assert.match(read("src/components/product/CoreProblemScene.tsx"), /export default function CoreProblemScene/);
  assert.match(read("src/components/mission/MissionScene.tsx"), /Raycaster/);
  assert.match(read("src/components/mission/MissionCssStage.tsx"), /data-mission-css-object/);
});
