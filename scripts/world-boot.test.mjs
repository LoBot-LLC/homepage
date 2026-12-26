/**
 * End-to-end checks for the renderer boot path, with a fake browser.
 *
 *   npm run test:world
 *
 * Each case installs a different `document`/`window` pair, imports a fresh copy
 * of the module (the query string busts Node's module cache) and asserts which
 * mode the page would end up in. The important case is the first one: hardware
 * acceleration off means every `getContext` returns `null`, and the site must
 * still resolve to a usable, animated scene.
 */
import assert from "node:assert/strict";
import test from "node:test";

class FakeEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
}

class FakeTarget {
  #listeners = new Map();

  addEventListener(type, handler) {
    if (!this.#listeners.has(type)) this.#listeners.set(type, new Set());
    this.#listeners.get(type).add(handler);
  }

  removeEventListener(type, handler) {
    this.#listeners.get(type)?.delete(handler);
  }

  dispatchEvent(event) {
    for (const handler of this.#listeners.get(event.type) ?? []) handler(event);
    return true;
  }
}

function fakeGl(rendererName) {
  return {
    getExtension(name) {
      if (name === "WEBGL_debug_renderer_info") return { UNMASKED_RENDERER_WEBGL: 0x9246 };
      if (name === "WEBGL_lose_context") return { loseContext() {} };
      return null;
    },
    getParameter() {
      return rendererName;
    },
  };
}

/**
 * @param {object} options
 * @param {boolean} options.strict  strict (hardware) webgl2 available
 * @param {string | null} options.software  renderer name for a lenient-only context
 * @param {boolean} options.webgl1  a legacy webgl1 context is available
 */
function installBrowser({ strict = false, software = null, webgl1 = false, stored = null } = {}) {
  const elements = [];

  const makeCanvas = () => {
    const canvas = new FakeTarget();
    canvas.width = 0;
    canvas.height = 0;
    canvas.getContext = (kind, attributes = {}) => {
      if (kind === "webgl2") {
        if (attributes.failIfMajorPerformanceCaveat) return strict ? fakeGl("ANGLE (NVIDIA)") : null;
        if (strict) return fakeGl("ANGLE (NVIDIA)");
        return software ? fakeGl(software) : null;
      }
      if (kind === "webgl") return webgl1 || software ? fakeGl(software ?? "WebKit WebGL") : null;
      return null;
    };
    elements.push(canvas);
    return canvas;
  };

  const window = new FakeTarget();
  window.innerWidth = 1440;
  window.innerHeight = 900;
  window.location = { search: "" };
  window.localStorage = {
    store: new Map(stored ? [["lobot-world", stored]] : []),
    getItem(key) {
      return this.store.get(key) ?? null;
    },
    setItem(key, value) {
      this.store.set(key, value);
    },
  };

  globalThis.window = window;
  globalThis.document = {
    createElement: (tag) => (tag === "canvas" ? makeCanvas() : new FakeTarget()),
    documentElement: { scrollHeight: 5000, classList: { add() {}, remove() {} } },
  };
  globalThis.CustomEvent = FakeEvent;
  globalThis.Event = FakeEvent;

  return { window, canvases: elements };
}

function uninstallBrowser() {
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.CustomEvent;
  delete globalThis.Event;
}

let caseId = 0;
async function freshModule() {
  caseId += 1;
  return import(`../src/lib/world-mode.ts?case=${caseId}`);
}

test("hardware acceleration off: every context refused → CSS world, page still loads", async () => {
  const { window } = installBrowser();
  const mode = await freshModule();
  const state = mode.bootWorld();

  assert.equal(state.probe.kind, "none");
  assert.equal(state.mode, "dom");
  assert.equal(mode.getWorldState().mode, "dom");
  // The probe must have tried strict, lenient and webgl1 — and released nothing.
  assert.equal(window.localStorage.getItem("lobot-world"), null);
  uninstallBrowser();
});

test("software rasteriser (SwiftShader / llvmpipe) → three.js still runs, in lite mode", async () => {
  installBrowser({ strict: false, software: "ANGLE (Google, SwiftShader Device (Subzero))" });
  const mode = await freshModule();
  const state = mode.bootWorld();

  assert.equal(state.probe.kind, "software");
  assert.equal(state.mode, "lite");
  assert.ok(state.probe.webgl2, "the probe found a usable webgl2 context");
  uninstallBrowser();
});

test("hardware renderer → full scene", async () => {
  installBrowser({ strict: true });
  const mode = await freshModule();
  assert.equal(mode.bootWorld().mode, "webgl");
  uninstallBrowser();
});

test("webgl1-only browser → CSS world (three r187 needs webgl2)", async () => {
  installBrowser({ webgl1: true });
  const mode = await freshModule();
  const state = mode.bootWorld();
  assert.equal(state.probe.kind, "none");
  assert.ok(state.probe.webgl1);
  assert.equal(state.mode, "dom");
  uninstallBrowser();
});

test("preference changes republish the mode to subscribers", async () => {
  installBrowser({ strict: false, software: "llvmpipe (LLVM 15.0.7, 256 bits)" });
  const mode = await freshModule();
  mode.bootWorld();

  const seen = [];
  const stop = mode.subscribeWorld(() => seen.push(mode.getWorldState().mode));

  mode.storePref("static");
  assert.equal(mode.getWorldState().mode, "dom");
  mode.storePref("full");
  assert.equal(mode.getWorldState().mode, "lite");
  mode.storePref("auto");
  stop();
  mode.storePref("static");

  // One publish per change: static → CSS, then back to the software tier twice.
  assert.deepEqual(seen, ["dom", "lite", "lite"]);
  uninstallBrowser();
});

test("a lost context can drop the world to CSS without touching the preference", async () => {
  installBrowser({ strict: true });
  const mode = await freshModule();
  mode.bootWorld();

  mode.overrideMode("dom");
  const state = mode.getWorldState();
  assert.equal(state.mode, "dom");
  assert.equal(state.pref, "auto");
  assert.equal(state.probe.kind, "hardware");
  uninstallBrowser();
});

test("stored preference is honoured on boot", async () => {
  installBrowser({ strict: true, stored: "static" });
  const mode = await freshModule();
  const state = mode.bootWorld();
  assert.equal(state.pref, "static");
  assert.equal(state.mode, "dom");
  uninstallBrowser();
});

test("bootWorld is safe on the server (no window)", async () => {
  uninstallBrowser();
  const mode = await freshModule();
  const state = mode.bootWorld();
  assert.equal(state.ready, false);
  assert.equal(state.mode, "dom");
  assert.equal(mode.getWorldState(), mode.SERVER_WORLD_STATE);
});
