"use client";

/**
 * Chinese New Year — a living lacquer-red & imperial-gold 3D celebration.
 *
 * Catenary lantern string (per-lantern emissive pulse + pendulum sway),
 * a gold-shimmering paifang gate, koi circling a rippling water disc, drifting
 * gold ingots and red envelopes, an instanced firecracker string that flashes
 * on click, and continuous golden fireworks. Pointer parallax + click bursts.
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

const GOLD = 0xffd166;
const BRIGHT_GOLD = 0xffe9a8;
const RED = 0xc81d2b;
const DEEP_RED = 0x6e0b16;
const ORANGE = 0xff8a3d;

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(20260217);
  const speed = reduced ? 0.45 : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x23060a, 0.021);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks: SparkPool = createSparkPool(900, 0.4, glow);
  scene.add(sparks.points);

  scene.add(skyDome(0x0e0204, 0x4d0710, 0xa83a12));

  // Ambient lacquer glow + golden key light + warm lantern fill (3 lights).
  scene.add(new THREE.AmbientLight(0xffb88a, 0.75));
  const key = new THREE.DirectionalLight(0xffd98a, 1.8);
  key.position.set(5, 10, 8);
  scene.add(key);
  const lanternLight = new THREE.PointLight(0xff7a3d, 26, 26, 1.7);
  lanternLight.position.set(-3, 4.5, 3);
  scene.add(lanternLight);

  // Rippling lacquer water disc with concentric gold rings.
  const waterGeo = new THREE.CircleGeometry(9.5, 64);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2b0509,
    metalness: 0.85,
    roughness: 0.22,
    emissive: 0x3a080b,
    emissiveIntensity: 0.5,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.6;
  scene.add(water);

  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5 + i * 1.35, 0.025, 6, 72),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.36 - i * 0.05 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.55;
    rings.push(ring);
    scene.add(ring);
  }

  // Paifang gate: crimson pillars, gold capitals and double upturned eaves.
  const gate = new THREE.Group();
  gate.position.set(0, -1.5, -8.5);
  const pillarMat = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.42, metalness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.26, metalness: 0.9, emissive: 0x7a4a08, emissiveIntensity: 0.5 });
  for (const x of [-3.6, -1.65, 1.65, 3.6]) {
    const h = Math.abs(x) < 2 ? 6.4 : 5.2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, h, 10), pillarMat);
    pillar.position.set(x, h / 2, 0);
    gate.add(pillar);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.24, 10), goldMat);
    cap.position.set(x, h + 0.1, 0);
    gate.add(cap);
  }
  for (const [y, span, lift] of [
    [5.25, 8.6, 0.32],
    [6.7, 4.6, 0.42],
  ]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span, 0.24, 0.42), pillarMat);
    beam.position.set(0, y, 0);
    gate.add(beam);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(span + 0.9, 0.12, 0.75), goldMat);
    roof.position.set(0, y + 0.22, 0);
    gate.add(roof);
    for (const side of [-1, 1]) {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.7), goldMat);
      eave.position.set(side * (span / 2 + 0.35), y + 0.22 + lift, 0);
      eave.rotation.z = side * -0.32;
      gate.add(eave);
    }
  }
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 0.12), goldMat);
  plaque.position.set(0, 5.95, 0.26);
  gate.add(plaque);
  scene.add(gate);

  // Catenary lantern string — 6 swinging, pulsing paper lanterns.
  type Lantern = { group: THREE.Group; body: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>; phase: number; tassel: THREE.Mesh };
  const lanterns: Lantern[] = [];
  const stringPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i += 1) {
    const u = i / 40;
    const x = -8 + u * 16;
    const sag = -2.1 * (1 - (2 * u - 1) ** 2);
    stringPts.push(new THREE.Vector3(x, 6.6 + sag, 1.6));
  }
  const cord = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(stringPts),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.65 }),
  );
  scene.add(cord);

  for (let i = 0; i < 6; i += 1) {
    const u = (i + 0.5) / 6;
    const x = -8 + u * 16;
    const sag = -2.1 * (1 - (2 * u - 1) ** 2);
    const group = new THREE.Group();
    group.position.set(x, 6.6 + sag, 1.6);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: RED,
      emissive: 0xff3b1f,
      emissiveIntensity: 0.65,
      roughness: 0.5,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), bodyMat);
    body.scale.set(1, 1.18, 1);
    body.position.y = -0.72;
    group.add(body);

    for (const cy of [-0.18, -1.26]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), goldMat);
      cap.position.y = cy;
      group.add(cap);
    }
    const tassel = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.58, 8),
      new THREE.MeshStandardMaterial({ color: GOLD, emissive: 0x8a4900, emissiveIntensity: 0.4 }),
    );
    tassel.rotation.x = Math.PI;
    tassel.position.y = -1.58;
    group.add(tassel);

    scene.add(group);
    lanterns.push({ group, body, phase: i * 0.9, tassel });
  }

  // Koi circling the water disc with swaying tails.
  const koi: { group: THREE.Group; tail: THREE.Mesh; radius: number; phase: number; speedK: number }[] = [];
  for (let i = 0; i < 3; i += 1) {
    const group = new THREE.Group();
    const bodyColor = [0xff7b29, 0xffe0a3, 0xff4b2b][i];
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshStandardMaterial({ color: bodyColor, emissive: bodyColor, emissiveIntensity: 0.28, roughness: 0.35 }),
    );
    body.scale.set(0.6, 0.55, 1.9);
    group.add(body);
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.5, 4),
      new THREE.MeshStandardMaterial({ color: i === 1 ? GOLD : 0xfff1d6, side: THREE.DoubleSide, roughness: 0.4 }),
    );
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.66;
    group.add(tail);
    group.position.y = -1.3;
    scene.add(group);
    koi.push({ group, tail, radius: 2.3 + i * 1.15, phase: i * 2.1, speedK: 0.38 + i * 0.07 });
  }

  // Floating gold ingots (sycee) and rising red envelopes.
  const ingotGeo = new THREE.TorusGeometry(0.24, 0.11, 6, 12, Math.PI);
  const ingots: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i += 1) {
    const ingot = new THREE.Mesh(ingotGeo, goldMat);
    const angle = rand() * Math.PI * 2;
    const r = 2.2 + rand() * 5;
    ingot.position.set(Math.cos(angle) * r, -1.25 + rand() * 0.35, Math.sin(angle) * r - 1);
    ingot.rotation.x = Math.PI;
    ingot.scale.setScalar(0.8 + rand() * 0.5);
    scene.add(ingot);
    ingots.push(ingot);
  }

  const envelopeGeo = new THREE.BoxGeometry(0.42, 0.58, 0.045);
  const envelopeMat = new THREE.MeshStandardMaterial({ color: 0xd91f2c, emissive: 0x5a0910, emissiveIntensity: 0.55, roughness: 0.6 });
  const envelopes: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i += 1) {
    const env = new THREE.Mesh(envelopeGeo, envelopeMat);
    env.position.set((rand() - 0.5) * 14, -1 + rand() * 8, (rand() - 0.5) * 9 - 1);
    env.rotation.set(rand(), rand(), rand());
    scene.add(env);
    envelopes.push(env);
  }

  // Instanced firecracker string on the right — flashes on click.
  const crackerCount = 36;
  const crackerGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.34, 7);
  const crackerMat = new THREE.MeshStandardMaterial({ color: 0xe0202b, emissive: 0xff5a1f, emissiveIntensity: 0.25, roughness: 0.45 });
  const crackers = new THREE.InstancedMesh(crackerGeo, crackerMat, crackerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crackerCount; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    dummy.position.set(5.6 + side * 0.22, 5.6 - i * 0.16, 1.8 + Math.sin(i * 0.4) * 0.15);
    dummy.rotation.set(0, 0, side * 0.45);
    dummy.updateMatrix();
    crackers.setMatrixAt(i, dummy.matrix);
  }
  crackers.instanceMatrix.needsUpdate = true;
  scene.add(crackers);
  const flash = { value: 0 };

  // Golden dust field drifting upward.
  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (rand() - 0.5) * 20;
    dustPos[i * 3 + 1] = rand() * 10 - 2;
    dustPos[i * 3 + 2] = (rand() - 0.5) * 14 - 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: BRIGHT_GOLD, map: glow, size: 0.14, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(dust);

  const palettes = [
    [GOLD, BRIGHT_GOLD, ORANGE, RED],
    [BRIGHT_GOLD, 0xfff4cc, ORANGE],
    [RED, GOLD, 0xff4b2b],
  ];
  let nextFirework = 0.8;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;

  // GSAP entrance: gate and lanterns rise into place.
  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: 1.5, ease: "power3.out" });
  const intro = gsap.fromTo(gate.position, { y: -5.5 }, { y: -1.5, duration: 1.6, ease: "power3.out" });

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      // Gentle orbiting camera + pointer parallax.
      camera.position.x = Math.sin(t * 0.24) * 1.3 + pointerX * 1.4;
      camera.position.y = 2.4 + Math.cos(t * 0.31) * 0.32 + pointerY * 0.7;
      camera.position.z = 14 - entrance.value * 1.1;
      camera.lookAt(pointerX * 0.45, 1.45 + pointerY * 0.3, 0);

      // Lantern pendulum sway + emissive pulse + tassel trail.
      for (const l of lanterns) {
        l.group.rotation.z = Math.sin(t * 1.25 + l.phase) * 0.09 + pointer.vx * 0.04;
        l.group.rotation.x = Math.cos(t * 0.85 + l.phase) * 0.05;
        l.body.material.emissiveIntensity = 0.5 + Math.sin(elapsed * 2.4 + l.phase) * 0.3 + flash.value * 1.8;
        l.tassel.rotation.z = Math.sin(t * 1.7 + l.phase) * 0.18;
      }
      lanternLight.intensity = 24 + Math.sin(elapsed * 2.1) * 6 + flash.value * 30;

      // Water rings breathe outward, koi swim with tail sway.
      for (let i = 0; i < rings.length; i += 1) {
        const pulse = (Math.sin(t * 0.8 + i * 1.25) + 1) * 0.5;
        rings[i].scale.setScalar(0.9 + pulse * 0.16);
        (rings[i].material as THREE.MeshBasicMaterial).opacity = 0.12 + pulse * 0.3;
      }
      for (const fish of koi) {
        const a = t * fish.speedK + fish.phase;
        fish.group.position.x = Math.cos(a) * fish.radius;
        fish.group.position.z = Math.sin(a) * fish.radius - 1;
        fish.group.position.y = -1.3 + Math.sin(a * 2) * 0.08;
        fish.group.rotation.y = -a + Math.PI / 2;
        fish.tail.rotation.y = Math.sin(t * 9 + fish.phase) * 0.42;
      }

      // Ingots bob, envelopes spiral upward and recycle.
      for (let i = 0; i < ingots.length; i += 1) {
        ingots[i].position.y = -1.25 + Math.sin(t * 1.6 + i) * 0.18;
        ingots[i].rotation.y += dt * speed * 0.55;
      }
      for (let i = 0; i < envelopes.length; i += 1) {
        const env = envelopes[i];
        env.position.y += dt * speed * (0.35 + (i % 3) * 0.12);
        env.rotation.y += dt * speed * 0.7;
        env.rotation.z = Math.sin(t + i) * 0.2;
        if (env.position.y > 8.5) env.position.y = -1.5;
      }

      // Firecracker flash decay.
      if (flash.value > 0) flash.value = Math.max(0, flash.value - dt * 2.8);
      crackerMat.emissiveIntensity = 0.25 + flash.value * 3;

      // Gold dust drift.
      const arr = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < dustCount; i += 1) {
        arr[i * 3 + 1] += dt * speed * (0.35 + (i % 5) * 0.08);
        arr[i * 3] += Math.sin(t + i) * dt * speed * 0.08;
        if (arr[i * 3 + 1] > 8.5) arr[i * 3 + 1] = -1.8;
      }
      dustGeo.attributes.position.needsUpdate = true;

      // Continuous celebratory fireworks.
      nextFirework -= dt * speed;
      if (nextFirework <= 0) {
        nextFirework = 0.85 + Math.random() * 1.1;
        sparks.burst(
          new THREE.Vector3((Math.random() - 0.5) * 11, 4 + Math.random() * 3.5, -5 + Math.random() * 4),
          65,
          palettes[Math.floor(Math.random() * palettes.length)],
          5.2,
        );
      }
      sparks.update(dt * speed);
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      const origin = new THREE.Vector3(nx * 6.5, 2.6 + ny * 3.5, 1);
      sparks.burst(origin, 130, [GOLD, BRIGHT_GOLD, ORANGE, RED, 0xfff6d8], 7);
      gsap.fromTo(flash, { value: 1.4 }, { value: 0, duration: 0.55, ease: "power2.out" });
      // Lantern gust on click.
      for (const l of lanterns) {
        gsap.fromTo(l.group.rotation, { z: l.group.rotation.z + 0.24 }, { z: 0, duration: 1.3, ease: "elastic.out(1, 0.4)" });
      }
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
      killSceneTweens(flash);
      for (const l of lanterns) killSceneTweens(l.group.rotation);
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
