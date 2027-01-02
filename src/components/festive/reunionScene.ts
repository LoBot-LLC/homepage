"use client";

/**
 * Vietnamese Reunion Day (30/4/1975) — a red, gold & sunrise 3D celebration.
 *
 * A shader-waved flag bearing a golden five-pointed star, an illuminated
 * Saigon / Independence Palace skyline, lotus lanterns drifting on a rippling
 * river, celebratory fireworks, confetti ribbons and a ring of smaller flags.
 * Pointer parallax + click-launched fireworks.
 */
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import {
  createCamera,
  createRenderer,
  createSparkPool,
  disposeScene,
  glowTexture,
  killSceneTweens,
  seeded,
  skyDome,
  type SparkPool,
} from "./three-utils";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

const FLAG_RED = 0xe6392e;
const STAR_GOLD = 0xffd54a;
const SUNSET = 0xff8a3d;

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(4301975);
  const speed = reduced ? 0.45 : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x3b080c, 0.02);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks: SparkPool = createSparkPool(1000, 0.42, glow);
  scene.add(sparks.points);

  scene.add(skyDome(0x180406, 0x7a0a12, 0xff9f45));

  scene.add(new THREE.AmbientLight(0xffc49a, 0.85));
  const sun = new THREE.DirectionalLight(0xffd98a, 1.65);
  sun.position.set(5, 8, -6);
  scene.add(sun);
  const fireworkLight = new THREE.PointLight(STAR_GOLD, 22, 26, 1.6);
  fireworkLight.position.set(0, 5, 2);
  scene.add(fireworkLight);

  // Waving flag with a golden five-pointed star, drawn in one shader pass.
  const flagUniforms = { uTime: { value: 0 }, uGust: { value: 0 } };
  const flagMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: flagUniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uGust;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float free = clamp(uv.x, 0.0, 1.0);
        p.z += (sin(uv.x * 7.0 - uTime * 3.4) * 0.34 + sin(uv.x * 13.0 - uTime * 5.0) * 0.1) * free * (1.0 + uGust);
        p.y += sin(uv.x * 5.0 - uTime * 2.6) * 0.08 * free;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - vec2(0.5)) * vec2(1.5, 1.0);
        float r = length(p);
        float theta = atan(p.y, p.x) + 1.5707963;
        float starR = 0.14 + 0.20 * pow(0.5 + 0.5 * cos(5.0 * theta), 1.35);
        float star = 1.0 - smoothstep(starR - 0.012, starR + 0.012, r);
        vec3 red = mix(vec3(0.72, 0.045, 0.06), vec3(0.95, 0.16, 0.12), vUv.x * 0.5 + 0.5);
        float sheen = 0.1 * sin(vUv.x * 7.0 - uTime * 3.4);
        red += sheen * vec3(1.0, 0.6, 0.3);
        vec3 gold = vec3(1.0, 0.84, 0.29) * (0.92 + 0.1 * sin(uTime * 2.0));
        gl_FragColor = vec4(mix(red, gold, star), 1.0);
      }
    `,
  });
  const flagGroup = new THREE.Group();
  flagGroup.position.set(-4.6, 4.4, -3.6);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.09, 6.2, 10),
    new THREE.MeshStandardMaterial({ color: STAR_GOLD, metalness: 0.85, roughness: 0.25 }),
  );
  pole.position.set(0, -0.3, 0);
  flagGroup.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.1, 28, 18), flagMat);
  flag.position.set(2.45, 0.95, 0);
  flagGroup.add(flag);
  scene.add(flagGroup);

  // Illuminated skyline (Independence Palace + surrounding Saigon towers).
  const skyline = new THREE.Group();
  skyline.position.set(0, -1.8, -10);
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x2b0b10, roughness: 0.9 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.85 });
  const windowGeo = new THREE.BoxGeometry(0.12, 0.16, 0.04);
  const buildings: { w: number; h: number; x: number; z: number }[] = [
    { w: 2.6, h: 1.7, x: -1.2, z: 0.6 }, // Palace central hall
    { w: 1.4, h: 1.2, x: -3.0, z: 0.4 },
    { w: 1.4, h: 1.2, x: 0.6, z: 0.4 },
    { w: 1.1, h: 3.4, x: 3.2, z: -1.2 },
    { w: 1.0, h: 2.6, x: 4.8, z: -1.8 },
    { w: 1.2, h: 2.1, x: -5.2, z: -1.4 },
    { w: 0.9, h: 3.0, x: -7.0, z: -2.2 },
    { w: 1.1, h: 2.4, x: 7.0, z: -2.5 },
  ];
  for (const b of buildings) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 1.1), buildingMat);
    mesh.position.set(b.x, b.h / 2, b.z);
    skyline.add(mesh);
    const cols = Math.max(1, Math.floor(b.w / 0.35));
    const rows = Math.max(1, Math.floor(b.h / 0.42));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        if (rand() > 0.55) continue;
        const win = new THREE.Mesh(windowGeo, windowMat);
        win.position.set(b.x - b.w / 2 + (c + 0.5) * (b.w / cols), 0.35 + r * 0.42, b.z + 0.58);
        skyline.add(win);
      }
    }
  }
  scene.add(skyline);

  // Rippling river with red/gold reflection streaks.
  const riverGeo = new THREE.PlaneGeometry(44, 24, 36, 20);
  const riverMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.7 + uTime * 1.8) * 0.08 + cos(p.y * 1.1 - uTime * 1.3) * 0.06;
        p.z += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vec3 deep = vec3(0.11, 0.01, 0.03);
        vec3 glow = vec3(0.85, 0.18, 0.10);
        float streak = pow(max(0.0, sin(vUv.x * 60.0 + uTime * 1.2) * sin(vUv.y * 28.0 - uTime * 2.0)), 4.0);
        vec3 c = mix(deep, glow, streak * 0.65 + max(0.0, vWave) * 1.2);
        gl_FragColor = vec4(c, 0.94);
      }
    `,
  });
  const river = new THREE.Mesh(riverGeo, riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -1.75, 2);
  scene.add(river);

  // Floating lotus lanterns on the river.
  const petalGeo = new THREE.ConeGeometry(0.22, 0.44, 5);
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffd9c2, emissive: 0xff8a3d, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide });
  const lotus: { group: THREE.Group; baseX: number; baseZ: number; phase: number }[] = [];
  for (let i = 0; i < 10; i += 1) {
    const g = new THREE.Group();
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22);
      petal.rotation.z = -Math.cos(a) * 0.5;
      petal.rotation.x = Math.sin(a) * 0.5;
      g.add(petal);
    }
    const candle = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 6),
      new THREE.MeshBasicMaterial({ color: STAR_GOLD }),
    );
    candle.position.y = 0.18;
    g.add(candle);
    const baseX = (rand() - 0.5) * 13;
    const baseZ = 0.5 + rand() * 5.5;
    g.position.set(baseX, -1.6, baseZ);
    scene.add(g);
    lotus.push({ group: g, baseX, baseZ, phase: rand() * 6.28 });
  }

  // Golden "30/4" celebration arch (five-star monument) + small flags.
  const monument = new THREE.Group();
  monument.position.set(4.4, -1.8, -4.2);
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.1, 1.2, 10),
    new THREE.MeshStandardMaterial({ color: 0x8c1018, roughness: 0.6 }),
  );
  plinth.position.y = 0.6;
  monument.add(plinth);
  const monumentStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({ color: STAR_GOLD, emissive: STAR_GOLD, emissiveIntensity: 0.9, metalness: 0.75, roughness: 0.25 }),
  );
  monumentStar.position.y = 2.0;
  monument.add(monumentStar);
  scene.add(monument);

  const miniFlagMat = new THREE.MeshStandardMaterial({ color: FLAG_RED, emissive: 0x5a0d0d, emissiveIntensity: 0.4, side: THREE.DoubleSide });
  const miniFlags: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4, 4, 2), miniFlagMat);
    f.position.set(-8 + i * 2.3, 3.4 + (i % 3) * 0.5, -7 - (i % 2) * 1.5);
    scene.add(f);
    miniFlags.push(f);
  }

  // Confetti ribbons drifting down.
  const ribbonCount = 70;
  const ribbons = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.12, 0.42),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    ribbonCount,
  );
  const dummy = new THREE.Object3D();
  const ribbonData = Array.from({ length: ribbonCount }, () => ({
    x: (rand() - 0.5) * 18,
    y: rand() * 10 - 1,
    z: (rand() - 0.5) * 12 - 2,
    rate: 0.6 + rand() * 1.1,
    phase: rand() * 6.28,
  }));
  for (let i = 0; i < ribbonCount; i += 1) {
    ribbons.setColorAt(i, new THREE.Color(rand() > 0.45 ? STAR_GOLD : FLAG_RED));
  }
  if (ribbons.instanceColor) ribbons.instanceColor.needsUpdate = true;
  scene.add(ribbons);

  const palettes = [
    [STAR_GOLD, FLAG_RED, SUNSET, 0xfff0b3],
    [FLAG_RED, 0xff6b57, STAR_GOLD],
    [STAR_GOLD, 0xfff0b3, 0xff9f45],
  ];
  let nextFirework = 0.6;
  let pointerX = 0;
  let pointerY = 0;
  let t = 0;
  const gust = { value: 0 };

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: 1.5, ease: "power3.out" });
  const intro = gsap.fromTo(flagGroup.position, { y: 1.2 }, { y: 4.4, duration: 1.6, ease: "power3.out" });

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.22) * 1.2 + pointerX * 1.3;
      camera.position.y = 2.4 + Math.cos(t * 0.28) * 0.3 + pointerY * 0.6;
      camera.position.z = 14 - entrance.value * 1.0;
      camera.lookAt(pointerX * 0.4, 1.35 + pointerY * 0.25, 0);

      flagUniforms.uTime.value = elapsed * speed;
      flagUniforms.uGust.value = gust.value;
      if (gust.value > 0) gust.value = Math.max(0, gust.value - dt * 1.2);
      riverMat.uniforms.uTime.value = elapsed * speed;
      monumentStar.rotation.y += dt * speed * 0.8;
      monumentStar.material.emissiveIntensity = 0.8 + Math.sin(elapsed * 2.5) * 0.35;
      (windowMat as THREE.MeshBasicMaterial).opacity = 0.72 + Math.sin(elapsed * 1.7) * 0.15;

      for (let i = 0; i < lotus.length; i += 1) {
        const item = lotus[i];
        item.group.position.x = item.baseX + Math.sin(t * 0.55 + item.phase) * 0.5;
        item.group.position.z = item.baseZ + Math.cos(t * 0.4 + item.phase) * 0.35;
        item.group.position.y = -1.6 + Math.sin(t * 1.6 + item.phase) * 0.06;
        item.group.rotation.y += dt * speed * 0.25;
      }
      for (let i = 0; i < miniFlags.length; i += 1) {
        miniFlags[i].rotation.y = Math.sin(t * 2.1 + i) * 0.3;
      }
      for (let i = 0; i < ribbonCount; i += 1) {
        const d = ribbonData[i];
        d.y -= dt * speed * d.rate;
        if (d.y < -2) d.y = 9;
        dummy.position.set(d.x + Math.sin(t + d.phase) * 0.6, d.y, d.z);
        dummy.rotation.set(t * 1.5 + d.phase, t * 0.9 + d.phase, Math.sin(t * 2 + d.phase) * 0.8);
        dummy.updateMatrix();
        ribbons.setMatrixAt(i, dummy.matrix);
      }
      ribbons.instanceMatrix.needsUpdate = true;

      nextFirework -= dt * speed;
      if (nextFirework <= 0) {
        nextFirework = 0.75 + Math.random() * 0.95;
        sparks.burst(
          new THREE.Vector3((Math.random() - 0.5) * 12, 4 + Math.random() * 3.5, -5 + Math.random() * 4),
          85,
          palettes[Math.floor(Math.random() * palettes.length)],
          5.8,
        );
        fireworkLight.intensity = 34;
      }
      fireworkLight.intensity += (18 - fireworkLight.intensity) * Math.min(1, dt * 2.5);
      sparks.update(dt * speed);
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      const origin = new THREE.Vector3(nx * 6.5, 2.6 + ny * 3.8, 0.5);
      sparks.burst(origin, 160, [STAR_GOLD, FLAG_RED, SUNSET, 0xfff0b3], 7.2);
      fireworkLight.intensity = 65;
      gsap.fromTo(gust, { value: 1.4 }, { value: 0, duration: 1.4, ease: "power2.out" });
    },
    resize(w, h, nextDpr) {
      camera.aspect = Math.max(w, 1) / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
    },
    dispose() {
      intro.kill();
      killSceneTweens(entrance);
      killSceneTweens(gust);
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
