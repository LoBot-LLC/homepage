"use client";

import * as THREE from "three";
import { gsap } from "@/lib/gsap";

/**
 * Motion-token SSOT (see .agents/skills/enhance-motion/SKILL.md).
 * All seasonal GSAP choreography references these tokens rather than ad-hoc
 * numbers, so entrances, bursts and recovers share one coherent timing scale.
 */
export const MOTION = {
  fast: 0.28,
  base: 0.55,
  slow: 1.2,
  entrance: 1.5,
  easeStandard: "power2.out",
  easeEmphasized: "power3.out",
  easeElastic: "elastic.out(1, 0.45)",
  reducedSpeed: 0.45,
} as const;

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

/** Canvas-drawn calligraphy / emblem texture for banners, diamonds and plaques. */
export function calligraphyTexture(
  text: string,
  options: { bg?: string; fg?: string; upsideDown?: boolean; square?: boolean } = {},
): THREE.CanvasTexture {
  const { bg = "#b7121d", fg = "#ffd166", upsideDown = false, square = false } = options;
  const canvas = document.createElement("canvas");
  canvas.width = square ? 256 : 128;
  canvas.height = square ? 256 : 320;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  if (upsideDown) ctx.rotate(Math.PI);
  ctx.fillStyle = fg;
  ctx.font = `bold ${square ? 150 : 84}px "Noto Serif CJK SC", "Songti SC", "SimSun", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = fg;
  ctx.shadowBlur = 12;
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * (square ? 1 : 96));
  });
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Waving banner shader shared by CNY couplets and Reunion street canopies. */
export function wavingBanner(
  width: number,
  height: number,
  colorA: number,
  colorB: number,
  emblem?: THREE.Texture,
): THREE.Mesh {
  const uniforms = {
    uTime: { value: 0 },
    uGust: { value: 0 },
    uA: { value: new THREE.Color(colorA) },
    uB: { value: new THREE.Color(colorB) },
    uEmblem: { value: emblem ?? null },
    uHasEmblem: { value: emblem ? 1 : 0 },
  };
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uGust;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float free = clamp(uv.x, 0.0, 1.0);
        p.z += (sin(uv.x * 8.0 - uTime * 3.6) * 0.24 + sin(uv.x * 15.0 - uTime * 5.4) * 0.08) * free * (1.0 + uGust);
        p.y += sin(uv.x * 5.0 - uTime * 2.8) * 0.05 * free;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uTime;
      uniform float uHasEmblem;
      uniform sampler2D uEmblem;
      varying vec2 vUv;
      void main() {
        vec3 c = mix(uA, uB, vUv.x * 0.5 + 0.5) + 0.06 * sin(vUv.x * 8.0 - uTime * 3.6);
        if (uHasEmblem > 0.5) {
          vec2 e = (vUv - vec2(0.5)) / vec2(0.42, 0.72) + 0.5;
          if (e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0) {
            vec4 tex = texture2D(uEmblem, e);
            c = mix(c, tex.rgb, tex.a * smoothstep(0.0, 0.1, tex.a));
          }
        }
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height, 22, 10), material);
}

/** Firework system with visible ascending rockets, trails and four shell styles. */
export type FireworkSystem = {
  group: THREE.Group;
  launch: (x: number, z: number, palette: number[], style?: "peony" | "willow" | "ring" | "double") => void;
  burstAt: (origin: THREE.Vector3, palette: number[], style?: "peony" | "willow" | "ring" | "double", count?: number) => void;
  update: (dt: number) => void;
};

export function createFireworkSystem(maxSparks = 1800, texture?: THREE.Texture): FireworkSystem {
  const glow = texture ?? glowTexture();
  const sparkGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(maxSparks * 3);
  const sCol = new Float32Array(maxSparks * 3);
  const sVel = new Float32Array(maxSparks * 3);
  const sLife = new Float32Array(maxSparks);
  const sMax = new Float32Array(maxSparks);
  const sDrag = new Float32Array(maxSparks);
  const sGravity = new Float32Array(maxSparks);
  sPos.fill(-999);
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  sparkGeo.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  const sparkPoints = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ size: 0.34, map: glow, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  sparkPoints.frustumCulled = false;

  const maxRockets = 16;
  const rocketGeo = new THREE.BufferGeometry();
  const rPos = new Float32Array(maxRockets * 3);
  const rCol = new Float32Array(maxRockets * 3);
  const rVel = new Float32Array(maxRockets * 3);
  const rApex = new Float32Array(maxRockets);
  const rPalette: number[][] = Array.from({ length: maxRockets }, () => [GOLD_FALLBACK]);
  const rStyle: ("peony" | "willow" | "ring" | "double")[] = Array.from({ length: maxRockets }, () => "peony");
  rPos.fill(-999);
  rocketGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
  rocketGeo.setAttribute("color", new THREE.BufferAttribute(rCol, 3));
  const rocketPoints = new THREE.Points(
    rocketGeo,
    new THREE.PointsMaterial({ size: 0.42, map: glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  rocketPoints.frustumCulled = false;

  const group = new THREE.Group();
  group.add(sparkPoints, rocketPoints);
  let cursor = 0;
  const color = new THREE.Color();

  const putSpark = (x: number, y: number, z: number, vx: number, vy: number, vz: number, hex: number, life: number, drag = 0.975, gravity = 2.6) => {
    const i = cursor % maxSparks;
    cursor += 1;
    sPos[i * 3] = x;
    sPos[i * 3 + 1] = y;
    sPos[i * 3 + 2] = z;
    sVel[i * 3] = vx;
    sVel[i * 3 + 1] = vy;
    sVel[i * 3 + 2] = vz;
    color.setHex(hex);
    sCol[i * 3] = color.r;
    sCol[i * 3 + 1] = color.g;
    sCol[i * 3 + 2] = color.b;
    sLife[i] = life;
    sMax[i] = life;
    sDrag[i] = drag;
    sGravity[i] = gravity;
  };

  const burstAt = (origin: THREE.Vector3, palette: number[], style: "peony" | "willow" | "ring" | "double" = "peony", count = 100) => {
    for (let i = 0; i < count; i += 1) {
      const u = i / count;
      let theta = Math.random() * Math.PI * 2;
      let phi = Math.acos(2 * Math.random() - 1);
      let mag = 3.5 + Math.random() * 3.2;
      let life = 1.0 + Math.random() * 0.8;
      let drag = 0.975;
      let gravity = 2.8;
      if (style === "willow") {
        mag = 2.5 + Math.random() * 2.2;
        life = 1.8 + Math.random() * 1.1;
        drag = 0.988;
        gravity = 3.9;
      } else if (style === "ring") {
        theta = u * Math.PI * 2;
        phi = Math.PI / 2 + (Math.random() - 0.5) * 0.16;
        mag = 5.4 + Math.random() * 0.5;
        life = 1.3 + Math.random() * 0.4;
      } else if (style === "double") {
        theta = u * Math.PI * 2 * 3;
        phi = i % 2 === 0 ? 0.55 : 2.4;
        mag = 3.8 + Math.random() * 1.4;
        life = 1.3 + Math.random() * 0.7;
      }
      const hex = palette[i % palette.length];
      putSpark(
        origin.x,
        origin.y,
        origin.z,
        Math.sin(phi) * Math.cos(theta) * mag,
        Math.cos(phi) * mag,
        Math.sin(phi) * Math.sin(theta) * mag,
        hex,
        life,
        drag,
        gravity,
      );
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
  };

  return {
    group,
    launch(x, z, palette, style = "peony") {
      for (let i = 0; i < maxRockets; i += 1) {
        if (rApex[i] > 0) continue;
        rPos[i * 3] = x;
        rPos[i * 3 + 1] = -1.7;
        rPos[i * 3 + 2] = z;
        rVel[i * 3] = (Math.random() - 0.5) * 1.3;
        rVel[i * 3 + 1] = 8 + Math.random() * 3.2;
        rVel[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
        rApex[i] = 4.2 + Math.random() * 4.4;
        rPalette[i] = palette;
        rStyle[i] = style;
        color.setHex(palette[0]);
        rCol[i * 3] = color.r;
        rCol[i * 3 + 1] = color.g;
        rCol[i * 3 + 2] = color.b;
        rocketGeo.attributes.position.needsUpdate = true;
        rocketGeo.attributes.color.needsUpdate = true;
        return;
      }
    },
    burstAt,
    update(dt) {
      // Rockets leave a glittering trail and burst at their apex.
      for (let i = 0; i < maxRockets; i += 1) {
        if (rApex[i] <= 0) continue;
        rPos[i * 3] += rVel[i * 3] * dt;
        rPos[i * 3 + 1] += rVel[i * 3 + 1] * dt;
        rPos[i * 3 + 2] += rVel[i * 3 + 2] * dt;
        rVel[i * 3 + 1] -= 3.6 * dt;
        putSpark(
          rPos[i * 3] + (Math.random() - 0.5) * 0.12,
          rPos[i * 3 + 1] - 0.2,
          rPos[i * 3 + 2] + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.6,
          -1.2 - Math.random(),
          (Math.random() - 0.5) * 0.6,
          rPalette[i][0],
          0.42 + Math.random() * 0.25,
          0.94,
          1.2,
        );
        if (rPos[i * 3 + 1] >= rApex[i]) {
          const origin = new THREE.Vector3(rPos[i * 3], rPos[i * 3 + 1], rPos[i * 3 + 2]);
          burstAt(origin, rPalette[i], rStyle[i], 110);
          rApex[i] = 0;
          rPos[i * 3 + 1] = -999;
        }
      }
      rocketGeo.attributes.position.needsUpdate = true;

      let dirty = false;
      for (let i = 0; i < maxSparks; i += 1) {
        if (sLife[i] <= 0) continue;
        dirty = true;
        sLife[i] -= dt;
        sVel[i * 3 + 1] -= sGravity[i] * dt;
        sVel[i * 3] *= sDrag[i];
        sVel[i * 3 + 2] *= sDrag[i];
        sPos[i * 3] += sVel[i * 3] * dt;
        sPos[i * 3 + 1] += sVel[i * 3 + 1] * dt;
        sPos[i * 3 + 2] += sVel[i * 3 + 2] * dt;
        if (sLife[i] <= 0) sPos[i * 3 + 1] = -999;
      }
      if (dirty) sparkGeo.attributes.position.needsUpdate = true;
    },
  };
}

const GOLD_FALLBACK = 0xffd166;

/** Rising translucent vapour / smoke puffs (cauldron, firecrackers, fireworks). */
export function createVapour(count = 90, color = 0xa3e635, size = 1.2): {
  points: THREE.Points;
  emit: (origin: THREE.Vector3, spread?: number) => void;
  update: (dt: number) => void;
} {
  const pos = new Float32Array(count * 3);
  const alpha = new Float32Array(count);
  const sizes = new Float32Array(count);
  const vel = new Float32Array(count * 3);
  pos.fill(-999);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uScale: { value: size } },
    vertexShader: `
      attribute float aAlpha;
      attribute float aSize;
      varying float vAlpha;
      uniform float uScale;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale * (240.0 / max(1.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float soft = smoothstep(1.0, 0.0, d);
        gl_FragColor = vec4(uColor, vAlpha * soft * soft * 0.42);
      }
    `,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  let cursor = 0;
  return {
    points,
    emit(origin, spread = 0.35) {
      const i = cursor % count;
      cursor += 1;
      pos[i * 3] = origin.x + (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * spread;
      vel[i * 3] = (Math.random() - 0.5) * 0.5;
      vel[i * 3 + 1] = 0.8 + Math.random() * 0.9;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      alpha[i] = 1;
      sizes[i] = 0.4 + Math.random() * 0.35;
    },
    update(dt) {
      let dirty = false;
      for (let i = 0; i < count; i += 1) {
        if (alpha[i] <= 0) continue;
        dirty = true;
        alpha[i] -= dt * 0.42;
        sizes[i] += dt * 0.55;
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (alpha[i] <= 0) pos[i * 3 + 1] = -999;
      }
      if (dirty) {
        geo.attributes.position.needsUpdate = true;
        geo.attributes.aAlpha.needsUpdate = true;
        geo.attributes.aSize.needsUpdate = true;
      }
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
