"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const SIM_RES = 128;
const DYE_RES = 256;
const PRESSURE_ITERS = 10;
const MAX_DPR = 2;
const AMBIENT_INTERVAL = 1.2;
const POINTER_THROTTLE_MS = 55;

type RGB = [number, number, number];
type Palette = { base: RGB; deltas: RGB[] };

// Dye is stored as a signed delta from the base color so the display pass can
// simply do `clamp(base + dye)`. This keeps highlights from clipping to white
// in light mode and from blowing out in dark mode.
const LIGHT_BASE: RGB = [0.965, 0.985, 0.985];
const DARK_BASE: RGB = [0.016, 0.024, 0.043];

function makeDeltas(base: RGB, targets: RGB[]): RGB[] {
  return targets.map((t) => [t[0] - base[0], t[1] - base[1], t[2] - base[2]]);
}

const LIGHT_PALETTE: Palette = {
  base: LIGHT_BASE,
  deltas: makeDeltas(LIGHT_BASE, [
    [0.42, 0.82, 0.76],
    [0.5, 0.86, 0.7],
    [0.48, 0.8, 0.9],
    [0.58, 0.78, 0.93],
  ]),
};

const DARK_PALETTE: Palette = {
  base: DARK_BASE,
  deltas: makeDeltas(DARK_BASE, [
    [0.05, 0.45, 0.4],
    [0.05, 0.45, 0.3],
    [0.06, 0.35, 0.52],
    [0.18, 0.25, 0.62],
  ]),
};

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG_SPLAT = /* glsl */ `
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
varying vec2 vUv;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}
`;

const FRAG_ADVECT = /* glsl */ `
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
varying vec2 vUv;
void main() {
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vec2 coord = vUv - uDt * vel;
  vec4 result = texture2D(uSource, coord);
  float decay = 1.0 + uDissipation * uDt;
  gl_FragColor = result / decay;
}
`;

