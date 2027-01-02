/**
 * Accuracy + liveness guards for the upgraded Chinese New Year, Halloween and
 * Vietnamese Reunion Day (30/4) 3D scenes and their Canvas 2D fallbacks.
 *
 *   npm test
 *
 * Source-level checks (no WebGL in Node): each scene must carry its cultural
 * motifs, animate them from the clock, honour the light and motion budgets, and
 * be mirrored in the Canvas 2D fallback. Motion tokens must come from the shared
 * MOTION SSOT rather than ad-hoc numbers.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const SCENES = {
  cny: {
    file: "src/components/festive/cnyScene.ts",
    motifs: [
      // Culturally accurate elements (see README "Seasonal themes").
      "福", // inverted fortune character
      "upsideDown",
      "chūnlián", // spring couplets
      "dragon dance",
      "lion",
      "Kongming sky lanterns",
      "koi",
      "hóngbāo", // red envelopes
      "plum blossom",
      "firecracker",
      "sycee", // gold ingots
    ],
    // Animated layers that must each be driven by the clock.
    liveness: ["dragonHead", "lion", "skyLanterns", "envelopes", "petals", "coins", "crackerSmoke"],
  },
  halloween: {
    file: "src/components/festive/halloweenScene.ts",
    motifs: [
      "Jack-o'-lantern",
      "witch",
      "cauldron",
      "black cat",
      "spider",
      "bat",
      "ghost",
      "will-o'-the-wisps",
      "Samhain",
      "lightning",
    ],
    liveness: ["witchGroup", "cat", "spider", "bats", "ghosts", "pumpkins", "wisps", "bubbles"],
  },
  reunion: {
    file: "src/components/festive/reunionScene.ts",
    motifs: [
      "Reunification Palace",
      "stone flower", // bamboo-burning lattice wall
      "oval lawn",
      "lotus",
      "Nguyễn Huệ",
      "searchlight",
      "Saigon River",
      "star",
      "dove",
      "UH-1",
    ],
    liveness: ["palaceFlag", "boulevardFlags", "beams", "lanterns", "stripes", "drones", "heli"],
  },
};

const CANVAS2D = "src/components/festive/canvas2dScene.ts";

for (const [theme, spec] of Object.entries(SCENES)) {
  const src = read(spec.file);

  test(`${theme}: carries its cultural motifs in the source`, () => {
    for (const motif of spec.motifs) {
      assert.ok(src.includes(motif), `${theme} is missing motif "${motif}"`);
    }
  });

  test(`${theme}: animated layers are driven by the clock`, () => {
    const update = src.slice(src.indexOf("update(dt"), src.indexOf("burst("));
    assert.ok(update.length > 1000, `${theme} update() should be substantial`);
    for (const layer of spec.liveness) {
      assert.ok(src.includes(layer), `${theme} is missing animated layer "${layer}"`);
    }
    const clockReads = (update.match(/Math\.sin\(/g) ?? []).length;
    assert.ok(clockReads >= 8, `${theme} update() should drive ≥8 sinusoidal motions, found ${clockReads}`);
  });

  test(`${theme}: uses the shared MOTION tokens and reduced-motion speed`, () => {
    assert.match(src, /import \{[^}]*\bMOTION\b[^}]*\} from "\.\/three-utils"/, `${theme} must import MOTION`);
    assert.match(src, /MOTION\.reducedSpeed/, `${theme} must honour reduced motion via MOTION.reducedSpeed`);
    assert.match(src, /MOTION\.entrance/, `${theme} entrance must use MOTION.entrance`);
    assert.ok(!/reduced\s*\?\s*0\b/.test(src), `${theme} must slow, never freeze, under reduced motion`);
  });

  test(`${theme}: stays within the four-light budget`, () => {
    const lights = (src.match(/new THREE\.(Ambient|Directional|Point|Spot|Hemisphere)Light\(/g) ?? []).length;
    assert.ok(lights <= 4, `${theme} creates ${lights} lights; budget is 4`);
  });

  test(`${theme}: releases GPU resources on dispose`, () => {
    assert.match(src, /dispose\(\)\s*\{[\s\S]*disposeScene\(scene\)[\s\S]*renderer\.dispose\(\)/);
  });
}

test("three-utils exports the shared motion + motif builders", () => {
  const src = read("src/components/festive/three-utils.ts");
  for (const name of [
    "MOTION",
    "calligraphyTexture",
    "wavingBanner",
    "createFireworkSystem",
    "createVapour",
  ]) {
    assert.match(src, new RegExp(`export (const|function|type) ${name}\\b`), `missing export ${name}`);
  }
  assert.match(src, /uGust/, "waving banner shader must expose a gust uniform");
  assert.match(src, /launch\b[\s\S]*rockets?|rocket/i, "firework system must launch visible rockets");
  for (const style of ["peony", "willow", "ring", "double"]) {
    assert.ok(src.includes(`"${style}"`), `firework style "${style}" missing`);
  }
});

test("Canvas 2D fallback mirrors the upgraded CNY, Halloween and Reunion motifs", () => {
  const src = read(CANVAS2D);
  const cases = {
    drawCny: ["福", "dragon", "lion", "drawLantern", "chūn"],
    drawHalloween: ["Jack", "cauldron", "cat", "spider", "bat", "moon"],
    drawReunion: ["searchlight", "Reunification", "flag", "star", "Saigon River"],
  };
  for (const [fn, motifs] of Object.entries(cases)) {
    const start = src.indexOf(`const ${fn} = () =>`);
    assert.ok(start >= 0, `${fn} missing`);
    const end = src.indexOf("\n  const ", start + 10);
    const body = src.slice(start, end > 0 ? end : undefined);
    for (const m of motifs) {
      assert.ok(body.toLowerCase().includes(m.toLowerCase()), `${fn} fallback missing motif "${m}"`);
    }
    assert.ok(/Math\.sin\(t/.test(body), `${fn} fallback must animate from t`);
  }
});

test("each festive scene keeps a live 60fps-friendly draw budget", () => {
  for (const spec of Object.values(SCENES)) {
    const src = read(spec.file);
    const instanced = (src.match(/new THREE\.InstancedMesh\(/g) ?? []).length;
    const points = (src.match(/new THREE\.Points\(/g) ?? []).length;
    assert.ok(instanced + points <= 12, `${spec.file} creates ${instanced + points} draw-heavy objects`);
  }
});
