"use client";

import * as THREE from "three";

/**
 * GPU "stable fluids" solver (Stam-style) used for the LoBot 3D fluid backdrop.
 *
 * The simulation runs entirely on the GPU:
 *   1. splat      – injects velocity + dye where the pointer (or an ambient emitter) moves
 *   2. curl       – measures the spin of the velocity field
 *   3. vorticity  – pushes the spin back in so small swirls survive
 *   4. divergence – measures how much fluid each cell gains or loses
 *   5. pressure   – 20+ Jacobi iterations solve the Poisson equation
 *   6. gradient   – subtracts the pressure gradient (velocity becomes divergence free)
 *   7. advection  – semi-Lagrangian transport of velocity and dye
 *
 * Every field lives in a half-float render target and is ping-ponged between a
 * read/write pair, because a shader can never read and write the same texture in
 * one draw call.
 */

/* ------------------------------------------------------------------ *
 * Shaders
 * ------------------------------------------------------------------ */

const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const ADVECTION_SHADER = /* glsl */ `
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
varying vec2 vUv;

void main() {
  // Trace backwards along the velocity field and copy what was there.
  vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexelSize;
  vec4 result = texture2D(uSource, coord);
  float decay = 1.0 + uDissipation * uDt;
  gl_FragColor = result / decay;
}
`;

const DIVERGENCE_SHADER = /* glsl */ `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;

  // Reflect the velocity at the borders so the field stays inside the frame.
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vUv.x + uTexelSize.x > 1.0) C.x = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) C.y = -C.y;
  if (vUv.x - uTexelSize.x < 0.0) C.x = -C.x;
  if (vUv.y - uTexelSize.y < 0.0) C.y = -C.y;

  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CURL_SHADER = /* glsl */ `
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_SHADER = /* glsl */ `
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
varying vec2 vUv;

void main() {
  float L = texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float B = texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float T = texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float C = texture2D(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;

  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity += force * uDt;
  velocity = clamp(velocity, -1500.0, 1500.0);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const PRESSURE_SHADER = /* glsl */ `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
varying vec2 vUv;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float divergence = texture2D(uDivergence, vUv).x;

  // One Jacobi iteration of the Poisson equation.
  float pressure = (L + R + B + T - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SHADER = /* glsl */ `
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
  velocity.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const SPLAT_SHADER = /* glsl */ `
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec4 uColor;
uniform vec2 uPoint;
uniform float uRadius;
varying vec2 vUv;

void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float falloff = exp(-dot(p, p) / uRadius);
  vec4 splat = falloff * uColor;
  vec4 base = texture2D(uTarget, vUv);
  gl_FragColor = vec4(base.rgb + splat.rgb, base.a + splat.a);
}
`;

const CLEAR_SHADER = /* glsl */ `
uniform sampler2D uTexture;
uniform float uValue;
varying vec2 vUv;

void main() {
  gl_FragColor = texture2D(uTexture, vUv) * uValue;
}
`;

const DISPLAY_SHADER = /* glsl */ `
uniform sampler2D uTexture;
uniform float uOpacity;
varying vec2 vUv;

void main() {
  vec4 c = texture2D(uTexture, vUv);
  float density = clamp(c.a, 0.0, 1.0);
  // rgb holds the accumulated colour weighted by density -> normalise it back.
  vec3 color = density > 0.002 ? clamp(c.rgb / density, 0.0, 1.0) : vec3(0.0);
  gl_FragColor = vec4(color, density * uOpacity);
}
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
uniform sampler2D uVelocity;
uniform float uTime;
uniform float uPixelRatio;
attribute vec3 aSeed;
attribute float aScale;
varying float vAlpha;

