/**
 * GPU / WebGL capability probing and world-mode resolution.
 *
 * Why this exists: modern Chromium (137+) stopped falling back to SwiftShader
 * automatically. With hardware acceleration switched off — or a blocklisted
 * driver, a VM, a remote-desktop session, or a crashed GPU process — asking for
 * a `webgl2` context returns `null`, and `new THREE.WebGLRenderer()` throws
 * during React's commit phase. Without a guard that throw takes the whole app
 * down (and leaves any full-screen overlay locked in place), which reads to the
 * visitor as "the website does not load".
 *
 * So we probe before mounting the renderer, in this order:
 *   1. a *strict* webgl2 context (`failIfMajorPerformanceCaveat: true`), which
 *      Chromium refuses when it would have to draw on the CPU;
 *   2. a *lenient* webgl2 context, which succeeds on SwiftShader / llvmpipe;
 *   3. the renderer string (`WEBGL_debug_renderer_info`) as confirmation.
 *
 * The result selects one of three modes:
 *   - `webgl` → full three.js scene (hardware accelerated)
 *   - `lite`  → three.js with a drastically reduced scene (software raster)
 *   - `dom`   → CSS-3D world, no WebGL at all (blocked / WebGL1-only)
 *
 * These functions are pure and side-effect free where possible so they can be
 * unit-tested in Node (see `scripts/test-world-mode.ts`).
 */

export type WorldMode = "webgl" | "lite" | "dom";
export type WorldPref = "auto" | "full" | "static";
export type GpuKind = "hardware" | "software" | "none";

export type GpuProbe = {
  kind: GpuKind;
  /** A webgl2 context could be created at all. */
  webgl2: boolean;
  /** Only relevant for diagnostics: three.js r163+ cannot render on WebGL1. */
  webgl1: boolean;
  /** UNMASKED_RENDERER_WEBGL, when the browser exposes it. */
  renderer: string;
  /** Browser-supplied reason from the `webglcontextcreationerror` event. */
  reason: string;
};

/** Renderer names that mean "the CPU is drawing this". */
export const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|lavapipe|softpipe|software|basic render|microsoft basic|mesa offscreen|paravirtual|virtualbox|vmware/i;

export const EMPTY_PROBE: GpuProbe = {
  kind: "none",
  webgl2: false,
  webgl1: false,
  renderer: "",
  reason: "",
};

/**
 * Decide what the probe means.
 *
 * - Nothing lenient → no WebGL at all.
 * - Lenient but not strict → the browser itself classed this as a major
 *   performance caveat, i.e. software rasterisation.
 * - Both, with a software renderer name → still software (the flag is not
 *   honoured by every browser/OS combination).
 */
export function classifyGpu(input: {
  strict: boolean;
  lenient: boolean;
  renderer?: string;
}): GpuKind {
  if (!input.lenient) return "none";
  if (!input.strict) return "software";
  if (SOFTWARE_RENDERER.test(input.renderer ?? "")) return "software";
  return "hardware";
}

/**
 * Resolve the mode from the visitor's preference and the probe result.
 *
 * | pref     | hardware | software | none |
 * |----------|----------|----------|------|
 * | `auto`   | webgl    | lite     | dom  |
 * | `full`   | webgl    | lite     | dom  |
 * | `static` | dom      | dom      | dom  |
 *
 * `full` promises "run three.js if the browser can draw at all"; it cannot
 * conjure a context that does not exist, and it will not hand a CPU rasteriser
 * the bloom pass. `none` therefore always lands on the CSS world — which is
 * `DomWorld`, still an animated 3D scene, just not a WebGL one.
 */
export function decideWorldMode(pref: WorldPref, kind: GpuKind): WorldMode {
  if (pref === "static") return "dom";
  if (kind === "hardware") return "webgl";
  if (kind === "software") return "lite";
  return "dom";
}

