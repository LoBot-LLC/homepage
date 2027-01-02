"use client";

/**
 * Halloween — a midnight-violet, pumpkin-orange & spectral-lime 3D haunt.
 *
 * Glowing full moon with halo, drifting purple mist, flickering jack-o'-lanterns
 * with carved faces, twisted trees, gravestones, a flapping bat flock, floating
 * ghosts, swirling autumn leaves and fireflies. Click triggers lightning,
 * pumpkin flares and a bat scatter.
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

const PUMPKIN = 0xff8c2b;
const VIOLET = 0xc084fc;
const LIME = 0xa3e635;
const MOON = 0xf5e6c8;

/** Draw a carved jack-o'-lantern face onto a canvas texture. */
function pumpkinFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = "#fff2b2";
  // triangular eyes
  for (const x of [36, 92]) {
    ctx.beginPath();
    ctx.moveTo(x, 38);
    ctx.lineTo(x - 14, 62);
    ctx.lineTo(x + 14, 62);
    ctx.closePath();
    ctx.fill();
  }
  // nose
  ctx.beginPath();
  ctx.moveTo(64, 62);
  ctx.lineTo(55, 78);
  ctx.lineTo(73, 78);
  ctx.closePath();
  ctx.fill();
  // jagged grin
  ctx.beginPath();
  ctx.moveTo(24, 86);
  for (let i = 0; i <= 8; i += 1) {
    const x = 24 + i * 10;
    ctx.lineTo(x, i % 2 === 0 ? 86 : 102);
  }
  ctx.lineTo(104, 86);
  ctx.lineTo(92, 114);
  ctx.lineTo(36, 114);
  ctx.closePath();
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(1031);
  const speed = reduced ? 0.45 : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x180a28, 0.026);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const faceTex = pumpkinFaceTexture();
  const sparks: SparkPool = createSparkPool(700, 0.34, glow);
  scene.add(sparks.points);

  scene.add(skyDome(0x090314, 0x2b1045, 0x7c2d12));

  scene.add(new THREE.AmbientLight(0xa47ec9, 0.65));
  const moonLight = new THREE.DirectionalLight(0xd8c2ff, 1.35);
  moonLight.position.set(-7, 10, -3);
  scene.add(moonLight);
  const strike = new THREE.DirectionalLight(0xe9d5ff, 0);
  strike.position.set(4, 12, 6);
  scene.add(strike);

  // Full moon + soft halo.
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-6.5, 7.2, -18);
  const moonBall = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 24, 18),
    new THREE.MeshBasicMaterial({ color: MOON }),
  );
  moonGroup.add(moonBall);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: 0xd8b4fe, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  halo.scale.set(11, 11, 1);
  moonGroup.add(halo);
  for (let i = 0; i < 5; i += 1) {
    const crater = new THREE.Mesh(
      new THREE.CircleGeometry(0.18 + rand() * 0.28, 10),
      new THREE.MeshBasicMaterial({ color: 0xc9b392, transparent: true, opacity: 0.45 }),
    );
    crater.position.set((rand() - 0.5) * 2.4, (rand() - 0.5) * 2.4, 2.08);
    moonGroup.add(crater);
  }
  scene.add(moonGroup);

  // Dark graveyard ground + mist layers.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.MeshStandardMaterial({ color: 0x1a1026, roughness: 0.96 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.8;
  scene.add(ground);

  const mistGeo = new THREE.PlaneGeometry(30, 30);
  const mistMat = new THREE.MeshBasicMaterial({
    color: VIOLET,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mist = new THREE.Mesh(mistGeo, mistMat);
  mist.rotation.x = -Math.PI / 2;
  mist.position.y = -1.4;
  scene.add(mist);

  // Gravestones (instanced) with subtle tilt.
  const graveCount = 14;
  const graves = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.75, 1.35, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x4a4059, roughness: 0.95 }),
    graveCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < graveCount; i += 1) {
    dummy.position.set((rand() - 0.5) * 18, -1.1, -6 - rand() * 8);
    dummy.rotation.set(0, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.18);
    dummy.scale.setScalar(0.7 + rand() * 0.5);
    dummy.updateMatrix();
    graves.setMatrixAt(i, dummy.matrix);
  }
  graves.instanceMatrix.needsUpdate = true;
  scene.add(graves);

  // Twisted bare trees swaying in the wind.
  const trees: THREE.Group[] = [];
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x24162f, roughness: 0.95 });
  for (const [x, z, s] of [
    [-7.5, -5, 1.15],
    [8, -6, 1.25],
    [4.5, -10, 0.9],
  ]) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.32, 4.2, 7), barkMat);
    trunk.position.y = 2.1;
    trunk.rotation.z = 0.08;
    tree.add(trunk);
    for (let b = 0; b < 5; b += 1) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.1, 1.9 + rand(), 6), barkMat);
      const a = (b / 5) * Math.PI * 2;
      branch.position.set(Math.cos(a) * 0.55, 3.2 + rand() * 0.8, Math.sin(a) * 0.55);
      branch.rotation.set(Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8);
      tree.add(branch);
    }
    tree.position.set(x, -1.8, z);
    tree.scale.setScalar(s);
    scene.add(tree);
    trees.push(tree);
  }

  // Jack-o'-lanterns with glowing carved faces and flickering light.
  const pumpkinMat = new THREE.MeshStandardMaterial({ color: PUMPKIN, roughness: 0.55, emissive: 0x5c1d00, emissiveIntensity: 0.45 });
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x355c1f, roughness: 0.9 });
  type Jack = { group: THREE.Group; face: THREE.Mesh; phase: number };
  const jacks: Jack[] = [];
  for (const [x, z, s] of [
    [-3.4, 0.6, 1.1],
    [3.2, 0.2, 0.95],
    [-1.0, -2.8, 0.72],
    [5.4, -3.2, 0.68],
    [-5.6, -2.2, 0.8],
  ]) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), pumpkinMat);
    body.scale.set(1.12, 0.88, 1.05);
    group.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.35, 6), stemMat);
    stem.position.y = 0.68;
    stem.rotation.z = 0.2;
    group.add(stem);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), faceMat);
    face.position.set(0, 0.04, 0.72);
    group.add(face);
    group.position.set(x, -1.15 + 0.68 * s, z);
    group.scale.setScalar(s);
    scene.add(group);
    jacks.push({ group, face, phase: rand() * 6.28 });
  }
  const jackLight = new THREE.PointLight(PUMPKIN, 22, 18, 1.7);
  jackLight.position.set(0, 0.4, 2);
  scene.add(jackLight);

  // Flapping bat flock: instanced chevron wings on spiralling paths.
  const batCount = 26;
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(0.55, 0.24);
  wingShape.lineTo(0.42, -0.12);
  wingShape.lineTo(0.22, -0.05);
  wingShape.lineTo(0, -0.2);
  wingShape.lineTo(-0.22, -0.05);
  wingShape.lineTo(-0.42, -0.12);
  wingShape.lineTo(-0.55, 0.24);
  wingShape.closePath();
  const bats = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(wingShape),
    new THREE.MeshBasicMaterial({ color: 0x12091c, side: THREE.DoubleSide }),
    batCount,
  );
  scene.add(bats);
  const batData = Array.from({ length: batCount }, (_, i) => ({
    radius: 3.5 + rand() * 7,
    height: 2.2 + rand() * 5,
    phase: (i / batCount) * Math.PI * 2 + rand() * 0.5,
    rate: 0.4 + rand() * 0.5,
    flap: 4 + rand() * 5,
  }));

  // Floating ghosts (translucent cone + head).
  const ghosts: THREE.Group[] = [];
  const ghostMat = new THREE.MeshStandardMaterial({
    color: 0xe9dcff,
    emissive: 0x9d7ad6,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.62,
    roughness: 0.6,
  });
  for (let i = 0; i < 3; i += 1) {
    const g = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.25, 12, 1, true), ghostMat);
    sheet.position.y = 0.4;
    g.add(sheet);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), ghostMat);
    head.position.y = 1.05;
    g.add(head);
    g.position.set(-5 + i * 4.5, 1.5 + i * 0.4, -4 - i * 1.5);
    scene.add(g);
    ghosts.push(g);
  }

  // Swirling fireflies / autumn leaves.
  const flyCount = 220;
  const flyPos = new Float32Array(flyCount * 3);
  const flyCol = new Float32Array(flyCount * 3);
  const flyColors = [PUMPKIN, LIME, VIOLET, 0xffd166];
  for (let i = 0; i < flyCount; i += 1) {
    flyPos[i * 3] = (rand() - 0.5) * 22;
    flyPos[i * 3 + 1] = rand() * 9 - 1;
    flyPos[i * 3 + 2] = (rand() - 0.5) * 16 - 2;
    const c = new THREE.Color(flyColors[i % flyColors.length]);
    flyCol[i * 3] = c.r;
    flyCol[i * 3 + 1] = c.g;
    flyCol[i * 3 + 2] = c.b;
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute("position", new THREE.BufferAttribute(flyPos, 3));
  flyGeo.setAttribute("color", new THREE.BufferAttribute(flyCol, 3));
  const fireflies = new THREE.Points(
    flyGeo,
    new THREE.PointsMaterial({ size: 0.24, map: glow, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(fireflies);

  const palettes = [[PUMPKIN, LIME, VIOLET], [VIOLET, 0xe9d5ff, PUMPKIN], [LIME, 0xffd166]];
  let nextSpark = 1.3;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;
  const flare = { value: 0 };
  const scatter = { value: 0 };

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: 1.5, ease: "power3.out" });
  const intro = gsap.fromTo(camera.position, { z: 18 }, { z: 14, duration: 1.6, ease: "power3.out" });

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.2) * 1.2 + pointerX * 1.3;
      camera.position.y = 2.4 + Math.cos(t * 0.26) * 0.32 + pointerY * 0.6;
      camera.lookAt(pointerX * 0.4, 1.4 + pointerY * 0.25, 0);

      moonGroup.position.y = 7.2 + Math.sin(t * 0.3) * 0.2;
      (halo.material as THREE.SpriteMaterial).opacity = 0.45 + Math.sin(elapsed * 1.2) * 0.12 + flare.value * 0.4;
      mist.position.x = Math.sin(t * 0.18) * 3;
      mistMat.opacity = 0.07 + Math.sin(t * 0.6) * 0.03;

      // Flickering carved faces.
      for (const jack of jacks) {
        jack.face.scale.setScalar(0.96 + Math.sin(elapsed * 7 + jack.phase) * 0.05 + flare.value * 0.12);
        jack.group.rotation.y = Math.sin(t * 0.5 + jack.phase) * 0.12;
      }
      jackLight.intensity = 20 + Math.sin(elapsed * 9) * 4 + Math.sin(elapsed * 17) * 2 + flare.value * 40;
      if (flare.value > 0) flare.value = Math.max(0, flare.value - dt * 2.2);

      for (let i = 0; i < trees.length; i += 1) {
        trees[i].rotation.z = Math.sin(t * 0.8 + i) * 0.035;
      }

      // Bats patrol and flap; scatter on click.
      for (let i = 0; i < batCount; i += 1) {
        const b = batData[i];
        const a = t * b.rate * (1 + scatter.value * 1.6) + b.phase;
        const r = b.radius + scatter.value * 2.5;
        dummy.position.set(Math.cos(a) * r, b.height + Math.sin(t * 1.4 + i) * 0.45, Math.sin(a) * r - 2);
        dummy.rotation.set(0, -a - Math.PI / 2, Math.sin(t * b.flap + i) * 0.25);
        dummy.scale.set(0.75 + (i % 4) * 0.12, 0.7 + Math.abs(Math.sin(t * b.flap + i)) * 0.5, 1);
        dummy.updateMatrix();
        bats.setMatrixAt(i, dummy.matrix);
      }
      bats.instanceMatrix.needsUpdate = true;
      if (scatter.value > 0) scatter.value = Math.max(0, scatter.value - dt * 0.7);

      for (let i = 0; i < ghosts.length; i += 1) {
        ghosts[i].position.y = 1.4 + i * 0.35 + Math.sin(t * 1.1 + i * 1.7) * 0.35;
        ghosts[i].position.x = -5 + i * 4.5 + Math.sin(t * 0.45 + i) * 0.8;
        ghosts[i].rotation.y = Math.sin(t * 0.7 + i) * 0.3;
      }

      const arr = flyGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < flyCount; i += 1) {
        arr[i * 3] += Math.sin(t * 0.9 + i) * dt * speed * 0.32;
        arr[i * 3 + 1] += Math.cos(t * 0.7 + i * 0.5) * dt * speed * 0.22;
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = -1;
        if (arr[i * 3 + 1] < -1) arr[i * 3 + 1] = 9;
      }
      flyGeo.attributes.position.needsUpdate = true;
      (fireflies.material as THREE.PointsMaterial).opacity = 0.7 + Math.sin(elapsed * 3) * 0.22;

      nextSpark -= dt * speed;
      if (nextSpark <= 0) {
        nextSpark = 1.2 + Math.random() * 1.4;
        sparks.burst(new THREE.Vector3((Math.random() - 0.5) * 10, 2.5 + Math.random() * 4, -3), 42, palettes[Math.floor(Math.random() * palettes.length)], 3.6);
      }
      sparks.update(dt * speed);
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      sparks.burst(new THREE.Vector3(nx * 6, 2.4 + ny * 3.5, 1), 130, [PUMPKIN, LIME, VIOLET, 0xffe9a8], 6.4);
      gsap.fromTo(flare, { value: 1.6 }, { value: 0, duration: 0.8, ease: "power2.out" });
      gsap.fromTo(scatter, { value: 1 }, { value: 0, duration: 2.2, ease: "power2.out" });
      gsap.fromTo(strike, { intensity: 4 }, { intensity: 0, duration: 0.45, ease: "power3.out" });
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
      killSceneTweens(flare);
      killSceneTweens(scatter);
      killSceneTweens(strike);
      faceTex.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
