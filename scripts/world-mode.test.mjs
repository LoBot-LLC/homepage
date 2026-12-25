/**
 * Pure-logic checks for the world-mode resolver.
 *
 *   npm run test:world
 *
 * Runs on Node's built-in test runner with type stripping, so there is no extra
 * dependency: the file under test is imported straight from `src/lib`.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  SOFTWARE_RENDERER,
  classifyGpu,
  decideWorldMode,
  parsePref,
  qualityForMode,
  resolvePref,
} from "../src/lib/world-mode.ts";

test("hardware: strict webgl2 succeeds", () => {
  const kind = classifyGpu({ strict: true, lenient: true, renderer: "ANGLE (NVIDIA RTX 3060)" });
  assert.equal(kind, "hardware");
});

test("software: only the lenient context works (SwiftShader / llvmpipe)", () => {
  assert.equal(
    classifyGpu({ strict: false, lenient: true, renderer: "ANGLE (Google, SwiftShader Device)" }),
    "software",
  );
  assert.equal(classifyGpu({ strict: false, lenient: true, renderer: "llvmpipe (LLVM 15.0)" }), "software");
  assert.equal(
    classifyGpu({ strict: false, lenient: true, renderer: "ANGLE (Microsoft Basic Render Driver)" }),
    "software",
  );
});

test("software: lenient works but the renderer string is hidden", () => {
  // Fails open: never assume a machine is fast just because it hides its GPU.
  assert.equal(classifyGpu({ strict: false, lenient: true, renderer: "" }), "software");
});

test("none: no WebGL at all, or only WebGL1", () => {
  assert.equal(classifyGpu({ strict: false, lenient: false, renderer: "" }), "none");
  // A WebGL1-only browser cannot run the r3f v9 / three r187 stack.
  assert.equal(
    classifyGpu({ strict: false, lenient: false, webgl1: true, renderer: "WebKit WebGL" }),
    "none",
  );
});

test("software renderer pattern covers the real-world names", () => {
  for (const name of [
    "swiftshader",
    "ANGLE (Google, SwiftShader Device (Subzero))",
    "llvmpipe",
    "lavapipe",
    "softpipe",
    "Microsoft Basic Render Driver",
    "Mesa OffScreen",
    "VMware SVGA 3D",
    "VirtualBox Graphics Adapter",
    "Paravirtual Renderer",
  ]) {
    assert.ok(SOFTWARE_RENDERER.test(name), `${name} should be classified as software`);
  }
  assert.ok(!SOFTWARE_RENDERER.test("ANGLE (Apple, Apple M2, OpenGL 4.1)"));
});

test("mode resolution", () => {
  assert.equal(decideWorldMode("auto", "hardware"), "webgl");
  assert.equal(decideWorldMode("auto", "software"), "lite");
  assert.equal(decideWorldMode("auto", "none"), "dom");
  // `full` promises three.js whenever the browser can draw at all — but a CPU
  // rasteriser gets the light tier, not the bloom pass.
  assert.equal(decideWorldMode("full", "hardware"), "webgl");
  assert.equal(decideWorldMode("full", "software"), "lite");
  // With no context whatsoever there is nothing to run, so the CSS world stays.
  assert.equal(decideWorldMode("full", "none"), "dom");
  // …and one who asks for the static world never pays for a canvas.
  assert.equal(decideWorldMode("static", "hardware"), "dom");
  assert.equal(decideWorldMode("static", "none"), "dom");
});

test("quality tiers", () => {
  assert.equal(qualityForMode("webgl"), "high");
  assert.equal(qualityForMode("lite"), "low");
  assert.equal(qualityForMode("dom"), "low");
});

test("preference parsing never throws on junk", () => {
  assert.equal(parsePref("full"), "full");
  assert.equal(parsePref(" static "), "static");
  assert.equal(parsePref("FULL"), "full");
  assert.equal(parsePref("nonsense"), null);
  assert.equal(parsePref(null), null);
  assert.equal(parsePref(undefined), null);
});

test("url preference wins over the stored one", () => {
  assert.equal(resolvePref("?world=static", "full"), "static");
  assert.equal(resolvePref("?world=full", null), "full");
  assert.equal(resolvePref("?utm=x", "lite"), "auto");
  assert.equal(resolvePref("?utm=x", null), "auto");
  assert.equal(resolvePref("", "static"), "static");
});
