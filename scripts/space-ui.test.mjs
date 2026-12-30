import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { resolveSpaceRenderer } from "../src/lib/space-renderer.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("hardware WebGL selects the enhanced renderer", () => {
  assert.equal(resolveSpaceRenderer("ANGLE (NVIDIA RTX 3060)"), "webgl");
  assert.equal(resolveSpaceRenderer("Apple M2", true, false), "webgl");
});

test("missing contexts and reduced motion always select the complete CSS scene", () => {
  assert.equal(resolveSpaceRenderer("", false), "css");
  assert.equal(resolveSpaceRenderer("NVIDIA", true, true), "css");
});

test("software rasterizers never get a stalled WebGL experience", () => {
  for (const name of ["ANGLE (Google, SwiftShader Device)", "llvmpipe (LLVM 15)", "Microsoft Basic Render Driver", "lavapipe", "softpipe"]) {
    assert.equal(resolveSpaceRenderer(name), "css", name);
  }
});

test("the CSS space scene is a real first-paint composition", () => {
  const cssScene = read("src/components/space/CSSSpaceScene.tsx");
  assert.match(cssScene, /data-space-fallback="true"/);
  assert.match(cssScene, /css-space__planet/);
  assert.match(cssScene, /css-space__ring/);
  assert.match(cssScene, /css-space__stars/);
  assert.doesNotMatch(cssScene, /<canvas/);
});

test("the Three.js owner has capability, context-loss, resize, and cleanup paths", () => {
  const scene = read("src/components/space/SpaceScene.tsx");
  assert.match(scene, /from "three"/);
  assert.match(scene, /resolveSpaceRenderer/);
  assert.match(scene, /webglcontextlost/);
  assert.match(scene, /ResizeObserver/);
  assert.match(scene, /geometries\.forEach/);
  assert.match(scene, /materials\.forEach/);
  assert.match(scene, /renderer\?\.dispose/);
  assert.match(scene, /forceContextLoss/);
  assert.match(scene, /aria-hidden="true"/);
});

test("GSAP owns responsive motion and reverts on route cleanup", () => {
  const motion = read("src/components/space/SpaceMotion.tsx");
  assert.match(motion, /gsap\.matchMedia/);
  assert.match(motion, /prefers-reduced-motion: no-preference/);
  assert.match(motion, /stagger|fromTo/);
  assert.match(motion, /scrollTrigger/);
  assert.match(motion, /media\.revert\(\)/);
});

test("reduced motion removes canvas animation without hiding content", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.space-stage__canvas \{[^}]*display: none !important/);
  assert.match(css, /\[data-space-reveal\] \{[^}]*opacity: 1 !important/);
});

test("telemetry keeps its meaning in semantic HTML and valid SVG geometry", () => {
  const telemetry = read("src/components/space/OrbitalTelemetry.tsx");
  assert.match(telemetry, /data-testid="orbital-telemetry"/);
  assert.match(telemetry, /<ol className="orbital-telemetry__signals">/);
  assert.match(telemetry, /aria-hidden="true"/);
  assert.doesNotMatch(telemetry, /<canvas/);
  const svg = telemetry.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";
  assert.ok(svg.length > 0);
  for (const match of svg.matchAll(/(?:cx|cy|rx|ry)="([^"]+)"/g)) assert.match(match[1], /^-?\d+(?:\.\d+)?$/, match[1]);
});

test("the shared layout mounts the new scene and semantic shell", () => {
  const layout = read("src/app/layout.tsx");
  assert.ok(layout.indexOf("<SkipLink />") < layout.indexOf("<SmoothScroll />"));
  assert.match(layout, /<SpaceScene \/>/);
  assert.match(layout, /<SpaceMotion \/>/);
  assert.match(layout, /id="main-content" tabIndex=\{-1\}/);
  assert.match(layout, /<main>\{children\}<\/main>/);
});

test("obsolete orbital implementation files are not part of the rewrite", () => {
  for (const path of ["src/components/world/WorldCanvas.tsx", "src/components/fx/motion.tsx", "src/components/product/CoreProblemMap.tsx", "src/lib/world-mode.ts"]) {
    assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), false, path);
  }
});
