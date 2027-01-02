"use client";

/**
 * Halloween — a Samhain-inspired night in a living, animated haunt.
 *
 * Motifs (all animated): carved jack-o'-lanterns with flickering candle glow,
 * a witch on a broomstick circling a full moon, a bubbling cauldron with green
 * vapour, a black cat with glowing eyes on the fence, a spider dangling on silk,
 * a gothic manor with flickering windows, gravestones, bare trees, drifting
 * sheet ghosts, a swarm of bats, owls, will-o'-the-wisps (Stingy Jack lore),
 * swirling leaves, rolling fog and occasional lightning.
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
  type FireworkSystem,
} from "./three-utils";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

const ORANGE = 0xff8c2b;
const AMBER = 0xffb347;
const LIME = 0xa3e635;
const PURPLE = 0x7b3fe4;
const MOON = 0xfff1c4;

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(31102031);
  const speed = reduced ? MOTION.reducedSpeed : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070410, 0.03);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks = createSparkPool(420, 0.26, glow);
  const fireworks: FireworkSystem = createFireworkSystem(600, glow);
  const cauldronSteam = createVapour(120, LIME, 1.3);
  const wisps = createVapour(60, 0x9dff8a, 1.1);
  scene.add(sparks.points, fireworks.group, cauldronSteam.points, wisps.points);

  scene.add(skyDome(0x03020a, 0x140a2c, 0x3b1a4a));

  // Full harvest moon with craters and a slow drift of cloud banks across it.
  const moon = new THREE.Group();
  moon.position.set(6.2, 7.2, -24);
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: MOON }));
  moon.add(moonDisc);
  for (const [x, y, r] of [
    [-0.8, 0.6, 0.45],
    [0.9, -0.3, 0.35],
    [0.2, 1.0, 0.25],
    [-0.4, -1.0, 0.3],
  ] as const) {
    const crater = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xe7d6a0 }));
    crater.position.set(x, y, 0.01);
    moon.add(crater);
  }
  scene.add(moon);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: ORANGE, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
  moonHalo.scale.set(16, 16, 1);
  moonHalo.position.copy(moon.position);
  scene.add(moonHalo);
  const clouds: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i += 1) {
    const cloud = new THREE.Mesh(
      new THREE.PlaneGeometry(6 + rand() * 4, 0.7 + rand() * 0.5),
      new THREE.MeshBasicMaterial({ color: 0x2a1850, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    cloud.position.set(-12 + i * 6, 5 + rand() * 2.5, -19 - rand() * 3);
    scene.add(cloud);
    clouds.push(cloud);
  }

  // Exactly four lights: moon ambient, moon key, candle glow, lightning.
  scene.add(new THREE.AmbientLight(0x6a5aa8, 0.6));
  const moonKey = new THREE.DirectionalLight(0xbfd2ff, 1.2);
  moonKey.position.set(-6, 9, -6);
  scene.add(moonKey);
  const candleLight = new THREE.PointLight(ORANGE, 24, 20, 1.7);
  candleLight.position.set(-4.5, 1.4, 2.2);
  scene.add(candleLight);
  const lightning = new THREE.PointLight(0xc9d8ff, 0, 60, 1.2);
  lightning.position.set(0, 10, -12);
  scene.add(lightning);

  // Ground with rolling fog layers.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(30, 48),
    new THREE.MeshStandardMaterial({ color: 0x120a1c, roughness: 0.96 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.6;
  scene.add(ground);
  const fogLayers: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const fog = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 3.2),
      new THREE.MeshBasicMaterial({ color: 0x4b3a72, transparent: true, opacity: 0.22 + i * 0.03, depthWrite: false }),
    );
    fog.position.set(0, -1.1 + i * 0.35, -4 - i * 2.4);
    scene.add(fog);
    fogLayers.push(fog);
  }

  // Gothic manor: tall windows that flicker, crooked spire, bats on the roof.
  const manor = new THREE.Group();
  manor.position.set(6.8, -1.6, -11);
  const stone = new THREE.MeshStandardMaterial({ color: 0x1d1530, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(6, 4.6, 3), stone);
  body.position.y = 2.3;
  manor.add(body);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7, 1.8), stone);
  tower.position.set(-3.1, 3.5, 0.2);
  manor.add(tower);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3, 4), stone);
  spire.position.set(-3.1, 8.5, 0.2);
  spire.rotation.y = Math.PI / 4;
  manor.add(spire);
  const windowMat = new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.9 });
  const windows: THREE.Mesh[] = [];
  for (const [x, y] of [
    [-1.8, 3.0],
    [-0.6, 3.0],
    [0.6, 3.0],
    [1.8, 3.0],
    [-1.8, 1.2],
    [0.6, 1.2],
    [1.8, 1.2],
    [-3.1, 5.0],
    [-3.1, 2.4],
  ]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.85), windowMat.clone());
    w.position.set(x, y, 1.52);
    if (x === -3.1) w.position.z = 0.96;
    manor.add(w);
    windows.push(w);
  }
  scene.add(manor);

  // Bare twisted trees.
  const bark = new THREE.MeshStandardMaterial({ color: 0x0d0814, roughness: 1 });
  const trees: THREE.Group[] = [];
  for (const [x, z, s] of [
    [-8, -6, 1.5],
    [-12, -9, 1.9],
    [10, -4, 1.3],
    [-4, -14, 2.1],
  ] as const) {
    const tree = new THREE.Group();
    tree.position.set(x, -1.6, z);
    tree.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.26, 3.4, 6), bark);
    trunk.position.y = 1.7;
    tree.add(trunk);
    for (let b = 0; b < 6; b += 1) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 1.6, 4), bark);
      limb.position.set(Math.cos(b * 1.3) * 0.5, 2.6 + b * 0.18, Math.sin(b * 1.3) * 0.5);
      limb.rotation.set(Math.sin(b) * 0.7, b * 0.9, Math.cos(b) * 0.6);
      tree.add(limb);
    }
    scene.add(tree);
    trees.push(tree);
  }

  // Gravestones with carved crosses and an iron fence with cobwebs.
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3a3450, roughness: 0.85 });
  for (let i = 0; i < 9; i += 1) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0 + rand() * 0.4, 0.18), stoneMat);
    g.position.set(-6 + i * 1.45 + (rand() - 0.5) * 0.4, -1.1, -2.6 - (i % 2) * 0.6);
    g.rotation.z = (rand() - 0.5) * 0.18;
    scene.add(g);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 12, 1, false, 0, Math.PI), stoneMat);
    top.rotation.z = Math.PI / 2;
    top.position.set(g.position.x, g.position.y + 0.6, g.position.z);
    scene.add(top);
  }
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x161020, metalness: 0.6, roughness: 0.5 });
  for (let i = 0; i < 22; i += 1) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 5), fenceMat);
    post.position.set(-10 + i * 0.9, -0.95, 1.4);
    scene.add(post);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(20, 0.07, 0.07), fenceMat);
  rail.position.set(0, -0.35, 1.4);
  scene.add(rail);
  const cobwebMat = new THREE.MeshBasicMaterial({ color: 0xd8d2f0, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const cobwebs: THREE.Mesh[] = [];
  for (const x of [-7.3, -2.9, 2.6]) {
    const web = new THREE.Mesh(new THREE.CircleGeometry(0.9, 10, 0, Math.PI / 2), cobwebMat);
    web.position.set(x, 0.5, 1.45);
    web.rotation.z = -Math.PI / 4;
    scene.add(web);
    cobwebs.push(web);
  }

  // Jack-o'-lanterns with carved faces, candle flicker and bobbing.
  const pumpkinMat = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.6, emissive: 0xff5a00, emissiveIntensity: 0.55 });
  const faceMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  const pumpkins: { group: THREE.Group; face: THREE.Mesh; phase: number; bob: number }[] = [];
  for (const [x, z, s] of [
    [-3.8, 2.2, 0.72],
    [-2.3, 3.4, 0.56],
    [3.6, 2.6, 0.62],
    [-6.6, 1.6, 0.5],
  ] as const) {
    const group = new THREE.Group();
    group.position.set(x, -1.2, z);
    group.scale.setScalar(s);
    const bodyP = new THREE.Mesh(new THREE.SphereGeometry(0.82, 20, 14), pumpkinMat);
    bodyP.scale.set(1.15, 0.9, 1.15);
    group.add(bodyP);
    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.03, 4, 24), pumpkinMat);
      rib.rotation.y = (r / 5) * Math.PI;
      rib.scale.set(1.15, 0.9, 1.15);
      group.add(rib);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.35, 6), bark);
    stem.position.y = 0.9;
    group.add(stem);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), faceMat);
    face.position.set(0, 0.05, 0.9);
    group.add(face);
    for (const ex of [-0.28, 0.28]) {
      const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.2), new THREE.MeshBasicMaterial({ color: 0x120500 }));
      eye.position.set(ex, 0.16, 0.92);
      group.add(eye);
    }
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: 0x120500 }));
    mouth.position.set(0, -0.14, 0.92);
    group.add(mouth);
    scene.add(group);
    pumpkins.push({ group, face, phase: rand() * 6.28, bob: 0.9 + rand() * 0.4 });
  }

  // Bubbling cauldron on a fire, with green glow and rising steam.
  const cauldron = new THREE.Group();
  cauldron.position.set(-1.3, -1.2, 0.8);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.7), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, metalness: 0.7, roughness: 0.45 }));
  cauldron.add(pot);
  const brew = new THREE.Mesh(new THREE.CircleGeometry(0.82, 24), new THREE.MeshStandardMaterial({ color: LIME, emissive: LIME, emissiveIntensity: 1.2 }));
  brew.rotation.x = -Math.PI / 2;
  brew.position.y = 0.55;
  cauldron.add(brew);
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xff7a00, transparent: true, opacity: 0.9 });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 7), fireMat);
  fire.position.y = -0.9;
  cauldron.add(fire);
  scene.add(cauldron);
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.12 + rand() * 0.08, 8, 6), new THREE.MeshBasicMaterial({ color: LIME }));
    b.position.set(-1.3 + (rand() - 0.5) * 0.9, -1.2 + 0.6, 0.8);
    scene.add(b);
    bubbles.push(b);
  }

  // Witch on a broomstick circling the moon.
  const witch = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x1c0f2e, roughness: 0.8 }));
  robe.position.y = -0.2;
  witch.add(robe);
  const witchHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8fd16b, roughness: 0.6 }));
  witchHead.position.y = 0.5;
  witch.add(witchHead);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x0c0612, roughness: 0.9 }));
  hat.position.y = 0.95;
  witch.add(hat);
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 20), new THREE.MeshStandardMaterial({ color: 0x0c0612 }));
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 0.6;
  witch.add(hatBrim);
  const broom = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x6b4a2a }));
  handle.rotation.z = Math.PI / 2;
  broom.add(handle);
  const straw = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xd9a441 }));
  straw.rotation.z = -Math.PI / 2;
  straw.position.x = -1.45;
  broom.add(straw);
  broom.position.set(0, -0.5, 0);
  witch.add(broom);
  const witchGroup = new THREE.Group();
  witchGroup.add(witch);
  scene.add(witchGroup);
  const witchTrail = createSparkPool(120, 0.2, glow);
  scene.add(witchTrail.points);

  // Black cat on the fence with glowing eyes and a swishing tail.
  const cat = new THREE.Group();
  cat.position.set(4.3, -0.05, 1.45);
  const catMat = new THREE.MeshStandardMaterial({ color: 0x050308, roughness: 0.9 });
  const catBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 8), catMat);
  catBody.rotation.z = Math.PI / 2;
  cat.add(catBody);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), catMat);
  catHead.position.set(0.5, 0.18, 0);
  cat.add(catHead);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), catMat);
    ear.position.set(0.5 + s * 0.1, 0.38, 0);
    cat.add(ear);
  }
  const catEyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), new THREE.MeshBasicMaterial({ color: LIME }));
    eye.position.set(0.66, 0.2, s * 0.08);
    cat.add(eye);
    catEyes.push(eye);
  }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 5), catMat);
  tail.position.set(-0.55, 0.35, 0);
  tail.geometry.translate(0, 0.35, 0);
  cat.add(tail);
  scene.add(cat);

  // Dangling spider on a silk thread in the foreground right.
  const spider = new THREE.Group();
  spider.position.set(2.2, 3.6, 2.2);
  const silk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 5, 4), new THREE.MeshBasicMaterial({ color: 0xe8e2ff, transparent: true, opacity: 0.6 }));
  silk.position.y = 2.5;
  spider.add(silk);
  const spiderBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0b0710, roughness: 0.6 }));
  spider.add(spiderBody);
  const legs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.6, 4), new THREE.MeshStandardMaterial({ color: 0x140c1c }));
    leg.rotation.z = (i < 4 ? 1 : -1) * (0.9 + (i % 4) * 0.2);
    leg.rotation.y = (i / 8) * Math.PI * 2;
    leg.position.y = -0.04;
    spider.add(leg);
    legs.push(leg);
  }
  scene.add(spider);

  // Swarm of bats: instanced wings flapping with individual phases.
  const batCount = 26;
  const bats = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.16, 0.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x090509, roughness: 0.9, side: THREE.DoubleSide }),
    batCount,
  );
  scene.add(bats);
  const batData = Array.from({ length: batCount }, () => ({
    r: 4 + rand() * 9,
    a: rand() * Math.PI * 2,
    y: 1 + rand() * 6,
    speed: 0.35 + rand() * 0.45,
    phase: rand() * 6.28,
  }));
  const dummy = new THREE.Object3D();

  // Sheet ghosts drifting over the graves.
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xe6e2ff, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const ghosts: { group: THREE.Group; phase: number; radius: number }[] = [];
  for (let i = 0; i < 4; i += 1) {
    const g = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 10, 1, true), ghostMat);
    sheet.position.y = 0.2;
    g.add(sheet);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.CircleGeometry(0.06, 6), new THREE.MeshBasicMaterial({ color: 0x0a0414 }));
      eye.position.set(s * 0.12, 0.45, 0.35);
      g.add(eye);
    }
    scene.add(g);
    ghosts.push({ group: g, phase: i * 1.7, radius: 3 + i * 0.9 });
  }

  // Owl on the gravestone / tree, with blinking eyes.
  const owl = new THREE.Group();
  owl.position.set(-8.6, -0.6, -6.4);
  const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.9 }));
  owlBody.scale.set(1, 1.2, 0.9);
  owl.add(owlBody);
  const owlEyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: AMBER }));
    eye.position.set(s * 0.11, 0.22, 0.26);
    owl.add(eye);
    owlEyes.push(eye);
  }
  scene.add(owl);

  // Will-o'-the-wisps drifting over the graveyard (Stingy Jack lore).
  const wispData = Array.from({ length: 7 }, () => ({
    x: (rand() - 0.5) * 16,
    y: rand() * 4 - 0.5,
    z: -3 - rand() * 6,
    phase: rand() * 6.28,
  }));

  // Falling leaves swirl in a vortex.
  const leafCount = 70;
  const leafPos = new Float32Array(leafCount * 3);
  for (let i = 0; i < leafCount; i += 1) {
    leafPos[i * 3] = (rand() - 0.5) * 18;
    leafPos[i * 3 + 1] = rand() * 9 - 1.5;
    leafPos[i * 3 + 2] = (rand() - 0.5) * 12 + 1;
  }
  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute("position", new THREE.BufferAttribute(leafPos, 3));
  const leaves = new THREE.Points(
    leafGeo,
    new THREE.PointsMaterial({ color: ORANGE, map: glow, size: 0.2, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(leaves);

  const palettes = [
    [ORANGE, AMBER, 0xffd166],
    [LIME, 0x6bff9e, PURPLE],
    [PURPLE, 0xff4fa3, ORANGE],
  ];
  const styles = ["peony", "willow", "ring", "double"] as const;
  let nextFirework = 1.2;
  let nextBat = 7;
  let nextBolt = 5;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;
  const boltFlash = { value: 0 };
  const batScatter = { value: 0 };
  const witchDive = { value: 0 };

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: MOTION.entrance, ease: MOTION.easeEmphasized });
  const moonIntro = gsap.fromTo(moon.position, { y: 2 }, { y: 7.2, duration: MOTION.entrance * 1.4, ease: MOTION.easeStandard });

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.2) * 1.2 + pointerX * 1.35;
      camera.position.y = 2.2 + Math.cos(t * 0.27) * 0.3 + pointerY * 0.6;
      camera.position.z = 14 - entrance.value * 1.3;
      camera.lookAt(pointerX * 0.4, 1.3 + pointerY * 0.3, 0);

      // Moon drift + halo breathing; clouds slide across its face.
      moonHalo.material.opacity = 0.38 + Math.sin(elapsed * 0.9) * 0.08;
      moon.rotation.z = Math.sin(t * 0.12) * 0.05;
      for (let i = 0; i < clouds.length; i += 1) {
        clouds[i].position.x += dt * speed * (0.45 + i * 0.08);
        if (clouds[i].position.x > 14) clouds[i].position.x = -14;
      }

      // Fog rolls sideways at different speeds.
      for (let i = 0; i < fogLayers.length; i += 1) {
        fogLayers[i].position.x = Math.sin(t * (0.18 + i * 0.07) + i) * 1.6;
      }

      // Manor windows flicker independently; the tower window is a candle.
      for (let i = 0; i < windows.length; i += 1) {
        const mat = windows[i].material as THREE.MeshBasicMaterial;
        mat.opacity = 0.55 + Math.sin(elapsed * (2 + i * 0.7) + i * 2.1) * 0.35 + (Math.sin(elapsed * 17 + i) > 0.985 ? -0.5 : 0);
      }

      // Trees sway gently in the wind.
      for (let i = 0; i < trees.length; i += 1) {
        trees[i].rotation.z = Math.sin(t * 0.9 + i * 1.4) * 0.025 + pointer.vx * 0.01;
      }

      // Pumpkins bob and flicker their candle glow.
      for (const p of pumpkins) {
        p.group.position.y = -1.2 + Math.sin(t * p.bob + p.phase) * 0.06;
        p.group.rotation.z = Math.sin(t * 0.8 + p.phase) * 0.03;
        (p.face.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.78 + Math.sin(elapsed * 9 + p.phase) * 0.06, 0.45 + Math.sin(elapsed * 6 + p.phase) * 0.05);
      }
      candleLight.intensity = 24 + Math.sin(elapsed * 7.3) * 3 + Math.sin(elapsed * 2.1) * 4;
      fireMat.opacity = 0.75 + Math.sin(elapsed * 14) * 0.15;
      fire.scale.y = 0.9 + Math.sin(elapsed * 11) * 0.12;

      // Cauldron: bubbles rise, pop and respawn; steam plume continuously.
      brew.material.emissiveIntensity = 1 + Math.sin(elapsed * 3.2) * 0.3;
      for (let i = 0; i < bubbles.length; i += 1) {
        const b = bubbles[i];
        b.position.y += dt * speed * (0.55 + (i % 3) * 0.2);
        b.scale.setScalar(1 + Math.sin(elapsed * 4 + i) * 0.2);
        if (b.position.y > -0.2) {
          b.position.y = -0.62;
          b.position.x = -1.3 + (rand() - 0.5) * 0.9;
        }
      }
      cauldronSteam.emit(new THREE.Vector3(-1.3, -0.4, 0.8), 0.7);
      cauldronSteam.update(dt * speed);

      // Will-o'-the-wisps with green-blue halos weaving through the graves.
      for (let i = 0; i < wispData.length; i += 1) {
        const w = wispData[i];
        const a = t * 0.5 + w.phase;
        if (i === 0) wisps.emit(new THREE.Vector3(w.x + Math.cos(a) * 1.4, w.y + Math.sin(a * 1.3) * 0.6, w.z), 0.25);
      }
      wisps.update(dt * speed);

      // Witch flight: big circle around the moon with a dive-and-loop on click.
      const orbit = t * 0.42 + witchDive.value * 1.4;
      const wx = 4.8 * Math.cos(orbit) + moon.position.x * 0.15 - 0.6;
      const wy = 4.2 + Math.sin(orbit * 2) * 0.8 - witchDive.value * 2.5;
      const wz = -8 + Math.sin(orbit) * 2.5;
      witchGroup.position.set(wx, wy, wz);
      witchGroup.rotation.y = -orbit + Math.PI / 2;
      witchGroup.rotation.z = Math.sin(t * 1.9) * 0.14 - 0.1;
      broom.rotation.z = Math.sin(t * 3.4) * 0.05;
      if (witchDive.value > 0) witchDive.value = Math.max(0, witchDive.value - dt * 0.6);
      if (Math.random() < dt * 30) {
        witchTrail.burst(new THREE.Vector3(wx, wy - 0.2, wz), 1, [PURPLE, LIME, 0xc9a7ff], 0.6);
      }
      witchTrail.update(dt * speed);

      // Black cat: tail swish, ear twitch, glowing-eye blink.
      tail.rotation.z = Math.sin(t * 2.2) * 0.45;
      cat.rotation.y = Math.sin(t * 0.6) * 0.18 + pointerX * 0.3;
      const catBlink = Math.sin(elapsed * 1.7) > 0.96 ? 0.1 : 1;
      for (const eye of catEyes) eye.scale.y = catBlink;
      catEyes.forEach((eye) => (eye.material as THREE.MeshBasicMaterial).color.setRGB(0.6 + Math.sin(elapsed * 3) * 0.4, 1, 0.3));

      // Spider descends and rises on its silk, legs scuttle.
      spider.position.y = 3.6 + Math.sin(t * 0.7) * 0.9;
      spider.rotation.y = Math.sin(t * 0.5) * 0.3;
      for (let i = 0; i < legs.length; i += 1) legs[i].rotation.x = Math.sin(t * 6 + i) * 0.18;

      // Owl head-turns and blinks.
      owl.rotation.y = Math.sin(t * 0.8) * 0.6;
      const owlBlink = Math.sin(elapsed * 2.3) > 0.97 ? 0.1 : 1;
      for (const eye of owlEyes) eye.scale.y = owlBlink;

      // Bats wheel around the moon with wing flap scale; scatter on a timer and on click.
      for (let i = 0; i < batCount; i += 1) {
        const b = batData[i];
        const sc = batScatter.value * (i % 2 ? 2.5 : -1.2);
        const a = b.a + t * b.speed * 0.45 + sc * 0.2;
        dummy.position.set(Math.cos(a) * (b.r + sc) + moon.position.x * 0.1, b.y + Math.sin(t * 1.3 + b.phase) * 0.5 + sc * 0.4, Math.sin(a) * 3 - 6);
        dummy.rotation.set(0, -a + Math.PI / 2, Math.sin(t * 12 + b.phase) * 0.9);
        const flap = 0.5 + Math.abs(Math.sin(t * 14 + b.phase)) * 0.6;
        dummy.scale.set(flap, 1, 0.4);
        dummy.updateMatrix();
        bats.setMatrixAt(i, dummy.matrix);
      }
      bats.instanceMatrix.needsUpdate = true;
      if (batScatter.value > 0) batScatter.value = Math.max(0, batScatter.value - dt * 0.35);

      // Ghosts float in wavy figure-eight paths and fade in and out.
      for (const g of ghosts) {
        const a = t * 0.3 + g.phase;
        g.group.position.set(Math.cos(a) * g.radius - 2.5, -0.2 + Math.sin(a * 2) * 0.9, -5 + Math.sin(a) * 2);
        g.group.rotation.y = -a;
        (g.group.children[0] as THREE.Mesh).scale.x = 1 + Math.sin(t * 2 + g.phase) * 0.15;
      }
      ghostMat.opacity = 0.32 + Math.sin(elapsed * 0.8) * 0.12;

      // Leaves spin in a vortex around the cauldron and fall.
      const arr = leafGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < leafCount; i += 1) {
        const x = arr[i * 3];
        const z = arr[i * 3 + 2] - 1;
        const swirl = 0.35 * dt * speed;
        arr[i * 3] = x + (-z) * swirl * 0.6 + Math.sin(t + i) * dt * speed * 0.25;
        arr[i * 3 + 2] = arr[i * 3 + 2] + x * swirl * 0.2;
        arr[i * 3 + 1] -= dt * speed * (0.35 + (i % 4) * 0.1);
        if (arr[i * 3 + 1] < -1.8) {
          arr[i * 3 + 1] = 8.5;
          arr[i * 3] = (rand() - 0.5) * 18;
        }
      }
      leafGeo.attributes.position.needsUpdate = true;

      // Lightning: random strikes lighting up the manor and clouds briefly.
      nextBolt -= dt * speed;
      if (nextBolt <= 0) {
        nextBolt = 5 + Math.random() * 7;
        boltFlash.value = 1;
      }
      if (boltFlash.value > 0) boltFlash.value = Math.max(0, boltFlash.value - dt * 3.2);
      lightning.intensity = boltFlash.value * 70;
      moonKey.intensity = 1.2 + boltFlash.value * 0.9;

      // Fireworks: ghostly purple/green bursts over the graveyard.
      nextFirework -= dt * speed;
      if (nextFirework <= 0) {
        nextFirework = 2.5 + Math.random() * 2.5;
        fireworks.launch((Math.random() - 0.5) * 14, -4, palettes[Math.floor(Math.random() * palettes.length)], styles[Math.floor(Math.random() * styles.length)]);
      }
      fireworks.update(dt * speed);
      sparks.update(dt * speed);

      // Periodic bat scatter.
      nextBat -= dt * speed;
      if (nextBat <= 0) {
        nextBat = 9 + Math.random() * 4;
        batScatter.value = 1;
      }
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      const origin = new THREE.Vector3(nx * 6.5, 2.4 + ny * 3.6, 0.5);
      const palette = palettes[Math.floor(Math.random() * palettes.length)];
      fireworks.burstAt(origin, palette, "ring", 130);
      sparks.burst(origin, 70, [LIME, PURPLE, ORANGE], 5.8);
      gsap.fromTo(boltFlash, { value: 0.7 }, { value: 0, duration: MOTION.base, ease: MOTION.easeStandard });
      gsap.fromTo(batScatter, { value: 1 }, { value: 0, duration: MOTION.slow * 1.4, ease: MOTION.easeStandard });
      gsap.fromTo(witchDive, { value: 1 }, { value: 0, duration: MOTION.slow, ease: MOTION.easeStandard });
      for (let i = 0; i < 6; i += 1) wisps.emit(origin.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0, 0)), 0.4);
    },
    resize(w, h, nextDpr) {
      camera.aspect = Math.max(w, 1) / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
    },
    dispose() {
      moonIntro.kill();
      killSceneTweens(entrance);
      killSceneTweens(boltFlash);
      killSceneTweens(batScatter);
      killSceneTweens(witchDive);
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
