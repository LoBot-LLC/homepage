"use client";

/**
 * Vietnamese Reunion Day (30 April) — Ngày Giải phóng miền Nam, thống nhất đất nước.
 *
 * Accurate, animated scene: a modernist Reunification Palace (Independence Palace)
 * with its stone "flower" lattice wall, oval lawn and semicircular lotus pool;
 * red flags with yellow five-point stars waving along Nguyễn Huệ boulevard and
 * over the palace; searchlight sweeps; Saigon River reflections; floating lotus
 * lanterns; firework shells over the river; and a drone-style light formation
 * that morphs between a star, a national flag and a dove of peace.
 */
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import {
  MOTION,
  createCamera,
  createFireworkSystem,
  createRenderer,
  createSparkPool,
  createVapour,
  disposeScene,
  glowTexture,
  killSceneTweens,
  seeded,
  skyDome,
  wavingBanner,
  type FireworkSystem,
} from "./three-utils";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

// Official flag colours (Vietnam national flag: red #DA251D, star #FFCD00).
const RED = 0xda251d;
const YELLOW = 0xffcd00;
const CONCRETE = 0xd9d4c8;
const WATER = 0x0b2a3a;
const WARM = 0xffd98a;

/** Build a yellow five-point star texture on the red flag ground. */
function starTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = "#ffcd00";
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 118 : 48;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(19750430);
  const speed = reduced ? MOTION.reducedSpeed : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x061420, 0.014);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks = createSparkPool(600, 0.3, glow);
  const fireworks: FireworkSystem = createFireworkSystem(1600, glow);
  const mist = createVapour(80, 0xffe2a8, 1.6);
  scene.add(sparks.points, fireworks.group, mist.points);

  scene.add(skyDome(0x02060f, 0x0a2440, 0x33203a));

  // Night city skyline silhouettes with lit windows, for Ho Chi Minh City's Saigon River skyline.
  const skylineMat = new THREE.MeshBasicMaterial({ color: 0x0a1624 });
  for (let i = 0; i < 26; i += 1) {
    const h = 2 + rand() * 7;
    const w = 0.8 + rand() * 1.4;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), skylineMat);
    b.position.set(-22 + i * 1.75, -1.6 + h / 2, -24 - rand() * 5);
    scene.add(b);
  }
  const windowMat = new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0.85 });
  const cityWindows: THREE.Mesh[] = [];
  for (let i = 0; i < 70; i += 1) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), windowMat.clone());
    w.position.set((rand() - 0.5) * 44, -1 + rand() * 7, -23.3);
    scene.add(w);
    cityWindows.push(w);
  }

  // Exactly four lights: ambient, warm key, palace floodlight, flash.
  scene.add(new THREE.AmbientLight(0x8fb7d9, 0.7));
  const key = new THREE.DirectionalLight(0xffe4b0, 1.4);
  key.position.set(-4, 10, 8);
  scene.add(key);
  const floodLight = new THREE.PointLight(WARM, 26, 30, 1.6);
  floodLight.position.set(0, 4, 6);
  scene.add(floodLight);
  const flashLight = new THREE.PointLight(YELLOW, 0, 30, 1.5);
  flashLight.position.set(0, 7, -4);
  scene.add(flashLight);

  // Saigon River: dark water with shimmering gold reflection stripes.
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 12, 1, 1),
    new THREE.MeshStandardMaterial({ color: WATER, metalness: 0.8, roughness: 0.18, emissive: 0x041a28, emissiveIntensity: 0.5 }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -1.7, -12);
  scene.add(river);
  const stripes: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i += 1) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9 + rand() * 1.8, 0.06),
      new THREE.MeshBasicMaterial({ color: i % 3 ? YELLOW : RED, transparent: true, opacity: 0.4, depthWrite: false }),
    );
    s.rotation.x = -Math.PI / 2;
    s.position.set((rand() - 0.5) * 40, -1.68, -9 - rand() * 6);
    scene.add(s);
    stripes.push(s);
  }

  // Grounds: lawn with the oval lawn & semicircular lotus lake in front of the palace.
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({ color: 0x1b4a2a, roughness: 0.95 }));
  lawn.rotation.x = -Math.PI / 2;
  lawn.scale.set(1.1, 1, 0.9);
  lawn.position.set(0, -1.62, 1.8);
  scene.add(lawn);
  const lotusPool = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 40, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x0e3a52, metalness: 0.6, roughness: 0.15, emissive: 0x062838, emissiveIntensity: 0.6 }),
  );
  lotusPool.rotation.set(-Math.PI / 2, 0, 0);
  lotusPool.position.set(0, -1.6, 3.6);
  scene.add(lotusPool);

  // Reunification Palace: modernist slabs, columns, stone flower wall, roof terrace with flagpole.
  const palace = new THREE.Group();
  palace.position.set(0, -1.6, -5.5);
  const concrete = new THREE.MeshStandardMaterial({ color: CONCRETE, roughness: 0.7, metalness: 0.05, emissive: 0x2a2418, emissiveIntensity: 0.25 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(13, 0.7, 6.5), concrete);
  base.position.y = 0.35;
  palace.add(base);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(11, 2.8, 4.2), concrete);
  ground.position.y = 2.1;
  palace.add(ground);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 5.6), concrete);
  upper.position.y = 4.7;
  palace.add(upper);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.35, 6.4), concrete);
  roof.position.y = 5.7;
  palace.add(roof);
  // Hallmark "stone flower" curtain: a lattice of stone blocks shaped like burning bamboo.
  const latticeMat = new THREE.MeshStandardMaterial({ color: 0xbdb6a6, roughness: 0.85 });
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.22), latticeMat);
      block.position.set(-4.0 + c * 1.0, 1.0 + r * 0.7, 2.25);
      block.rotation.z = (c + r) % 2 ? Math.PI / 4 : 0;
      palace.add(block);
    }
  }
  // Ground-floor columns and entrance canopy.
  for (let c = 0; c < 6; c += 1) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.4, 8), concrete);
    col.position.set(-5.2 + c * 2.08, 1.35, 2.35);
    palace.add(col);
  }
  const stairs = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 1.6), concrete);
  stairs.position.set(0, 0.15, 4.2);
  palace.add(stairs);
  // Helicopter on the roof (UH-1, the 30 April 1975 symbol on the palace terrace).
  const heli = new THREE.Group();
  heli.position.set(3.5, 6.2, -1);
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.2, 4, 8), new THREE.MeshStandardMaterial({ color: 0x4f6b42, roughness: 0.7 }));
  fuselage.rotation.z = Math.PI / 2;
  heli.add(fuselage);
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 0.18), new THREE.MeshBasicMaterial({ color: 0x1b1b1b, transparent: true, opacity: 0.85 }));
  rotor.position.y = 0.3;
  heli.add(rotor);
  palace.add(heli);
  // Flagpole on the terrace, and a row of banners on the roof edge.
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 6.5, 8), new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.7, roughness: 0.3 }));
  pole.position.set(-1.6, 9.3, 0);
  palace.add(pole);
  scene.add(palace);

  // Flags: the palace flag and a row of red flags along Nguyễn Huệ boulevard.
  const starTex = starTexture();
  const palaceFlag = wavingBanner(2.8, 1.8, RED, 0xb81c17, starTex);
  palaceFlag.position.set(-0.6, 8.3, 0.2);
  palaceFlag.geometry.translate(1.4, 0, 0);
  scene.add(palaceFlag);
  const boulevardFlags: { mesh: THREE.Mesh; baseX: number; z: number }[] = [];
  for (let i = 0; i < 16; i += 1) {
    const x = -10 + i * 1.33;
    const side = i % 2 === 0 ? -1 : 1;
    const mesh = wavingBanner(1.25, 0.75, RED, 0xb81c17, starTex);
    mesh.geometry.translate(0.62, 0, 0);
    mesh.position.set(x, 2.3 + (i % 3) * 0.12, -3.2 + side * 0.4);
    scene.add(mesh);
    boulevardFlags.push({ mesh, baseX: x, z: -3.2 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 5), new THREE.MeshStandardMaterial({ color: 0x8c8c8c, metalness: 0.7 }));
    post.position.set(x, 0.3, -3.2);
    scene.add(post);
  }
  // Red-flag canopy overhead — a garland line tying the flags together.
  const garlandPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 50; i += 1) {
    const u = i / 50;
    garlandPts.push(new THREE.Vector3(-10 + u * 20.8, 3.5 + Math.sin(u * Math.PI) * 0.5, -3.2));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(garlandPts), new THREE.LineBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.55 })));

  // Searchlights sweeping from the boulevard.
  const beams: { mesh: THREE.Mesh; phase: number; origin: THREE.Vector3 }[] = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i += 1) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(2.2, 22, 16, 1, true), beamMat.clone());
    mesh.geometry.translate(0, -11, 0);
    const origin = new THREE.Vector3(-8 + i * 5.3, -1.6, 0.5);
    mesh.position.copy(origin);
    scene.add(mesh);
    beams.push({ mesh, phase: i * 1.3, origin });
  }

  // Lotus lanterns drifting on the river: petal halo + flame core that flickers.
  const lanterns: { group: THREE.Group; core: THREE.Mesh; halo: THREE.Sprite; phase: number; x: number }[] = [];
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffb7c5, emissive: 0xff6b8a, emissiveIntensity: 0.9, roughness: 0.4, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i += 1) {
    const group = new THREE.Group();
    for (let p = 0; p < 8; p += 1) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), petalMat);
      petal.scale.set(0.5, 1, 0.3);
      const a = (p / 8) * Math.PI * 2;
      petal.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18);
      petal.rotation.y = -a;
      group.add(petal);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }));
    core.position.y = 0.12;
    group.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffb36b, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1.2, 1.2, 1);
    group.add(halo);
    group.position.set(-9 + rand() * 18, -1.55, -6 + rand() * 8);
    scene.add(group);
    lanterns.push({ group, core, halo, phase: rand() * 6.28, x: group.position.x });
  }

  // Drone-style light formation: one point per drone, morphing between three shapes.
  const droneCount = 140;
  const dronePos = new Float32Array(droneCount * 3);
  const droneCol = new Float32Array(droneCount * 3);
  const shapeStar = new Float32Array(droneCount * 3);
  const shapeFlag = new Float32Array(droneCount * 3);
  const shapeDove = new Float32Array(droneCount * 3);
  const starShapeVerts: [number, number][] = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 2.4 : 1.0;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    starShapeVerts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i < droneCount; i += 1) {
    const u = i / droneCount;
    // Star: points on a jittered perimeter walk.
    const seg = Math.floor(u * 10) % 10;
    const f = (u * 10) % 1;
    const [ax, ay] = starShapeVerts[seg];
    const [bx, by] = starShapeVerts[(seg + 1) % 10];
    shapeStar[i * 3] = ax + (bx - ax) * f;
    shapeStar[i * 3 + 1] = ay + (by - ay) * f;
    shapeStar[i * 3 + 2] = 0;
    // Flag: a filled 3:2 rectangle grid.
    const col = i % 14;
    const row = Math.floor(i / 14);
    shapeFlag[i * 3] = (col / 13 - 0.5) * 3.6;
    shapeFlag[i * 3 + 1] = (row / 9.9 - 0.5) * 2.4;
    shapeFlag[i * 3 + 2] = 0;
    // Dove: body ellipse + wing arcs, sampled along a parametric curve.
    const a = u * Math.PI * 2;
    const wing = i % 2 === 0;
    shapeDove[i * 3] = wing ? Math.cos(a) * 2.1 : Math.cos(a) * 0.55;
    shapeDove[i * 3 + 1] = wing ? Math.sin(a) * 0.9 + 0.2 : Math.sin(a) * 0.45;
    shapeDove[i * 3 + 2] = 0;
    const warm = new THREE.Color(i % 3 === 0 ? RED : YELLOW);
    droneCol[i * 3] = warm.r;
    droneCol[i * 3 + 1] = warm.g;
    droneCol[i * 3 + 2] = warm.b;
    dronePos[i * 3] = shapeStar[i * 3];
    dronePos[i * 3 + 1] = shapeStar[i * 3 + 1] + 4.2;
    dronePos[i * 3 + 2] = -8;
  }
  const droneGeo = new THREE.BufferGeometry();
  droneGeo.setAttribute("position", new THREE.BufferAttribute(dronePos, 3));
  droneGeo.setAttribute("color", new THREE.BufferAttribute(droneCol, 3));
  const drones = new THREE.Points(
    droneGeo,
    new THREE.PointsMaterial({ size: 0.24, map: glow, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(drones);
  const shapes = [shapeStar, shapeFlag, shapeDove];
  const morph = { from: 0, to: 0, t: 1 };
  const flashBurst = { value: 0 };

  // Saigon River firework shells.
  const palettes = [
    [RED, YELLOW, 0xffffff],
    [YELLOW, 0xffe9a8, 0xffa94d],
    [0xff4a4a, YELLOW, WARM],
  ];
  const styles = ["peony", "willow", "ring", "double"] as const;
  let nextFirework = 0.8;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;
  let morphTimer = 0;

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: MOTION.entrance, ease: MOTION.easeEmphasized });
  const palaceIntro = gsap.fromTo(palace.position, { y: -4 }, { y: -1.6, duration: MOTION.entrance, ease: MOTION.easeEmphasized });
  fireworks.launch(-4, -6, palettes[0], "peony");

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.22) * 1.3 + pointerX * 1.35;
      camera.position.y = 2.4 + Math.cos(t * 0.3) * 0.3 + pointerY * 0.6;
      camera.position.z = 14 - entrance.value * 1.3;
      camera.lookAt(pointerX * 0.35, 1.5 + pointerY * 0.3, -2);

      // Flags wave: sync the shader uniforms with the global clock and a gust pulse.
      const gust = 0.25 + Math.sin(t * 0.45) * 0.25 + pointer.vx * 0.03;
      (palaceFlag.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
      (palaceFlag.material as THREE.ShaderMaterial).uniforms.uGust.value = gust;
      for (const f of boulevardFlags) {
        const mat = f.mesh.material as THREE.ShaderMaterial;
        mat.uniforms.uTime.value = t + f.baseX * 0.1;
        mat.uniforms.uGust.value = gust * 0.8;
        f.mesh.position.y = 2.3 + Math.sin(t * 1.3 + f.baseX) * 0.05;
      }

      // Palace lights breathe and the helicopter rotor spins.
      floodLight.intensity = 26 + Math.sin(elapsed * 0.8) * 3 + flashBurst.value * 20;
      rotor.rotation.y += dt * speed * 22;
      heli.position.x = 3.5 + Math.sin(t * 0.3) * 0.6;
      heli.rotation.y = Math.sin(t * 0.3) * 0.25;

      // Saigon River: shimmering reflection stripes scroll along the water.
      for (let i = 0; i < stripes.length; i += 1) {
        const s = stripes[i];
        s.position.x += dt * speed * (0.45 + (i % 4) * 0.08);
        if (s.position.x > 20) s.position.x = -20;
        (s.material as THREE.MeshBasicMaterial).opacity = 0.2 + (Math.sin(t * 2 + i) + 1) * 0.15;
      }

      // Searchlights sweep the sky in slow arcs.
      for (const b of beams) {
        const a = Math.sin(t * 0.45 + b.phase) * 0.75;
        const tilt = Math.sin(t * 0.3 + b.phase * 2) * 0.35;
        b.mesh.rotation.set(tilt, 0, -a);
        (b.mesh.material as THREE.MeshBasicMaterial).opacity = 0.09 + (Math.sin(t * 1.3 + b.phase) + 1) * 0.04;
      }

      // Lotus lanterns drift on the river; petals open and close, flame flickers.
      for (const l of lanterns) {
        l.group.position.x += dt * speed * 0.18;
        l.group.position.z += Math.sin(t * 0.6 + l.phase) * dt * speed * 0.05;
        l.group.position.y = -1.55 + Math.sin(t * 1.1 + l.phase) * 0.06;
        if (l.group.position.x > 10) l.group.position.x = -10;
        const bloom = 0.85 + Math.sin(t * 0.9 + l.phase) * 0.15;
        l.group.scale.set(bloom, 1, bloom);
        l.core.scale.setScalar(0.9 + Math.sin(elapsed * 12 + l.phase) * 0.15);
        l.halo.material.opacity = 0.45 + Math.sin(elapsed * 3 + l.phase) * 0.18;
      }

      // Windows across the river flicker on and off.
      for (let i = 0; i < cityWindows.length; i += 1) {
        const m = cityWindows[i].material as THREE.MeshBasicMaterial;
        m.opacity = 0.35 + Math.sin(elapsed * (0.6 + (i % 7) * 0.1) + i) * 0.35;
      }

      // Drone formation morphs between star → flag → dove on a 6 s cycle.
      morphTimer += dt * speed;
      if (morphTimer > 6) {
        morphTimer = 0;
        morph.from = morph.to;
        morph.to = (morph.to + 1) % shapes.length;
        morph.t = 0;
      }
      morph.t = Math.min(1, morph.t + dt * speed * 0.7);
      const ease = morph.t * morph.t * (3 - 2 * morph.t);
      const A = shapes[morph.from];
      const B = shapes[morph.to];
      const sway = Math.sin(t * 0.8) * 0.35 + pointerX * 0.6;
      for (let i = 0; i < droneCount; i += 1) {
        const bob = Math.sin(t * 2 + i * 0.3) * 0.05;
        dronePos[i * 3] = A[i * 3] + (B[i * 3] - A[i * 3]) * ease + sway;
        dronePos[i * 3 + 1] = A[i * 3 + 1] + (B[i * 3 + 1] - A[i * 3 + 1]) * ease + 4.2 + bob;
        dronePos[i * 3 + 2] = -8 + Math.sin(t + i) * 0.2;
      }
      droneGeo.attributes.position.needsUpdate = true;

      // Firework shells over the river with mist plume.
      mist.emit(new THREE.Vector3((rand() - 0.5) * 12, -1.5, -10), 0.8);
      mist.update(dt * speed);
      nextFirework -= dt * speed;
      if (nextFirework <= 0) {
        nextFirework = 1.7 + Math.random() * 1.2;
        fireworks.launch((Math.random() - 0.5) * 16, -4, palettes[Math.floor(Math.random() * palettes.length)], styles[Math.floor(Math.random() * styles.length)]);
      }
      fireworks.update(dt * speed);
      sparks.update(dt * speed);
      if (flashBurst.value > 0) flashBurst.value = Math.max(0, flashBurst.value - dt * 2.4);
      flashLight.intensity = flashBurst.value * 60;
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      const origin = new THREE.Vector3(nx * 7, 3.5 + ny * 3.8, -4);
      const palette = palettes[Math.floor(Math.random() * palettes.length)];
      fireworks.burstAt(origin, palette, "peony", 140);
      sparks.burst(origin, 90, [RED, YELLOW, 0xffffff], 6);
      flashLight.position.copy(origin);
      gsap.fromTo(flashBurst, { value: 1.2 }, { value: 0, duration: MOTION.base, ease: MOTION.easeStandard });
      // Kick the drone formation into the next shape immediately.
      morphTimer = 6;
    },
    resize(w, h, nextDpr) {
      camera.aspect = Math.max(w, 1) / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
    },
    dispose() {
      palaceIntro.kill();
      killSceneTweens(entrance);
      killSceneTweens(flashBurst);
      starTex.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