void main() {
  vec3 p = position;

  // Sample the 2D fluid field and project it into the 3D volume.
  vec2 uv = clamp(vec2(p.x * 0.42 + 0.5, p.y * 0.5 + 0.5), 0.0, 1.0);
  vec2 vel = texture2D(uVelocity, uv).xy;
  p.xy += vel * 0.55;

  // Slow organic swirl so the cloud never looks like a static point field.
  float t = uTime * 0.16;
  p.x += sin(p.y * 1.6 + t + aSeed.x * 6.2831) * 0.11;
  p.y += cos(p.z * 1.6 - t + aSeed.y * 6.2831) * 0.11;
  p.z += sin(p.x * 1.4 + t + aSeed.z * 6.2831) * 0.11;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float depth = clamp((-mv.z - 1.2) / 2.6, 0.0, 1.0);
  vAlpha = (0.16 + 0.46 * aSeed.z) * (0.2 + 0.8 * depth);
  gl_PointSize = aScale * uPixelRatio * (26.0 / max(-mv.z, 0.001));
}
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;
uniform vec3 uColor;
varying float vAlpha;

void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float r = length(d);
  if (r > 0.5) discard;
  float falloff = smoothstep(0.5, 0.0, r);
  gl_FragColor = vec4(uColor, falloff * vAlpha);
}
`;

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

type DoubleTarget = {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap: () => void;
};

function createTarget(width: number, height: number, type: THREE.TextureDataType): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, {
    type,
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

function createDoubleTarget(width: number, height: number, type: THREE.TextureDataType): DoubleTarget {
  const read = createTarget(width, height, type);
  const write = createTarget(width, height, type);
  return {
    read,
    write,
    swap() {
      const tmp = this.read;
      this.read = this.write;
      this.write = tmp;
    },
  };
}

/** Reads a hex colour as plain sRGB components (no colour-space conversion). */
function hexToRgb(hex: number): [number, number, number] {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

export const FLUID_PALETTE = [
  0x0d9488, // brand-600
  0x14b8a6, // brand-500
  0x2dd4bf, // brand-400
  0x38bdf8, // sky-400
  0x10b981, // emerald-500
  0x818cf8, // indigo-400
] as const;

export type FluidEngineOptions = {
  simResolution?: number;
  dyeResolution?: number;
  particleCount?: number;
  pressureIterations?: number;
  velocityDissipation?: number;
  densityDissipation?: number;
  curlStrength?: number;
};

/* ------------------------------------------------------------------ *
 * Engine
 * ------------------------------------------------------------------ */

export class FluidEngine {
  readonly renderer: THREE.WebGLRenderer;

  private readonly canvas: HTMLCanvasElement;
  private readonly container: HTMLElement;
  private readonly simResolution: number;
  private readonly dyeResolution: number;
  private readonly pressureIterations: number;
  private readonly velocityDissipation: number;
  private readonly densityDissipation: number;
  private readonly curlStrength: number;

  private velocity!: DoubleTarget;
  private dye!: DoubleTarget;
  private pressure!: DoubleTarget;
  private divergence!: THREE.WebGLRenderTarget;
  private curl!: THREE.WebGLRenderTarget;

  private readonly quadScene = new THREE.Scene();
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;

  private readonly particleScene: THREE.Scene;
  private readonly particleCamera: THREE.PerspectiveCamera;
  private particles: THREE.Points | null = null;

  private readonly materials: Record<string, THREE.ShaderMaterial>;

  private frameHandle = 0;
  private lastTime = 0;
  private disposed = false;
  private running = true;

  private readonly pointer = {
    x: 0.5,
    y: 0.5,
    px: 0.5,
    py: 0.5,
    hasPointer: false,
  };

  private ambientTimer = 0;
  private resizeObserver: ResizeObserver | null = null;

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      this.running = false;
      cancelAnimationFrame(this.frameHandle);
    } else if (!this.disposed) {
      this.running = true;
      this.lastTime = performance.now();
      this.frameHandle = requestAnimationFrame(this.frame);
    }
  };

  private readonly onWindowResize = () => this.resize();

  constructor(canvas: HTMLCanvasElement, options: FluidEngineOptions = {}) {
    this.canvas = canvas;
    this.container = canvas.parentElement ?? canvas;

    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
    const lowPower = cores <= 4;

    this.simResolution = options.simResolution ?? (lowPower ? 96 : 128);
    this.dyeResolution = options.dyeResolution ?? (lowPower ? 256 : 512);
    this.pressureIterations = options.pressureIterations ?? (lowPower ? 14 : 20);
    this.velocityDissipation = options.velocityDissipation ?? 0.28;
    this.densityDissipation = options.densityDissipation ?? 0.92;
    this.curlStrength = options.curlStrength ?? 24;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: true,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));

    const supportsHalfFloat =
      this.renderer.extensions.has("EXT_color_buffer_half_float") ||
      this.renderer.extensions.has("EXT_color_buffer_float");
    if (!supportsHalfFloat) {
      this.renderer.dispose();
      throw new Error("WebGL half-float render targets are not supported on this device.");
    }

    const type = THREE.HalfFloatType;
    this.velocity = createDoubleTarget(this.simResolution, this.simResolution, type);
    this.pressure = createDoubleTarget(this.simResolution, this.simResolution, type);
    this.dye = createDoubleTarget(this.dyeResolution, this.dyeResolution, type);
    this.divergence = createTarget(this.simResolution, this.simResolution, type);
    this.curl = createTarget(this.simResolution, this.simResolution, type);

    this.materials = this.createMaterials();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.materials.display);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);

    this.particleScene = new THREE.Scene();
    this.particleCamera = new THREE.PerspectiveCamera(55, 1, 0.1, 20);
    this.particleCamera.position.set(0, 0, 3.1);
    this.createParticles(options.particleCount ?? (lowPower ? 1400 : 2600));

    this.resize();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener("resize", this.onWindowResize, { passive: true });
    }

    // The backdrop is pointer-events-none, so the pointer is tracked globally.
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });

    document.addEventListener("visibilitychange", this.onVisibilityChange);

    this.lastTime = performance.now();
    this.frameHandle = requestAnimationFrame(this.frame);
  }

  /* ------------------------------ setup ------------------------------ */

  private createMaterials(): Record<string, THREE.ShaderMaterial> {
    const base = { vertexShader: VERTEX_SHADER, depthTest: false, depthWrite: false };
    const texel = () => new THREE.Vector2(1 / this.simResolution, 1 / this.simResolution);

    return {
      display: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: DISPLAY_SHADER,
        uniforms: {
          uTexture: { value: null },
          uOpacity: { value: 0.62 },
        },
        transparent: true,
      }),
      advection: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: ADVECTION_SHADER,
        uniforms: {
          uVelocity: { value: null },
          uSource: { value: null },
          uTexelSize: { value: texel() },
          uDt: { value: 0.016 },
          uDissipation: { value: 0 },
        },
      }),
      divergence: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: DIVERGENCE_SHADER,
        uniforms: {
          uVelocity: { value: null },
          uTexelSize: { value: texel() },
        },
      }),
      curl: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: CURL_SHADER,
        uniforms: {
          uVelocity: { value: null },
          uTexelSize: { value: texel() },
        },
      }),
      vorticity: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: VORTICITY_SHADER,
        uniforms: {
          uVelocity: { value: null },
          uCurl: { value: null },
          uTexelSize: { value: texel() },
          uCurlStrength: { value: this.curlStrength },
          uDt: { value: 0.016 },
        },
      }),
      pressure: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: PRESSURE_SHADER,
        uniforms: {
          uPressure: { value: null },
          uDivergence: { value: null },
          uTexelSize: { value: texel() },
        },
      }),
      gradient: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: GRADIENT_SHADER,
        uniforms: {
          uPressure: { value: null },
          uVelocity: { value: null },
          uTexelSize: { value: texel() },
        },
      }),
      splat: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: SPLAT_SHADER,
        uniforms: {
          uTarget: { value: null },
          uAspect: { value: 1 },
          uColor: { value: new THREE.Vector4(0, 0, 0, 0) },
          uPoint: { value: new THREE.Vector2(0.5, 0.5) },
          uRadius: { value: 0.0022 },
        },
      }),
      clear: new THREE.ShaderMaterial({
        ...base,
        fragmentShader: CLEAR_SHADER,
        uniforms: {
          uTexture: { value: null },
          uValue: { value: 0.8 },
        },
      }),
      particles: new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        uniforms: {
          uVelocity: { value: null },
          uTime: { value: 0 },
          uPixelRatio: { value: this.renderer.getPixelRatio() },
          uColor: { value: new THREE.Vector3(...hexToRgb(0x2dd4bf)) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    };
  }

  private createParticles(count: number) {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 3.6;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.6;
      seeds[i * 3] = Math.random();
      seeds[i * 3 + 1] = Math.random();
      seeds[i * 3 + 2] = Math.random();
      scales[i] = 0.6 + Math.random() * 1.6;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

    const points = new THREE.Points(geometry, this.materials.particles);
    points.frustumCulled = false;
    this.particles = points;
    this.particleScene.add(points);
  }

  /* ------------------------------ input ------------------------------ */

  private onPointerMove = (event: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = 1 - (event.clientY - rect.top) / rect.height;
    this.pointer.px = this.pointer.x;
    this.pointer.py = this.pointer.y;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.hasPointer = true;
  };

  /* ------------------------------ resize ----------------------------- */

  private resize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (!width || !height) return;

    this.renderer.setSize(width, height, false);
    this.particleCamera.aspect = width / height;
    this.particleCamera.updateProjectionMatrix();
    this.materials.particles.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
  }

  /* ------------------------------ passes ----------------------------- */

  private pass(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  private get aspect() {
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;
    return width / height;
  }

  private splat(x: number, y: number, dx: number, dy: number, color: number, intensity: number) {
    const [r, g, b] = hexToRgb(color);
    const material = this.materials.splat;

    // Velocity
    material.uniforms.uTarget.value = this.velocity.read.texture;
    material.uniforms.uAspect.value = this.aspect;
    material.uniforms.uColor.value.set(dx, dy, 0, 0);
    material.uniforms.uPoint.value.set(x, y);
    material.uniforms.uRadius.value = 0.0022;
    this.pass(material, this.velocity.write);
    this.velocity.swap();

    // Dye
    material.uniforms.uTarget.value = this.dye.read.texture;
    material.uniforms.uColor.value.set(r * intensity, g * intensity, b * intensity, intensity * 0.55);
    material.uniforms.uRadius.value = 0.0016;
    this.pass(material, this.dye.write);
    this.dye.swap();
  }

  private ambient(dt: number) {
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 0.55 + Math.random() * 1.1;

    const color = FLUID_PALETTE[Math.floor(Math.random() * FLUID_PALETTE.length)];
    const angle = Math.random() * Math.PI * 2;
    const strength = 140 + Math.random() * 160;
    this.splat(
      Math.random(),
      Math.random(),
      Math.cos(angle) * strength,
      Math.sin(angle) * strength,
      color,
      0.5 + Math.random() * 0.4,
    );
  }

  /* ------------------------------ frame ------------------------------ */

  private frame = (now: number) => {
    if (this.disposed || !this.running) return;
    this.frameHandle = requestAnimationFrame(this.frame);

    const dt = Math.min((now - this.lastTime) / 1000, 1 / 30) || 0.016;
    this.lastTime = now;

    // Pointer splat: only when the pointer actually moved.
    if (this.pointer.hasPointer) {
      const dx = (this.pointer.x - this.pointer.px) * 9000;
      const dy = (this.pointer.y - this.pointer.py) * 9000;
      if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
        const color = FLUID_PALETTE[Math.floor(Math.random() * FLUID_PALETTE.length)];
        this.splat(this.pointer.x, this.pointer.y, dx, dy, color, 0.34);
      }
    }

    this.ambient(dt);

    const simTexel = new THREE.Vector2(1 / this.simResolution, 1 / this.simResolution);

    // 1. Curl + vorticity confinement.
    this.materials.curl.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.curl.uniforms.uTexelSize.value.copy(simTexel);
    this.pass(this.materials.curl, this.curl);

    this.materials.vorticity.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.vorticity.uniforms.uCurl.value = this.curl.texture;
    this.materials.vorticity.uniforms.uTexelSize.value.copy(simTexel);
    this.materials.vorticity.uniforms.uDt.value = dt;
    this.pass(this.materials.vorticity, this.velocity.write);
    this.velocity.swap();

    // 2. Divergence.
    this.materials.divergence.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.divergence.uniforms.uTexelSize.value.copy(simTexel);
    this.pass(this.materials.divergence, this.divergence);

    // 3. Pressure solve (pressure is decayed instead of reset, so it converges faster).
    this.materials.clear.uniforms.uTexture.value = this.pressure.read.texture;
    this.materials.clear.uniforms.uValue.value = 0.8;
    this.pass(this.materials.clear, this.pressure.write);
    this.pressure.swap();

    this.materials.pressure.uniforms.uDivergence.value = this.divergence.texture;
    this.materials.pressure.uniforms.uTexelSize.value.copy(simTexel);
    for (let i = 0; i < this.pressureIterations; i += 1) {
      this.materials.pressure.uniforms.uPressure.value = this.pressure.read.texture;
      this.pass(this.materials.pressure, this.pressure.write);
      this.pressure.swap();
    }

    // 4. Project the velocity field so it becomes divergence free.
    this.materials.gradient.uniforms.uPressure.value = this.pressure.read.texture;
    this.materials.gradient.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.gradient.uniforms.uTexelSize.value.copy(simTexel);
    this.pass(this.materials.gradient, this.velocity.write);
    this.velocity.swap();

    // 5. Advection of velocity and dye.
    this.materials.advection.uniforms.uTexelSize.value.copy(simTexel);
    this.materials.advection.uniforms.uDt.value = dt;

    this.materials.advection.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.advection.uniforms.uSource.value = this.velocity.read.texture;
    this.materials.advection.uniforms.uDissipation.value = this.velocityDissipation;
    this.pass(this.materials.advection, this.velocity.write);
    this.velocity.swap();

    this.materials.advection.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.advection.uniforms.uSource.value = this.dye.read.texture;
    this.materials.advection.uniforms.uDissipation.value = this.densityDissipation;
    this.pass(this.materials.advection, this.dye.write);
    this.dye.swap();

    // 6. Draw the dye, then the 3D particle cloud on top of it.
    this.materials.display.uniforms.uTexture.value = this.dye.read.texture;
    this.renderer.setRenderTarget(null);
    this.pass(this.materials.display, null);

    this.materials.particles.uniforms.uVelocity.value = this.velocity.read.texture;
    this.materials.particles.uniforms.uTime.value = now / 1000;
    this.renderer.autoClear = false;
    this.renderer.render(this.particleScene, this.particleCamera);
    this.renderer.autoClear = true;
  };

  /* ----------------------------- teardown ---------------------------- */

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameHandle);
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.onWindowResize);
    window.removeEventListener("pointermove", this.onPointerMove);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);

    this.velocity.read.dispose();
    this.velocity.write.dispose();
    this.dye.read.dispose();
    this.dye.write.dispose();
    this.pressure.read.dispose();
    this.pressure.write.dispose();
    this.divergence.dispose();
    this.curl.dispose();

    this.quad.geometry.dispose();
    this.particles?.geometry.dispose();
    Object.values(this.materials).forEach((material) => material.dispose());
    this.renderer.dispose();
  }
}
