import assert from "node:assert/strict";
import test from "node:test";

import { renderLoopMode, shouldRenderContinuously } from "../src/lib/render-lifecycle.ts";

const state = (overrides = {}) => ({
  inView: true,
  pageVisible: true,
  reducedMotion: false,
  ...overrides,
});

test("a visible, active world runs continuously", () => {
  assert.equal(shouldRenderContinuously(state()), true);
  assert.equal(renderLoopMode(state()), "always");
});

test("an off-screen canvas renders on demand only", () => {
  assert.equal(shouldRenderContinuously(state({ inView: false })), false);
  assert.equal(renderLoopMode(state({ inView: false })), "demand");
});

test("a hidden tab pauses continuous rendering", () => {
  assert.equal(shouldRenderContinuously(state({ pageVisible: false })), false);
  assert.equal(renderLoopMode(state({ pageVisible: false })), "demand");
});

test("reduced motion keeps a composed frame without an ambient loop", () => {
  assert.equal(shouldRenderContinuously(state({ reducedMotion: true })), false);
  assert.equal(renderLoopMode(state({ reducedMotion: true })), "demand");
});

test("all lifecycle inputs are required for continuous rendering", () => {
  for (const overrides of [
    { inView: false, pageVisible: false, reducedMotion: true },
    { inView: false, pageVisible: true, reducedMotion: false },
    { inView: true, pageVisible: false, reducedMotion: false },
    { inView: true, pageVisible: true, reducedMotion: true },
  ]) {
    assert.equal(shouldRenderContinuously(state(overrides)), false);
    assert.equal(renderLoopMode(state(overrides)), "demand");
  }
});
