/**
 * Contracts for the deep-space experience and its required type system.
 * These are source-level guards because a canvas can look impressive while
 * silently losing its fallback, chapter anchors, or semantic mind map.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const fonts = read("src/app/fonts.css");
const css = read("src/app/globals.css");
const pkg = JSON.parse(read("package.json"));
const home = read("src/components/pages/HomeContent.tsx");
const scene = read("src/components/world/Scene.tsx");
const worldCanvas = read("src/components/world/WorldCanvas.tsx");
const domWorld = read("src/components/world/DomWorld.tsx");
const coreMap = read("src/components/product/CoreProblemMap.tsx");
const coreScene = read("src/components/product/CoreProblemScene.tsx");
const origin = read("src/components/world/zones/Origin.tsx");

test("the required variable fonts are self-hosted and obsolete pairs are removed", () => {
  for (const dependency of [
    "@fontsource-variable/bricolage-grotesque",
    "@fontsource-variable/geist",
    "@fontsource-variable/geist-mono",
    "@fontsource/instrument-serif",
  ]) {
    assert.ok(pkg.dependencies[dependency], `${dependency} must be installed`);
  }
  for (const importPath of [
    "@fontsource-variable/bricolage-grotesque/opsz.css",
    "@fontsource-variable/geist",
    "@fontsource-variable/geist-mono",
    "@fontsource/instrument-serif/400.css",
    "@fontsource/instrument-serif/400-italic.css",
  ]) {
    assert.ok(fonts.includes(`@import "${importPath}"`), `missing ${importPath}`);
  }
  assert.doesNotMatch(fonts, /space-grotesk|ibm-plex-mono/);
  assert.equal(pkg.dependencies["@fontsource-variable/space-grotesk"], undefined);
  assert.equal(pkg.dependencies["@fontsource/ibm-plex-mono"], undefined);
});

test("display, body, mono, and accent tokens use the required families", () => {
  assert.match(css, /--font-display:\s*"Bricolage Grotesque Variable"/);
  assert.match(css, /--font-sans:\s*"Geist Variable"/);
  assert.match(css, /--font-mono:\s*"Geist Mono Variable"/);
  assert.match(css, /--font-serif:\s*"Instrument Serif"/);
  for (const selector of [".font-display", ".display-xl", ".display-lg", ".display-md"]) {
    const start = css.indexOf(`${selector} {`);
    assert.ok(start >= 0, `missing ${selector}`);
    const block = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
    assert.match(block, /font-family:\s*var\(--font-display\)/);
    assert.match(block, /font-optical-sizing:\s*auto/);
  }
  assert.match(css, /\.serif-accent\s*\{[^}]*font-style:\s*italic/);
});

test("the persistent space world keeps its company-specific chapters and GSAP choreography", () => {
  assert.match(scene, /const ZONES = \[Origin, Fracture, Lattice, Monolith, Neural, Portal\]/);
  assert.match(worldCanvas, /data-world=/);
  assert.match(worldCanvas, /bootWorld/);
  for (const id of ["origin", "problem", "solution", "ecosystem", "ai-core", "contact"]) {
    assert.match(home, new RegExp(`id="${id}"`));
  }
  const motion = read("src/components/fx/motion.tsx");
  assert.match(motion, /ScrollTrigger/);
  assert.match(motion, /chapterProgress/);
});

test("the origin keeps its core geometry without the stray celestial companion", () => {
  assert.doesNotMatch(origin, /celestial companion|planetRing|ref=\{planet\}/);
  assert.match(origin, /<icosahedronGeometry/);
  assert.match(origin, /<torusGeometry/);
  assert.match(origin, /<group ref=\{satellites\}>/);
});

test("the CSS world and the interactive 3D mind map remain available", () => {
  assert.match(domWorld, /dom-world__stars/);
  assert.match(domWorld, /data-active=/);
  assert.match(coreMap, /data-coremap/);
  assert.match(coreMap, /CoreProblemScene/);
  assert.match(coreScene, /export default function CoreProblemScene/);
  assert.match(coreScene, /frameloop=\{running \? "always" : "never"\}/);
});
