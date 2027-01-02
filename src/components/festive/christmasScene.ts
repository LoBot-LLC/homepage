"use client";

/**
 * Christmas Day — an evergreen, snowfall & candlelit 3D winter scene.
 *
 * Snow ground, a layered tree with instanced ornaments and twinkling fairy
 * lights, a rotating star topper, a wobbling snowman with scarf/hat, striped
 * candy canes, breathing lampposts, a berry wreath, a banking sleigh on an oval
 * flight path, and falling snow. Pointer parallax + click sparkle bursts.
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
  starShape,
  type SparkPool,
} from "./three-utils";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

const SNOW = 0xf4fbf7;
const GOLD = 0xf2d58b;
const HOLLY = 0xc63d3d;
const PINE = 0x0f4a36;

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(1225);
  const speed = reduced ? 0.45 : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a231b, 0.022);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks: SparkPool = createSparkPool(700, 0.32, glow);
  scene.add(sparks.points);

  scene.add(skyDome(0x03110d, 0x104233, 0x6bb899));

  scene.add(new THREE.AmbientLight(0xd8f4e6, 0.8));
  const moon = new THREE.DirectionalLight(0xe8f8ee, 1.7);
  moon.position.set(-6, 11, 6);
  scene.add(moon);
  const warmLight = new THREE.PointLight(0xffcb7d, 32, 24, 1.6);
  warmLight.position.set(1.5, 4.5, 2.5);
  scene.add(warmLight);

  // Undulating snow ground.
  const groundGeo = new THREE.PlaneGeometry(46, 46, 28, 28);
  const pos = groundGeo.attributes.position.array as Float32Array;
  for (let i = 0; i < pos.length; i += 3) {
    pos[i + 2] = Math.sin(pos[i] * 0.45) * Math.cos(pos[i + 1] * 0.4) * 0.28;
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({ color: 0xdcefe6, roughness: 0.85, metalness: 0.05 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.8;
  scene.add(ground);

  // Layered Christmas tree.
  const tree = new THREE.Group();
  tree.position.set(1.4, -1.8, -2.2);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.4, 1.1, 9),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }),
  );
  trunk.position.y = 0.55;
  tree.add(trunk);
  const foliageMat = new THREE.MeshStandardMaterial({ color: PINE, roughness: 0.8, flatShading: true });
  const tiers: { y: number; r: number; h: number }[] = [
    { y: 1.5, r: 2.25, h: 2.3 },
    { y: 2.9, r: 1.8, h: 2.1 },
    { y: 4.15, r: 1.3, h: 1.9 },
    { y: 5.15, r: 0.82, h: 1.5 },
  ];
  for (const tier of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 9), foliageMat);
    cone.position.y = tier.y;
    tree.add(cone);
    // Snow cap on each bough.
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r * 0.82, tier.h * 0.3, 9),
      new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.9, flatShading: true }),
    );
    cap.position.y = tier.y + tier.h * 0.34;
    tree.add(cap);
  }

  // Instanced ornaments around the tree.
  const ornamentCount = 48;
  const ornaments = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.75, roughness: 0.22, emissive: 0x33240e, emissiveIntensity: 0.3 }),
    ornamentCount,
  );
  const dummy = new THREE.Object3D();
  const ornamentColors = [HOLLY, GOLD, SNOW, 0x2dd4bf, 0xff8a65];
  for (let i = 0; i < ornamentCount; i += 1) {
    const tier = tiers[i % tiers.length];
    const angle = i * 2.39996;
    const y = tier.y - tier.h * 0.36 + rand() * tier.h * 0.55;
    const r = tier.r * (1 - (y - (tier.y - tier.h / 2)) / tier.h) * 0.95;
    dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    dummy.scale.setScalar(0.75 + rand() * 0.6);
    dummy.updateMatrix();
    ornaments.setMatrixAt(i, dummy.matrix);
    ornaments.setColorAt(i, new THREE.Color(ornamentColors[i % ornamentColors.length]));
  }
  ornaments.instanceMatrix.needsUpdate = true;
  if (ornaments.instanceColor) ornaments.instanceColor.needsUpdate = true;
  tree.add(ornaments);

  // Twinkling fairy lights wrapped up the tree.
  const lightCount = 120;
  const lightPos = new Float32Array(lightCount * 3);
  const lightCol = new Float32Array(lightCount * 3);
  const lightColors = [GOLD, SNOW, 0xffb36b, 0x9ae6b4];
  for (let i = 0; i < lightCount; i += 1) {
    const u = i / lightCount;
    const angle = u * Math.PI * 14;
    const y = 0.7 + u * 5.1;
    const r = Math.max(0.35, (5.9 - y) * 0.37);
    lightPos[i * 3] = Math.cos(angle) * r;
    lightPos[i * 3 + 1] = y;
    lightPos[i * 3 + 2] = Math.sin(angle) * r;
    const c = new THREE.Color(lightColors[i % lightColors.length]);
    lightCol[i * 3] = c.r;
    lightCol[i * 3 + 1] = c.g;
    lightCol[i * 3 + 2] = c.b;
  }
  const lightGeo = new THREE.BufferGeometry();
  lightGeo.setAttribute("position", new THREE.BufferAttribute(lightPos, 3));
  lightGeo.setAttribute("color", new THREE.BufferAttribute(lightCol, 3));
  const fairyLights = new THREE.Points(
    lightGeo,
    new THREE.PointsMaterial({ size: 0.28, map: glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  tree.add(fairyLights);

  // Rotating star topper.
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape(0.55, 0.24), { depth: 0.12, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 1.4, metalness: 0.8, roughness: 0.2 }),
  );
  star.position.y = 6.2;
  tree.add(star);
  scene.add(tree);

  // Snowman: three spheres, carrot nose, coal eyes, top hat, red scarf, twig arms.
  const snowman = new THREE.Group();
  snowman.position.set(-3.1, -1.8, 1.1);
  const snowMat = new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.92 });
  for (const [y, r] of [
    [0.7, 0.85],
    [1.85, 0.62],
    [2.75, 0.44],
  ]) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), snowMat);
    ball.position.y = y;
    snowman.add(ball);
  }
  const carrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0xff7b29, roughness: 0.7 }),
  );
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 2.74, 0.47);
  snowman.add(carrot);
  const coal = new THREE.MeshStandardMaterial({ color: 0x14211e, roughness: 0.8 });
  for (const x of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), coal);
    eye.position.set(x, 2.86, 0.39);
    snowman.add(eye);
  }
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x101b18, roughness: 0.85 });
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.5, 12), hatMat);
  hat.position.y = 3.3;
  snowman.add(hat);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 14), hatMat);
  brim.position.y = 3.07;
  snowman.add(brim);
  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.11, 8, 18),
    new THREE.MeshStandardMaterial({ color: HOLLY, roughness: 0.8 }),
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 2.32;
  snowman.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.06), scarf.material);
  scarfTail.position.set(0.34, 1.98, 0.3);
  snowman.add(scarfTail);
  const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.05, 6), twigMat);
    arm.position.set(side * 0.85, 1.95, 0);
    arm.rotation.z = side * -1.05;
    snowman.add(arm);
  }
  scene.add(snowman);

  // Striped candy canes using a procedural canvas stripe texture.
  const stripeCanvas = document.createElement("canvas");
  stripeCanvas.width = 32;
  stripeCanvas.height = 64;
  const sctx = stripeCanvas.getContext("2d")!;
  sctx.fillStyle = "#f4fbf7";
  sctx.fillRect(0, 0, 32, 64);
  sctx.fillStyle = "#c63d3d";
  for (let y = 0; y < 64; y += 16) sctx.fillRect(0, y, 32, 8);
  const stripeTex = new THREE.CanvasTexture(stripeCanvas);
  stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping;
  stripeTex.repeat.set(1, 4);
  const caneMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.35 });
  const candyCanes: THREE.Group[] = [];
  for (const [x, z, s] of [
    [-5.4, -1.2, 1],
    [5.2, -1.8, 0.9],
    [-1.2, -4.5, 0.75],
  ]) {
    const cane = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 10), caneMat);
    stem.position.y = 0.95;
    cane.add(stem);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.11, 8, 14, Math.PI), caneMat);
    hook.position.set(0.3, 1.9, 0);
    cane.add(hook);
    cane.position.set(x, -1.8, z);
    cane.scale.setScalar(s);
    scene.add(cane);
    candyCanes.push(cane);
  }

  // Lampposts with shared breathing light.
  const postMat = new THREE.MeshStandardMaterial({ color: 0x172923, metalness: 0.7, roughness: 0.4 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: GOLD, emissive: 0xffcf7d, emissiveIntensity: 1.6 });
  for (const x of [-6.2, 6.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.8, 8), postMat);
    post.position.set(x, 0.1, -3.2);
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbMat);
    bulb.position.set(x, 2.1, -3.2);
    scene.add(bulb);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.35, 8), postMat);
    cap.position.set(x, 2.45, -3.2);
    scene.add(cap);
  }

  // Berry wreath gently turning in the foreground.
  const wreath = new THREE.Group();
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.16, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0x1d6b4a, roughness: 0.85 }),
  );
  wreath.add(wreathRing);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), new THREE.MeshStandardMaterial({ color: HOLLY, emissive: 0x611010, emissiveIntensity: 0.5 }));
    berry.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0.14);
    wreath.add(berry);
  }
  wreath.position.set(5.3, 2.8, -1.2);
  scene.add(wreath);

  // Sleigh flying an oval path with banking.
  const sleigh = new THREE.Group();
  const sleighMat = new THREE.MeshStandardMaterial({ color: HOLLY, metalness: 0.4, roughness: 0.4 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.38, 0.52), sleighMat);
  sleigh.add(hull);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.52), sleighMat);
  back.position.set(-0.45, 0.3, 0);
  sleigh.add(back);
  for (const z of [-0.24, 0.24]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.9, roughness: 0.2 }));
    runner.position.set(0, -0.26, z);
    sleigh.add(runner);
  }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 }));
  sack.position.set(-0.12, 0.34, 0);
  sleigh.add(sack);
  scene.add(sleigh);

  // Falling snow, layered depth.
  const snowCount = 850;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeed = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i += 1) {
    snowPos[i * 3] = (rand() - 0.5) * 28;
    snowPos[i * 3 + 1] = rand() * 13 - 2;
    snowPos[i * 3 + 2] = (rand() - 0.5) * 20 - 2;
    snowSpeed[i] = 0.5 + rand() * 1.4;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: SNOW, map: glow, size: 0.19, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  scene.add(snowPoints);

  const palettes = [[SNOW, GOLD, 0x9ae6b4], [GOLD, 0xffd8a8, HOLLY], [SNOW, 0xa7e8c4]];
  let nextSparkle = 1.0;
  let pointerX = 0;
  let pointerY = 0;
  let t = 0;
  const ornamentPulse = { value: 0 };

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: 1.5, ease: "power3.out" });
  const intro = gsap.fromTo(tree.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: 1, y: 1, z: 1, duration: 1.5, ease: "elastic.out(1, 0.6)" });

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.22) * 1.1 + pointerX * 1.3;
      camera.position.y = 2.5 + Math.cos(t * 0.28) * 0.3 + pointerY * 0.6;
      camera.position.z = 14 - entrance.value * 1.0;
      camera.lookAt(pointerX * 0.4, 1.5 + pointerY * 0.25, 0);

      // Tree breathes, star spins, fairy lights twinkle.
      tree.rotation.y = Math.sin(t * 0.25) * 0.08;
      star.rotation.y += dt * speed * 1.1;
      star.material.emissiveIntensity = 1.2 + Math.sin(elapsed * 3) * 0.45 + ornamentPulse.value;
      (fairyLights.material as THREE.PointsMaterial).opacity = 0.72 + Math.sin(elapsed * 2.6) * 0.2;
      ornaments.rotation.y = Math.sin(t * 0.4) * 0.04;
      warmLight.intensity = 28 + Math.sin(elapsed * 1.8) * 7 + ornamentPulse.value * 22;
      bulbMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 1.8) * 0.4;
      if (ornamentPulse.value > 0) ornamentPulse.value = Math.max(0, ornamentPulse.value - dt * 1.8);

      // Snowman wobble + scarf flutter.
      snowman.rotation.z = Math.sin(t * 1.1) * 0.055 + pointer.vx * 0.03;
      scarfTail.rotation.z = Math.sin(t * 2.4) * 0.24;
      wreath.rotation.z = Math.sin(t * 0.65) * 0.2;
      for (let i = 0; i < candyCanes.length; i += 1) {
        candyCanes[i].rotation.z = Math.sin(t * 1.2 + i) * 0.04;
      }

      // Sleigh oval flight with banking.
      const a = t * 0.45;
      sleigh.position.set(Math.cos(a) * 7.2, 4.4 + Math.sin(a * 2) * 0.55, Math.sin(a) * 3.2 - 2);
      sleigh.rotation.y = -a - Math.PI / 2;
      sleigh.rotation.z = Math.sin(a) * 0.22;

      // Snowfall wraps around.
      const arr = snowGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < snowCount; i += 1) {
        arr[i * 3 + 1] -= dt * speed * snowSpeed[i];
        arr[i * 3] += Math.sin(t * 0.8 + i * 0.3) * dt * speed * 0.25 + pointerX * dt * 0.35;
        if (arr[i * 3 + 1] < -2) {
          arr[i * 3 + 1] = 11;
          arr[i * 3] = (rand() - 0.5) * 28;
        }
      }
      snowGeo.attributes.position.needsUpdate = true;

      nextSparkle -= dt * speed;
      if (nextSparkle <= 0) {
        nextSparkle = 1.1 + Math.random() * 1.2;
        sparks.burst(new THREE.Vector3((Math.random() - 0.5) * 8, 3.5 + Math.random() * 3, -2), 42, palettes[Math.floor(Math.random() * palettes.length)], 3.2);
      }
      sparks.update(dt * speed);
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      sparks.burst(new THREE.Vector3(nx * 6, 2.5 + ny * 3.5, 1.5), 120, [SNOW, GOLD, 0xffd8a8, 0x9ae6b4], 5.5);
      gsap.fromTo(ornamentPulse, { value: 1.5 }, { value: 0, duration: 0.7, ease: "power2.out" });
      gsap.fromTo(snowman.rotation, { z: snowman.rotation.z + 0.18 }, { z: 0, duration: 1.4, ease: "elastic.out(1, 0.4)" });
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
      killSceneTweens(ornamentPulse);
      killSceneTweens(snowman.rotation);
      stripeTex.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
