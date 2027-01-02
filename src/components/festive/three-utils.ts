"use client";

import * as THREE from "three";
import { gsap } from "@/lib/gsap";

/** Deterministic PRNG so each theme's layout is stable across reloads. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Soft radial glow sprite texture for additive particle systems. */
export function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(255,255,255,0.72)");
  grad.addColorStop(0.65, "rgba(255,255,255,0.16)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Big back-facing gradient sky dome — the hue signature of each theme. */
export function skyDome(top: number, mid: number, horizon: number): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(70, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(top) },
      uMid: { value: new THREE.Color(mid) },
      uHorizon: { value: new THREE.Color(horizon) },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
        vec3 c = mix(uHorizon, uMid, smoothstep(0.18, 0.55, h));
        c = mix(c, uTop, smoothstep(0.52, 0.95, h));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geometry, material);
}

/** Five-pointed star shape, reused by CNY / Christmas / Reunion motifs. */
export function starShape(outer = 1, inner = 0.44): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/** Standard renderer setup shared by all four scenes. */
export function createRenderer(canvas: HTMLCanvasElement, width: number, height: number, dpr: number): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: dpr <= 1.25,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  return renderer;
}

/** Standard perspective camera shared by all four scenes. */
export function createCamera(width: number, height: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(52, Math.max(width, 1) / Math.max(height, 1), 0.1, 160);
  camera.position.set(0, 2.4, 14);
  camera.lookAt(0, 1.4, 0);
  return camera;
}

/** Reusable additive firework / spark particle pool (one draw call per pool). */
export type SparkPool = {
  points: THREE.Points;
  burst: (origin: THREE.Vector3, count: number, palette: number[], speed?: number) => void;
  update: (dt: number) => void;
};

export function createSparkPool(max = 900, size = 0.34, texture?: THREE.Texture): SparkPool {
  const positions = new Float32Array(max * 3);
  const colors = new Float32Array(max * 3);
  const velocities = new Float32Array(max * 3);
  const life = new Float32Array(max);
  const maxLife = new Float32Array(max);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size,
    map: texture ?? glowTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  let cursor = 0;
  const color = new THREE.Color();

  return {
    points,
    burst(origin, count, palette, speed = 5) {
      for (let i = 0; i < count; i += 1) {
        const idx = cursor % max;
        cursor += 1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const mag = speed * (0.35 + Math.random() * 0.85);
        positions[idx * 3] = origin.x;
        positions[idx * 3 + 1] = origin.y;
        positions[idx * 3 + 2] = origin.z;
        velocities[idx * 3] = Math.sin(phi) * Math.cos(theta) * mag;
        velocities[idx * 3 + 1] = Math.cos(phi) * mag;
        velocities[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * mag;
        color.setHex(palette[Math.floor(Math.random() * palette.length)]);
        colors[idx * 3] = color.r;
        colors[idx * 3 + 1] = color.g;
        colors[idx * 3 + 2] = color.b;
        maxLife[idx] = 0.9 + Math.random() * 0.9;
        life[idx] = maxLife[idx];
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
    },
    update(dt) {
      let dirty = false;
      for (let i = 0; i < max; i += 1) {
        if (life[i] <= 0) continue;
        dirty = true;
        life[i] -= dt;
        velocities[i * 3 + 1] -= 3.2 * dt;
        velocities[i * 3] *= 0.985;
        velocities[i * 3 + 2] *= 0.985;
        positions[i * 3] += velocities[i * 3] * dt;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
        if (life[i] <= 0) {
          positions[i * 3 + 1] = -999;
        } else {
          const fade = life[i] / maxLife[i];
          colors[i * 3] *= 0.995 + fade * 0.005;
        }
      }
      if (dirty) geometry.attributes.position.needsUpdate = true;
    },
  };
}

/** Walk the scene graph once and release every GPU resource. */
export function disposeScene(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    for (const mat of list) {
      const anyMat = mat as unknown as Record<string, unknown>;
      for (const value of Object.values(anyMat)) {
        if (value && typeof value === "object" && "isTexture" in value) {
          (value as THREE.Texture).dispose();
        }
      }
      mat.dispose();
    }
  });
}

/** Kill every GSAP tween created by a scene (call before disposeScene). */
export function killSceneTweens(scope: object) {
  gsap.killTweensOf(scope);
}
