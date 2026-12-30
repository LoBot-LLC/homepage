import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const layout = read("src/app/layout.tsx");
const skipLink = read("src/components/SkipLink.tsx");
const smoothScroll = read("src/components/fx/SmoothScroll.tsx");
const domWorld = read("src/components/world/DomWorld.tsx");
const scene = read("src/components/world/Scene.tsx");
const cameraRig = read("src/components/world/CameraRig.tsx");
const telemetry = read("src/components/space/OrbitalTelemetry.tsx");
const css = read("src/app/globals.css");

test("the skip link is first, localized, and targets a focusable content container", () => {
  assert.ok(layout.indexOf("<SkipLink />") < layout.indexOf("<SmoothScroll />"));
  assert.match(layout, /id="main-content" tabIndex=\{-1\}/);
  assert.match(layout, /<main className="relative z-10">/);
  assert.match(skipLink, /href="#main-content"/);
  assert.match(skipLink, /data-skip-link/);
  assert.match(skipLink, /focus\(\{ preventScroll: true \}\)/);
  for (const locale of ["en", "es", "vi"]) {
    assert.match(read(`src/i18n/${locale}.ts`), /nav:\s*\{[\s\S]*?skip:\s*"[^"]+"/, `${locale} skip label`);
  }
});

test("smooth scrolling reacts to live reduced-motion changes and leaves skip links native", () => {
  assert.match(smoothScroll, /useReducedMotion/);
  assert.match(smoothScroll, /\}, \[reduced\]\);/);
  assert.match(smoothScroll, /registerLenis\(null\)/);
  assert.match(smoothScroll, /data-skip-link/);
  assert.doesNotMatch(smoothScroll, /scrollIntoView/);
});

test("the CSS-3D fallback cleans up parallax and exposes its reduced state", () => {
  assert.match(domWorld, /useReducedMotion/);
  assert.match(domWorld, /data-reduced=/);
  assert.match(domWorld, /gsap\.matchMedia/);
  assert.match(domWorld, /if \(world\.reduced\) return/);
  assert.match(domWorld, /reset\(\)/);
});

test("the WebGL scene uses demand rendering and removes post-processing for reduced motion", () => {
  assert.match(scene, /frameloop=\{reduced \? "demand" : "always"\}/);
  assert.match(scene, /!lite && !reduced && <Effects/);
  assert.match(scene, /MotionInvalidator/);
  assert.match(scene, /data-reduced=/);
  assert.match(cameraRig, /world\.reduced \? world\.ts : world\.chapterSum/);
  assert.match(cameraRig, /nextFov = world\.reduced \? baseFov\.current/);
});

test("every ambient world zone freezes its clock when reduced motion is requested", () => {
  for (const zone of ["Origin", "Fracture", "Lattice", "Monolith", "Neural", "Portal"]) {
    assert.match(
      read(`src/components/world/zones/${zone}.tsx`),
      /world\.reduced \? 0 : state\.clock\.elapsedTime/,
      `${zone} still advances ambient time`,
    );
  }
  assert.match(read("src/components/world/Dust.tsx"), /const time = world\.reduced \? 0 : state\.clock\.elapsedTime/);
});

test("the orbital observatory keeps its meaning in semantic HTML and valid SVG geometry", () => {
  assert.match(telemetry, /<ol className="orbital-telemetry__signals">/);
  assert.match(telemetry, /data-testid="orbital-telemetry"/);
  assert.match(telemetry, /aria-hidden="true"/);
  assert.doesNotMatch(telemetry, /<canvas/);
  const svg = telemetry.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";
  assert.ok(svg.length > 0);
  for (const match of svg.matchAll(/(?:cx|cy|rx|ry)="([^"]+)"/g)) {
    assert.match(match[1], /^-?\d+(?:\.\d+)?$/, `invalid SVG coordinate: ${match[1]}`);
  }
});

test("focus and reduced-motion CSS cover both the skip link and orbital animation", () => {
  assert.match(css, /\.skip-link\s*\{/);
  assert.match(css, /\.skip-link:focus-visible/);
  assert.match(css, /\.dom-world\[data-reduced="true"\] \*\s*\{[^}]*animation: none !important/);
  assert.match(css, /\.orbital-telemetry__satellite\s*\{[^}]*animation: orbital-float/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.orbital-telemetry__satellite\s*\{[^}]*animation: none !important/);
});