const FRAG_DIVERGENCE = /* glsl */ `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  vec2 L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).xy;
  vec2 R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).xy;
  vec2 B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).xy;
  vec2 T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).xy;
  float div = 0.5 * (R.x - L.x + T.y - B.y);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const FRAG_PRESSURE = /* glsl */ `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float div = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const FRAG_GRADIENT = /* glsl */ `
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;
void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity -= vec2(R - L, T - B) * 0.5;
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const FRAG_DISPLAY = /* glsl */ `
uniform sampler2D uTexture;
uniform vec3 uBase;
varying vec2 vUv;
void main() {
  vec3 dye = texture2D(uTexture, vUv).rgb;
  vec3 col = clamp(uBase + dye, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

type DoubleTarget = { read: THREE.WebGLRenderTarget; write: THREE.WebGLRenderTarget; swap: () => void };
type Splat = { x: number; y: number; dx: number; dy: number; color: RGB; radius: number };

function makeTarget(w: number, h: number): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

function makeDouble(w: number, h: number): DoubleTarget {
  const a = makeTarget(w, h);
  const b = makeTarget(w, h);
  const pair: DoubleTarget = {
    read: a,
    write: b,
    swap() {
      const t = pair.read;
      pair.read = pair.write;
      pair.write = t;
    },
  };
  return pair;
}

function makeMaterial(fragmentShader: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
}

function initFluid(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext): (() => void) | null {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new THREE.PlaneGeometry(2, 2);
  const placeholderMat = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(geometry, placeholderMat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const velocity = makeDouble(SIM_RES, SIM_RES);
  const dye = makeDouble(DYE_RES, DYE_RES);
  const divergence = makeTarget(SIM_RES, SIM_RES);
  const pressure = makeDouble(SIM_RES, SIM_RES);

  const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);

  const splatMat = makeMaterial(FRAG_SPLAT, {
    uTarget: { value: null },
    uAspect: { value: 1 },
    uColor: { value: new THREE.Vector3() },
    uPoint: { value: new THREE.Vector2() },
    uRadius: { value: 0.002 },
  });
  const advectMat = makeMaterial(FRAG_ADVECT, {
    uVelocity: { value: null },
    uSource: { value: null },
    uDt: { value: 0 },
    uDissipation: { value: 0 },
  });
  const divergenceMat = makeMaterial(FRAG_DIVERGENCE, {
    uVelocity: { value: null },
    uTexelSize: { value: simTexel },
  });
  const pressureMat = makeMaterial(FRAG_PRESSURE, {
    uPressure: { value: null },
    uDivergence: { value: divergence.texture },
    uTexelSize: { value: simTexel },
  });
  const gradientMat = makeMaterial(FRAG_GRADIENT, {
    uPressure: { value: null },
    uVelocity: { value: null },
    uTexelSize: { value: simTexel },
  });
  const displayMat = makeMaterial(FRAG_DISPLAY, {
    uTexture: { value: null },
    uBase: { value: new THREE.Vector3(...LIGHT_PALETTE.base) },
  });
  const materials = [splatMat, advectMat, divergenceMat, pressureMat, gradientMat, displayMat];

  function blit(target: THREE.WebGLRenderTarget | null, material: THREE.ShaderMaterial) {
    mesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  }

  // Zero-initialize all simulation targets.
  renderer.setClearColor(0x000000, 1);
  for (const rt of [velocity.read, velocity.write, dye.read, dye.write, divergence, pressure.read, pressure.write]) {
    renderer.setRenderTarget(rt);
    renderer.clear(true, false, false);
  }
  renderer.setRenderTarget(null);

  let palette = LIGHT_PALETTE;
  const root = document.documentElement;

  function applyTheme() {
    palette = root.classList.contains("dark") ? DARK_PALETTE : LIGHT_PALETTE;
    (displayMat.uniforms.uBase.value as THREE.Vector3).set(...palette.base);
    renderer.setClearColor(new THREE.Color(palette.base[0], palette.base[1], palette.base[2]), 1);
  }
  applyTheme();

  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });

  const queue: Splat[] = [];

  function pushSplat(x: number, y: number, dx: number, dy: number, strength: number, radius: number) {
    const delta = palette.deltas[Math.floor(Math.random() * palette.deltas.length)];
    const k = strength * (0.6 + Math.random() * 0.5);
    queue.push({
      x,
      y,
      dx,
      dy,
      color: [delta[0] * k, delta[1] * k, delta[2] * k],
      radius,
    });
    if (queue.length > 24) queue.shift();
  }

  function ambientSplat() {
    const x = 0.12 + Math.random() * 0.76;
    const y = 0.15 + Math.random() * 0.7;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.1 + Math.random() * 0.18;
    pushSplat(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 0.6, 0.004 + Math.random() * 0.005);
  }

  function applyQueuedSplats(aspect: number) {
    if (queue.length === 0) return;
    splatMat.uniforms.uAspect.value = aspect;
    for (const s of queue) {
      // velocity
      (splatMat.uniforms.uTarget.value as THREE.Texture | null) = velocity.read.texture;
      (splatMat.uniforms.uPoint.value as THREE.Vector2).set(s.x, s.y);
      (splatMat.uniforms.uColor.value as THREE.Vector3).set(s.dx, s.dy, 0);
      splatMat.uniforms.uRadius.value = s.radius;
      blit(velocity.write, splatMat);
      velocity.swap();
      // dye
      splatMat.uniforms.uTarget.value = dye.read.texture;
      (splatMat.uniforms.uColor.value as THREE.Vector3).set(s.color[0], s.color[1], s.color[2]);
      blit(dye.write, splatMat);
      dye.swap();
    }
    queue.length = 0;
  }

  let cssW = 1;
  let cssH = 1;
  let aspect = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width || window.innerWidth));
    cssH = Math.max(1, Math.round(rect.height || window.innerHeight));
    aspect = cssW / cssH;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(cssW, cssH, false);
  }
  resize();

  function simulate(dt: number) {
    // Advect velocity
    advectMat.uniforms.uVelocity.value = velocity.read.texture;
    advectMat.uniforms.uSource.value = velocity.read.texture;
    advectMat.uniforms.uDt.value = dt;
    advectMat.uniforms.uDissipation.value = 0.28;
    blit(velocity.write, advectMat);
    velocity.swap();

    // Advect dye
    advectMat.uniforms.uVelocity.value = velocity.read.texture;
    advectMat.uniforms.uSource.value = dye.read.texture;
    advectMat.uniforms.uDt.value = dt;
    advectMat.uniforms.uDissipation.value = 0.55;
    blit(dye.write, advectMat);
    dye.swap();

    applyQueuedSplats(aspect);

    // Divergence
    divergenceMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(divergence, divergenceMat);

    // Pressure solve
    renderer.setRenderTarget(pressure.read);
    renderer.setClearColor(0x000000, 1);
    renderer.clear(true, false, false);
    for (let i = 0; i < PRESSURE_ITERS; i++) {
      pressureMat.uniforms.uPressure.value = pressure.read.texture;
      blit(pressure.write, pressureMat);
      pressure.swap();
    }

    // Gradient subtract
    gradientMat.uniforms.uPressure.value = pressure.read.texture;
    gradientMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(velocity.write, gradientMat);
    velocity.swap();
  }

  // Pointer interaction
  let lastSplatAt = 0;
  let prevX = 0;
  let prevY = 0;
  let hasPrev = false;

  function pointerUV(e: PointerEvent) {
    return {
      x: e.clientX / Math.max(1, window.innerWidth),
      y: 1 - e.clientY / Math.max(1, window.innerHeight),
    };
  }

  function onPointerMove(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    const { x, y } = pointerUV(e);
    const now = performance.now();
    if (!hasPrev) {
      prevX = x;
      prevY = y;
      hasPrev = true;
      return;
    }
    const rawDx = x - prevX;
    const rawDy = y - prevY;
    prevX = x;
    prevY = y;
    if (now - lastSplatAt < POINTER_THROTTLE_MS) return;
    const moved = Math.hypot(rawDx, rawDy);
    if (moved < 0.002) return;
    lastSplatAt = now;
    let dx = rawDx * 4.5;
    let dy = rawDy * 4.5;
    const mag = Math.hypot(dx, dy);
    if (mag > 0.45) {
      dx = (dx / mag) * 0.45;
      dy = (dy / mag) * 0.45;
    }
    pushSplat(x, y, dx, dy, 0.5, 0.0022);
  }

  function onPointerDown(e: PointerEvent) {
    const { x, y } = pointerUV(e);
    prevX = x;
    prevY = y;
    hasPrev = true;
    const angle = Math.random() * Math.PI * 2;
    pushSplat(x, y, Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0.85, 0.004);
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });

  // Seed the field so the first painted frame already has soft color.
  for (let i = 0; i < 5; i++) ambientSplat();

  let raf = 0;
  let lastTime = 0;
  let ambientTimer = 0;
  let isVisible = document.visibilityState === "visible";
  let onScreen = true;

  function frame(now: number) {
    raf = 0;
    if (!isVisible || !onScreen) return;
    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    ambientTimer += dt;
    if (ambientTimer >= AMBIENT_INTERVAL) {
      ambientTimer = 0;
      ambientSplat();
    }
    simulate(dt);
    displayMat.uniforms.uTexture.value = dye.read.texture;
    blit(null, displayMat);
    raf = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (raf || !isVisible || !onScreen) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onVisibility() {
    isVisible = document.visibilityState === "visible";
    if (isVisible) startLoop();
    else stopLoop();
  }
  document.addEventListener("visibilitychange", onVisibility);

  const io = new IntersectionObserver(
    (entries) => {
      onScreen = entries[0]?.isIntersecting ?? true;
      if (onScreen) startLoop();
      else stopLoop();
    },
    { threshold: 0 },
  );
  io.observe(canvas);

  const ro = new ResizeObserver(() => {
    resize();
    // Re-render immediately while paused so resize doesn't leave a stale frame.
    if (!raf && isVisible && onScreen) startLoop();
  });
  ro.observe(canvas);

  // Render one priming frame, then run the loop.
  simulate(0.016);
  displayMat.uniforms.uTexture.value = dye.read.texture;
  blit(null, displayMat);
  startLoop();

  return () => {
    stopLoop();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("visibilitychange", onVisibility);
    io.disconnect();
    ro.disconnect();
    themeObserver.disconnect();
    queue.length = 0;

    for (const rt of [velocity.read, velocity.write, dye.read, dye.write, divergence, pressure.read, pressure.write]) {
      rt.dispose();
    }
    for (const m of materials) m.dispose();
    placeholderMat.dispose();
    geometry.dispose();
    scene.remove(mesh);
    renderer.dispose();
  };
}

export function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || typeof window === "undefined") return;
    const canvas: HTMLCanvasElement = canvasEl;

    let dispose: (() => void) | null = null;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function start() {
      dispose?.();
      dispose = null;
      canvas.style.display = "";

      // Reduced motion: keep the static CSS gradient fallback, no WebGL loop.
      if (motionQuery.matches) {
        canvas.style.display = "none";
        return;
      }

      let gl: WebGL2RenderingContext | null = null;
      try {
        gl = canvas.getContext("webgl2", {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: "high-performance",
        });
      } catch {
        gl = null;
      }

      if (!gl) {
        canvas.style.display = "none";
        return;
      }

      const halfFloat =
        gl.getExtension("EXT_color_buffer_half_float") || gl.getExtension("EXT_color_buffer_float");
      if (!halfFloat) {
        canvas.style.display = "none";
        return;
      }

      try {
        dispose = initFluid(canvas, gl);
      } catch {
        dispose = null;
      }
      if (!dispose) canvas.style.display = "none";
    }

    start();

    const onMotionChange = () => start();
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      dispose?.();
      dispose = null;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="fluid-background"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="fluid-fallback absolute inset-0" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

export default FluidBackground;