/** Quality tier handed to the scene: software raster gets the light version. */
export function qualityForMode(mode: WorldMode): "high" | "low" {
  return mode === "webgl" ? "high" : "low";
}

export function parsePref(raw: string | null | undefined): WorldPref | null {
  const value = raw?.trim().toLowerCase();
  if (value === "auto" || value === "full" || value === "static") return value;
  return null;
}

/** `?world=full|static|auto` wins, then the stored preference, then `auto`. */
export function resolvePref(search: string, stored: string | null | undefined): WorldPref {
  const params = new URLSearchParams(search);
  const fromQuery = parsePref(params.get("world"));
  if (fromQuery) return fromQuery;
  return parsePref(stored) ?? "auto";
}

export const WORLD_PREF_KEY = "lobot-world";
export const WORLD_PREF_EVENT = "lobot:world-pref";

/* ------------------------------------------------------------------ *
 *  Browser-only side effects (guarded so the module stays importable
 *  from the server and from tests).
 * ------------------------------------------------------------------ */

function createProbeCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  return canvas;
}

function readRenderer(gl: WebGL2RenderingContext | WebGLRenderingContext): string {
  try {
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    if (!debug) return "";
    return String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) ?? "");
  } catch {
    return "";
  }
}

function release(gl: WebGL2RenderingContext | WebGLRenderingContext | null) {
  try {
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* nothing to do */
  }
}

/**
 * One-shot capability probe. Never throws, never keeps a context alive, and
 * uses a throwaway canvas so the real renderer still gets a clean element.
 */
export function probeGpu(): GpuProbe {
  if (typeof window === "undefined" || typeof document === "undefined") return EMPTY_PROBE;

  let reason = "";
  let strict = false;
  let lenient = false;
  let webgl1 = false;
  let renderer = "";

  // 1. Strict request: refused when the browser would have to rasterise on CPU.
  try {
    const canvas = createProbeCanvas();
    const onError = (event: Event) => {
      const status = (event as Event & { statusMessage?: string }).statusMessage;
      if (status) reason = status;
    };
    canvas.addEventListener("webglcontextcreationerror", onError);
    const gl = canvas.getContext("webgl2", {
      failIfMajorPerformanceCaveat: true,
      powerPreference: "high-performance",
      antialias: false,
      depth: true,
      alpha: false,
    }) as WebGL2RenderingContext | null;
    canvas.removeEventListener("webglcontextcreationerror", onError);
    if (gl) {
      strict = true;
      lenient = true;
      renderer = readRenderer(gl);
      release(gl);
    }
  } catch {
    strict = false;
  }

  // 2. Lenient request: succeeds on SwiftShader / llvmpipe / WARP.
  if (!lenient) {
    try {
      const canvas = createProbeCanvas();
      const onError = (event: Event) => {
        const status = (event as Event & { statusMessage?: string }).statusMessage;
        if (status) reason = status;
      };
      canvas.addEventListener("webglcontextcreationerror", onError);
      const gl = canvas.getContext("webgl2", {
        failIfMajorPerformanceCaveat: false,
        antialias: false,
        depth: true,
        alpha: false,
      }) as WebGL2RenderingContext | null;
      canvas.removeEventListener("webglcontextcreationerror", onError);
      if (gl) {
        lenient = true;
        renderer = readRenderer(gl);
        release(gl);
      }
    } catch {
      lenient = false;
    }
  }

  // 3. WebGL1 diagnostics only — three.js r163+ cannot render on it.
  if (!lenient) {
    try {
      const canvas = createProbeCanvas();
      const gl = canvas.getContext("webgl") as WebGLRenderingContext | null;
      if (gl) {
        webgl1 = true;
        renderer = renderer || readRenderer(gl);
        release(gl);
      }
    } catch {
      webgl1 = false;
    }
  }

  return {
    kind: classifyGpu({ strict, lenient, renderer }),
    webgl2: lenient,
    webgl1,
    renderer,
    reason,
  };
}

export function readStoredPref(): WorldPref {
  if (typeof window === "undefined") return "auto";
  try {
    return resolvePref(window.location.search, window.localStorage.getItem(WORLD_PREF_KEY));
  } catch {
    return "auto";
  }
}

export function storePref(pref: WorldPref) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORLD_PREF_KEY, pref);
  } catch {
    /* private mode — preference simply does not persist */
  }
  if (state.ready) applyPref(pref);
  window.dispatchEvent(new CustomEvent<WorldPref>(WORLD_PREF_EVENT, { detail: pref }));
}

export function onPrefChange(handler: (pref: WorldPref) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<WorldPref>).detail;
    handler(parsePref(detail) ?? "auto");
  };
  window.addEventListener(WORLD_PREF_EVENT, listener);
  return () => window.removeEventListener(WORLD_PREF_EVENT, listener);
}

/* ------------------------------------------------------------------ *
 * Live world state
 *
 * One module-level snapshot holds everything the UI needs to know about the
 * renderer. Components read it through `useSyncExternalStore` (see
 * `lib/use-world.ts`), so the renderer can upgrade itself after the probe
 * without any component holding a copy in `useState`.
 * ------------------------------------------------------------------ */

export type WorldState = {
  mode: WorldMode;
  pref: WorldPref;
  probe: GpuProbe;
  /** False until the probe has run in the browser. */
  ready: boolean;
};

export const SERVER_WORLD_STATE: WorldState = {
  mode: "dom",
  pref: "auto",
  probe: EMPTY_PROBE,
  ready: false,
};

let state: WorldState = SERVER_WORLD_STATE;
const subscribers = new Set<() => void>();

function emit() {
  subscribers.forEach((subscriber) => {
    try {
      subscriber();
    } catch {
      /* a broken subscriber must never break the renderer */
    }
  });
}

export function subscribeWorld(subscriber: () => void): () => void {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

export function getWorldState(): WorldState {
  return state;
}

/** Probe once, then keep the snapshot in sync with preference changes. */
export function bootWorld(): WorldState {
  if (typeof window === "undefined" || state.ready) return state;

  const probe = probeGpu();
  const pref = readStoredPref();
  state = { mode: decideWorldMode(pref, probe.kind), pref, probe, ready: true };
  emit();

  if (probe.kind !== "hardware") {
    // Deliberately visible in the console: this is the difference between "the
    // site is broken" and "this machine has no GPU, so we are drawing on the
    // CPU / in CSS".
    console.info(
      `[world] ${probe.kind}${probe.renderer ? ` · ${probe.renderer}` : ""}${
        probe.reason ? ` · ${probe.reason}` : ""
      } → ${state.mode}`,
    );
  }

  onPrefChange((next) => applyPref(next));
  return state;
}

function applyPref(pref: WorldPref): WorldState {
  if (state.ready && state.pref === pref) return state; // `storePref` also emits an event
  const probe = state.ready ? state.probe : EMPTY_PROBE;
  state = { ...state, pref, mode: decideWorldMode(pref, probe.kind), ready: true };
  emit();
  return state;
}

/**
 * Drop to a given mode without touching the stored preference. Used when the
 * browser takes the context away and does not give it back.
 */
export function overrideMode(mode: WorldMode): void {
  if (state.mode === mode) return;
  state = { ...state, mode };
  emit();
}

/** i18n keys for each mode — keeps call sites and locale files in step. */
export const MODE_KEYS: Record<WorldMode, WorldMode> = {
  webgl: "webgl",
  lite: "lite",
  dom: "dom",
};

export function modeLabel(mode: WorldMode, kind: GpuKind): string {
  if (mode === "webgl") return "Full 3D";
  if (mode === "lite") return kind === "software" ? "3D Lite (GPU off)" : "3D Lite";
  return "Static scene";
}
