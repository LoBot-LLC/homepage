"use client";

/**
 * Chinese New Year — a dense, continuously alive lacquer-red & gold 3D festival.
 *
 * Cultural motifs (all animated): an articulated dragon dance chasing a glowing
 * pearl, a bobbling lion-dance head with blinking eyes and a lettuce offering,
 * a paifang gate bearing upside-down 福 (fortune arrived) and spring couplets,
 * ribbed silk lanterns on catenary strings, rising Kongming sky lanterns,
 * plum blossom branches with falling petals, koi circling a rippling pond,
 * gold sycee ingots and hóngbāo (red envelope) packets, exploding firecracker strings with
 * smoke, spinning gold coins, and multi-stage firework rockets with trails.
 */
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import {
  MOTION,
  calligraphyTexture,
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

const GOLD = 0xffd166;
const BRIGHT_GOLD = 0xffe9a8;
const RED = 0xc81d2b;
const ORANGE = 0xff8a3d;
const PEARL = 0xfff6d8;

export function createScene(canvas: HTMLCanvasElement, config: SceneConfig): FestiveSceneHandle {
  const { width, height, dpr, reduced, entrance } = config;
  const rand = seeded(20260217);
  const speed = reduced ? MOTION.reducedSpeed : 1;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x23060a, 0.018);
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height, dpr);
  const glow = glowTexture();
  const sparks = createSparkPool(700, 0.32, glow);
  const fireworks: FireworkSystem = createFireworkSystem(1900, glow);
  const crackerSmoke = createVapour(110, 0xffcf9e, 1.0);
  scene.add(sparks.points, fireworks.group, crackerSmoke.points);

  scene.add(skyDome(0x0d0204, 0x4d0710, 0xb23f12));

  // Golden harvest moon behind the gate.
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 32),
    new THREE.MeshBasicMaterial({ color: BRIGHT_GOLD, transparent: true, opacity: 0.72 }),
  );
  moon.position.set(-7.5, 8.2, -22);
  scene.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: ORANGE, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  moonHalo.scale.set(13, 13, 1);
  moonHalo.position.copy(moon.position);
  scene.add(moonHalo);

  // Exactly four lights: ambient, key, lantern glow, firework flash.
  scene.add(new THREE.AmbientLight(0xffb88a, 0.85));
  const key = new THREE.DirectionalLight(0xffd98a, 1.85);
  key.position.set(5, 10, 8);
  scene.add(key);
  const lanternLight = new THREE.PointLight(0xff7a3d, 28, 28, 1.7);
  lanternLight.position.set(-3, 4.5, 3);
  scene.add(lanternLight);
  const flashLight = new THREE.PointLight(GOLD, 0, 30, 1.5);
  flashLight.position.set(2, 6, -2);
  scene.add(flashLight);

  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.88, roughness: 0.24, emissive: 0x7a4a08, emissiveIntensity: 0.55 });
  const redMat = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.42, metalness: 0.15 });
  const silkMat = () => new THREE.MeshStandardMaterial({ color: RED, emissive: 0xff3b1f, emissiveIntensity: 0.7, roughness: 0.48 });

  // Rippling lacquer pond with gold reflection rings.
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(11, 64),
    new THREE.MeshStandardMaterial({ color: 0x2b0509, metalness: 0.85, roughness: 0.2, emissive: 0x3a080b, emissiveIntensity: 0.55 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.6;
  scene.add(water);
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.4 + i * 1.3, 0.028, 6, 72),
      new THREE.MeshBasicMaterial({ color: i % 2 ? GOLD : ORANGE, transparent: true, opacity: 0.35 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.55;
    rings.push(ring);
    scene.add(ring);
  }

  // Paifang gate: 4 pillars, 3-tier upturned eaves, upside-down 福 diamond + spring couplets.
  const gate = new THREE.Group();
  gate.position.set(0, -1.5, -9.2);
  for (const x of [-4.1, -1.9, 1.9, 4.1]) {
    const h = Math.abs(x) < 2 ? 6.6 : 5.4;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, h, 12), redMat);
    pillar.position.set(x, h / 2, 0);
    gate.add(pillar);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.36, 10), goldMat);
    base.position.set(x, 0.18, 0);
    gate.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.26, 0.26, 12), goldMat);
    cap.position.set(x, h + 0.1, 0);
    gate.add(cap);
  }
  for (const [y, span, lift] of [
    [5.35, 9.4, 0.36],
    [6.85, 5.0, 0.46],
    [7.8, 2.4, 0.3],
  ]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span, 0.24, 0.45), redMat);
    beam.position.set(0, y, 0);
    gate.add(beam);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(span + 1.0, 0.13, 0.85), goldMat);
    roof.position.set(0, y + 0.24, 0);
    gate.add(roof);
    for (const side of [-1, 1]) {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.13, 0.8), goldMat);
      eave.position.set(side * (span / 2 + 0.42), y + 0.24 + lift, 0);
      eave.rotation.z = side * -0.34;
      gate.add(eave);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 8), goldMat);
      bell.rotation.x = Math.PI;
      bell.position.set(side * (span / 2 + 0.85), y + lift - 0.1, 0.2);
      gate.add(bell);
    }
  }
  // Upside-down 福 (dào fú = "fortune has arrived") diamond.
  const fuTex = calligraphyTexture("福", { upsideDown: true, square: true });
  const fu = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.35),
    new THREE.MeshStandardMaterial({ map: fuTex, emissive: 0x6b1a0a, emissiveIntensity: 0.5, roughness: 0.5 }),
  );
  fu.rotation.z = Math.PI / 4;
  fu.position.set(0, 6.0, 0.32);
  gate.add(fu);
  // Vertical spring couplets (chūnlián) flanking the central entrance.
  const couplets: [number, string][] = [
    [-2.95, "春\n回\n大\n地"],
    [2.95, "福\n满\n人\n间"],
  ];
  for (const [x, text] of couplets) {
    const tex = calligraphyTexture(text, { bg: "#9e101b", fg: "#ffd97a" });
    const couplet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 3.2),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0x5a0f08, emissiveIntensity: 0.4, roughness: 0.6 }),
    );
    couplet.position.set(x, 3.0, 0.28);
    gate.add(couplet);
  }
  // Swaying hanging tassels on the lower eaves.
  const gateTassels: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.6, 6), goldMat);
    t.rotation.x = Math.PI;
    t.position.set(-4 + i * 1.14, 5.05 - (i % 2) * 0.12, 0.35);
    gate.add(t);
    gateTassels.push(t);
  }
  scene.add(gate);

  // Ribbed silk lanterns on two crossing catenary strings + large palace lantern.
  type Lantern = { group: THREE.Group; body: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>; tassel: THREE.Mesh; phase: number };
  const lanterns: Lantern[] = [];
  const buildLantern = (x: number, y: number, z: number, scale: number, phase: number, withRibs: boolean) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), silkMat());
    body.scale.set(1, 1.2, 1);
    body.position.y = -0.78;
    group.add(body);
    if (withRibs) {
      for (let r = 0; r < 6; r += 1) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.555 * Math.sin(((r + 1) / 7) * Math.PI) + 0.04, 0.018, 5, 20), goldMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.y = -0.78 + (((r + 1) / 7) - 0.5) * 1.15;
        group.add(rib);
      }
    }
    for (const cy of [-0.18, -1.38]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.11, 12), goldMat);
      cap.position.y = cy;
      group.add(cap);
    }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 8), goldMat);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -1.75;
    group.add(tassel);
    scene.add(group);
    lanterns.push({ group, body, tassel, phase });
  };
  for (const [z, count, sag] of [
    [1.8, 7, 2.1],
    [-3.6, 6, 1.5],
  ] as const) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i += 1) {
      const u = i / 40;
      pts.push(new THREE.Vector3(-9 + u * 18, 7.0 + sag - 2.1 * (1 - (2 * u - 1) ** 2), z));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.6 })));
    for (let i = 0; i < count; i += 1) {
      const u = (i + 0.5) / count;
      buildLantern(-9 + u * 18, 7.0 + sag - 2.1 * (1 - (2 * u - 1) ** 2), z, i % 3 === 0 ? 0.95 : 0.72, i * 0.9, true);
    }
  }
  const palaceLantern = new THREE.Group();
  palaceLantern.position.set(0, 5.6, 4.6);
  const plBody = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.1, 8), silkMat());
  palaceLantern.add(plBody);
  for (const y of [-0.58, 0.58]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.1, 8), goldMat);
    cap.position.y = y;
    palaceLantern.add(cap);
  }
  const plTassel = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), goldMat);
  plTassel.rotation.x = Math.PI;
  plTassel.position.y = -1.1;
  palaceLantern.add(plTassel);
  scene.add(palaceLantern);

  // Rising Kongming sky lanterns (warm paper balloons drifting into the night).
  const skyLanterns: { group: THREE.Group; phase: number; rate: number }[] = [];
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xff9a44, emissive: 0xff6b1f, emissiveIntensity: 1.1, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i += 1) {
    const g = new THREE.Group();
    const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.22, 0.62, 8, 1, true), paperMat);
    g.add(bag);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: BRIGHT_GOLD }));
    flame.position.y = -0.2;
    g.add(flame);
    g.position.set((rand() - 0.5) * 20, -1 + rand() * 10, -5 - rand() * 10);
    g.scale.setScalar(0.65 + rand() * 0.6);
    scene.add(g);
    skyLanterns.push({ group: g, phase: rand() * 6.28, rate: 0.38 + rand() * 0.42 });
  }

  // Articulated dragon dance: 22 scales + dorsal fins chasing a glowing pearl.
  const dragon = new THREE.Group();
  const segCount = 22;
  const scales = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.44, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.6, roughness: 0.3, emissive: 0x5a1805, emissiveIntensity: 0.45 }),
    segCount,
  );
  const fins = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.18, 0.52, 4),
    goldMat,
    segCount,
  );
  for (let i = 0; i < segCount; i += 1) {
    scales.setColorAt(i, new THREE.Color(i % 3 === 0 ? GOLD : i % 3 === 1 ? 0xd91f2c : ORANGE));
  }
  if (scales.instanceColor) scales.instanceColor.needsUpdate = true;
  dragon.add(scales, fins);
  // Dragon head: snout, horns, mane, glowing eyes, whiskers.
  const dragonHead = new THREE.Group();
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), redMat);
  headMesh.scale.set(1.15, 0.9, 1.3);
  dragonHead.add(headMesh);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.75), goldMat);
  snout.position.set(0, -0.16, 0.72);
  dragonHead.add(snout);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.68, 6), goldMat);
    horn.position.set(s * 0.32, 0.62, -0.1);
    horn.rotation.set(-0.35, 0, s * 0.3);
    dragonHead.add(horn);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: BRIGHT_GOLD }));
    eye.position.set(s * 0.42, 0.14, 0.44);
    dragonHead.add(eye);
    const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 5), goldMat);
    whisker.position.set(s * 0.6, -0.1, 0.9);
    whisker.rotation.set(0.4, 0, s * 1.1);
    dragonHead.add(whisker);
  }
  for (let m = 0; m < 7; m += 1) {
    const a = (m / 7) * Math.PI * 2;
    const mane = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 5), goldMat);
    mane.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.45, -0.45);
    mane.rotation.z = -a;
    dragonHead.add(mane);
  }
  dragon.add(dragonHead);
  scene.add(dragon);
  // Glowing pearl chased by the dragon.
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: PEARL }));
  const pearlHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GOLD, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  pearlHalo.scale.set(2.4, 2.4, 1);
  const pearlGroup = new THREE.Group();
  pearlGroup.add(pearl, pearlHalo);
  scene.add(pearlGroup);

  // Lion-dance head (foreground left): blinking eyes, flapping ears, bobbing jaw.
  const lion = new THREE.Group();
  lion.position.set(-5.0, -0.5, 2.4);
  const lionFace = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffcd5c, roughness: 0.6 }));
  lionFace.scale.set(1.1, 0.95, 0.85);
  lion.add(lionFace);
  const maneRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.22, 8, 20), redMat);
  lion.add(maneRing);
  const lionNose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), goldMat);
  lionNose.position.set(0, -0.05, 0.68);
  lion.add(lionNose);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.5), redMat);
  jaw.position.set(0, -0.45, 0.42);
  lion.add(jaw);
  const lionEyes: THREE.Mesh[] = [];
  const lionEars: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff8d6 }));
    eye.position.set(s * 0.32, 0.22, 0.58);
    lion.add(eye);
    lionEyes.push(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 6), redMat);
    ear.position.set(s * 0.65, 0.55, 0);
    ear.rotation.z = s * -0.4;
    lion.add(ear);
    lionEars.push(ear);
  }
  const lionHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 7), goldMat);
  lionHorn.position.y = 0.85;
  lion.add(lionHorn);
  scene.add(lion);
  // Lettuce + red envelope offering that the lion "eats" (shēngcài = wealth).
  const offering = new THREE.Group();
  const lettuce = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: 0x7ac74f, roughness: 0.8 }));
  offering.add(lettuce);
  const redPacket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.04), new THREE.MeshStandardMaterial({ color: RED, emissive: 0x5a0b0b, emissiveIntensity: 0.5 }));
  redPacket.position.set(0.28, -0.1, 0);
  offering.add(redPacket);
  offering.position.set(-3.4, 1.4, 2.6);
  scene.add(offering);

  // Koi circling the pond, gold ingots, envelopes and lotus candles.
  const koi: { group: THREE.Group; tail: THREE.Mesh; radius: number; phase: number; rate: number }[] = [];
  for (let i = 0; i < 4; i += 1) {
    const g = new THREE.Group();
    const c = [0xff7b29, 0xffe0a3, 0xff4b2b, GOLD][i];
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.35 }));
    body.scale.set(0.6, 0.55, 1.9);
    g.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 4), new THREE.MeshStandardMaterial({ color: i % 2 ? GOLD : 0xfff1d6, side: THREE.DoubleSide }));
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.68;
    g.add(tail);
    g.position.y = -1.3;
    scene.add(g);
    koi.push({ group: g, tail, radius: 2.1 + i * 0.95, phase: i * 1.6, rate: 0.36 + i * 0.06 });
  }
  const ingotGeo = new THREE.TorusGeometry(0.24, 0.11, 6, 12, Math.PI);
  const ingots: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i += 1) {
    const ingot = new THREE.Mesh(ingotGeo, goldMat);
    const a = rand() * Math.PI * 2;
    const r = 2.0 + rand() * 5.5;
    ingot.position.set(Math.cos(a) * r, -1.25 + rand() * 0.3, Math.sin(a) * r - 1);
    ingot.rotation.x = Math.PI;
    ingot.scale.setScalar(0.7 + rand() * 0.55);
    scene.add(ingot);
    ingots.push(ingot);
  }
  const envelopeGeo = new THREE.BoxGeometry(0.42, 0.58, 0.045);
  const envelopeMat = new THREE.MeshStandardMaterial({ color: 0xd91f2c, emissive: 0x6a0d10, emissiveIntensity: 0.6, roughness: 0.55 });
  const envelopes: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i += 1) {
    const e = new THREE.Mesh(envelopeGeo, envelopeMat);
    e.position.set((rand() - 0.5) * 16, -1 + rand() * 9, (rand() - 0.5) * 10 - 1);
    e.rotation.set(rand(), rand(), rand());
    scene.add(e);
    envelopes.push(e);
  }
  // Spinning gold coins with square holes.
  const coinGeo = new THREE.TorusGeometry(0.16, 0.075, 6, 10);
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i += 1) {
    const coin = new THREE.Mesh(coinGeo, goldMat);
    coin.position.set((rand() - 0.5) * 16, rand() * 9 - 1, (rand() - 0.5) * 10);
    scene.add(coin);
    coins.push(coin);
  }

  // Two plum blossom branches with falling petals.
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x2e1014, roughness: 0.95 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xff9ebb, emissive: 0x8a2244, emissiveIntensity: 0.45, side: THREE.DoubleSide });
  const petals: THREE.Mesh[] = [];
  for (const [bx, by, bz, dir] of [
    [-8.5, 2.0, -3, 1],
    [8.5, 2.4, -4, -1],
  ]) {
    const branch = new THREE.Group();
    branch.position.set(bx, by, bz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 5.5, 7), branchMat);
    trunk.rotation.z = dir * 0.65;
    trunk.position.set(dir * 1.4, 1.8, 0);
    branch.add(trunk);
    for (let b = 0; b < 6; b += 1) {
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 2.0, 5), branchMat);
      twig.position.set(dir * (1.6 + b * 0.42), 2.2 + (b % 3) * 0.7, (b % 2 ? 0.35 : -0.35));
      twig.rotation.set(0.4, 0, dir * (0.9 + b * 0.12));
      branch.add(twig);
      for (let p = 0; p < 3; p += 1) {
        const blossom = new THREE.Mesh(new THREE.CircleGeometry(0.12 + rand() * 0.06, 5), blossomMat);
        blossom.position.set(dir * (2.0 + b * 0.45 + rand() * 0.4), 2.3 + (b % 3) * 0.7 + rand() * 0.5, (b % 2 ? 0.35 : -0.35) + (rand() - 0.5) * 0.4);
        branch.add(blossom);
      }
    }
    scene.add(branch);
  }
  for (let i = 0; i < 26; i += 1) {
    const petal = new THREE.Mesh(new THREE.CircleGeometry(0.09, 5), blossomMat);
    petal.position.set((rand() - 0.5) * 18, rand() * 9 - 1, (rand() - 0.5) * 10);
    scene.add(petal);
    petals.push(petal);
  }

  // Two firecracker strings (instanced) that flash and puff smoke on click.
  const crackerCount = 64;
  const crackers = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.34, 7),
    new THREE.MeshStandardMaterial({ color: 0xe0202b, emissive: 0xff5a1f, emissiveIntensity: 0.25, roughness: 0.45 }),
    crackerCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crackerCount; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const stringX = i < crackerCount / 2 ? 6.4 : -6.6;
    const idx = i % (crackerCount / 2);
    dummy.position.set(stringX + side * 0.22, 5.8 - idx * 0.16, 2.2 + Math.sin(idx * 0.4) * 0.15);
    dummy.rotation.set(0, 0, side * 0.45);
    dummy.updateMatrix();
    crackers.setMatrixAt(i, dummy.matrix);
  }
  crackers.instanceMatrix.needsUpdate = true;
  scene.add(crackers);
  const crackerMat = crackers.material as THREE.MeshStandardMaterial;
  const flash = { value: 0 };

  // Gold dust field.
  const dustCount = 340;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (rand() - 0.5) * 22;
    dustPos[i * 3 + 1] = rand() * 11 - 2;
    dustPos[i * 3 + 2] = (rand() - 0.5) * 14 - 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: BRIGHT_GOLD, map: glow, size: 0.15, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(dust);

  const palettes = [
    [GOLD, BRIGHT_GOLD, ORANGE, RED],
    [BRIGHT_GOLD, 0xfff4cc, ORANGE],
    [RED, GOLD, 0xff4b2b],
    [GOLD, 0xfff0b0, 0xffb84d],
  ];
  const styles = ["peony", "willow", "ring", "double"] as const;
  let nextRocket = 0.5;
  let nextSmoke = 0.7;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;
  const dragonSurge = { value: 0 };
  const lionJump = { value: 0 };

  // Coherent GSAP entrance using MOTION tokens.
  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: MOTION.entrance, ease: MOTION.easeEmphasized });
  const intro = gsap.fromTo(gate.position, { y: -6 }, { y: -1.5, duration: MOTION.entrance, ease: MOTION.easeEmphasized });
  fireworks.launch(-3, -7, palettes[0], "peony");
  fireworks.launch(4, -8, palettes[1], "willow");

  return {
    update(dt, elapsed, pointer: PointerState) {
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);

      camera.position.x = Math.sin(t * 0.24) * 1.35 + pointerX * 1.45;
      camera.position.y = 2.5 + Math.cos(t * 0.31) * 0.35 + pointerY * 0.7;
      camera.position.z = 14 - entrance.value * 1.2;
      camera.lookAt(pointerX * 0.45, 1.5 + pointerY * 0.3, 0);

      // Lantern pendulum sway + emissive pulse + rib shimmer.
      for (const l of lanterns) {
        l.group.rotation.z = Math.sin(t * 1.25 + l.phase) * 0.1 + pointer.vx * 0.05;
        l.group.rotation.x = Math.cos(t * 0.85 + l.phase) * 0.06;
        l.body.material.emissiveIntensity = 0.55 + Math.sin(elapsed * 2.4 + l.phase) * 0.32 + flash.value * 1.6;
        l.tassel.rotation.z = Math.sin(t * 1.8 + l.phase) * 0.22;
      }
      palaceLantern.rotation.z = Math.sin(t * 1.1) * 0.06;
      palaceLantern.position.y = 5.6 + Math.sin(t * 1.3) * 0.12;
      lanternLight.intensity = 26 + Math.sin(elapsed * 2.1) * 7 + flash.value * 28;
      moonHalo.material.opacity = 0.4 + Math.sin(elapsed * 1.4) * 0.08;
      for (let i = 0; i < gateTassels.length; i += 1) {
        gateTassels[i].rotation.z = Math.sin(t * 1.6 + i * 0.7) * 0.16;
      }

      // Sky lanterns drift upward continuously and recycle.
      for (const s of skyLanterns) {
        s.group.position.y += dt * speed * s.rate;
        s.group.position.x += Math.sin(t * 0.7 + s.phase) * dt * speed * 0.28;
        s.group.rotation.z = Math.sin(t * 1.2 + s.phase) * 0.12;
        if (s.group.position.y > 11.5) {
          s.group.position.y = -1.5;
          s.group.position.x = (rand() - 0.5) * 20;
        }
      }

      // Dragon dance: serpentine wave traveling along the body, chasing the pearl.
      const surge = 1 + dragonSurge.value * 1.4;
      if (dragonSurge.value > 0) dragonSurge.value = Math.max(0, dragonSurge.value - dt * 0.8);
      const pearlAngle = t * 0.55 * surge;
      const px = Math.cos(pearlAngle) * 5.6 + pointerX * 0.4;
      const py = 3.4 + Math.sin(pearlAngle * 2) * 0.7 + pointerY * 0.35;
      const pz = -1.2 + Math.sin(pearlAngle) * 2.2;
      pearlGroup.position.set(px, py, pz);
      pearlHalo.scale.setScalar(2.2 + Math.sin(elapsed * 4) * 0.35);
      for (let i = 0; i < segCount; i += 1) {
        const lag = i * 0.14;
        const a = pearlAngle - lag;
        const x = Math.cos(a) * 5.6;
        const y = 2.9 + Math.sin(a * 2 - i * 0.42) * 0.85 + Math.sin(t * 3.2 - i * 0.6) * 0.18;
        const z = -1.6 + Math.sin(a) * 2.2;
        const scale = 1 - i / (segCount * 1.8);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, -a, Math.sin(t * 2.6 - i * 0.5) * 0.2);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        scales.setMatrixAt(i, dummy.matrix);
        dummy.position.y = y + 0.34 * scale;
        dummy.rotation.set(0.3, -a, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        fins.setMatrixAt(i, dummy.matrix);
      }
      scales.instanceMatrix.needsUpdate = true;
      fins.instanceMatrix.needsUpdate = true;
      const headAngle = pearlAngle + 0.04;
      dragonHead.position.set(Math.cos(headAngle) * 5.6, 3.0 + Math.sin(headAngle * 2) * 0.85, -1.6 + Math.sin(headAngle) * 2.2);
      dragonHead.rotation.set(0, -headAngle, Math.sin(t * 3) * 0.12);

      // Lion dance: bounce, head turn toward pointer, blinking eyes, jaw chomp.
      const bounce = Math.abs(Math.sin(t * 2.8)) * 0.4 + lionJump.value;
      lion.position.y = -0.5 + bounce;
      lion.rotation.y = Math.sin(t * 1.4) * 0.25 + pointerX * 0.25;
      lion.rotation.z = Math.sin(t * 2.8) * 0.08;
      const blink = Math.sin(elapsed * 1.9) > 0.96 ? 0.15 : 1;
      for (const eye of lionEyes) eye.scale.y = blink;
      for (let i = 0; i < lionEars.length; i += 1) lionEars[i].rotation.z = (i ? 1 : -1) * (-0.4 + Math.sin(t * 5 + i) * 0.18);
      jaw.position.y = -0.45 - Math.abs(Math.sin(t * 3.6)) * 0.16;
      offering.position.y = 1.4 + Math.sin(t * 1.6) * 0.22;
      offering.rotation.y += dt * speed * 0.7;

      // Pond rings, koi, ingots, envelopes, coins, petals.
      for (let i = 0; i < rings.length; i += 1) {
        const pulse = (Math.sin(t * 0.9 + i * 1.15) + 1) * 0.5;
        rings[i].scale.setScalar(0.88 + pulse * 0.18);
        (rings[i].material as THREE.MeshBasicMaterial).opacity = 0.12 + pulse * 0.32;
      }
      for (const fish of koi) {
        const a = t * fish.rate + fish.phase;
        fish.group.position.x = Math.cos(a) * fish.radius;
        fish.group.position.z = Math.sin(a) * fish.radius - 1;
        fish.group.position.y = -1.3 + Math.sin(a * 2) * 0.08;
        fish.group.rotation.y = -a + Math.PI / 2;
        fish.tail.rotation.y = Math.sin(t * 9 + fish.phase) * 0.45;
      }
      for (let i = 0; i < ingots.length; i += 1) {
        ingots[i].position.y = -1.25 + Math.sin(t * 1.6 + i) * 0.18;
        ingots[i].rotation.y += dt * speed * 0.6;
      }
      for (let i = 0; i < envelopes.length; i += 1) {
        const e = envelopes[i];
        e.position.y += dt * speed * (0.38 + (i % 3) * 0.12);
        e.position.x += Math.sin(t + i) * dt * speed * 0.16;
        e.rotation.y += dt * speed * 0.75;
        e.rotation.z = Math.sin(t + i) * 0.24;
        if (e.position.y > 9.5) e.position.y = -1.5;
      }
      for (let i = 0; i < coins.length; i += 1) {
        const c = coins[i];
        c.position.y -= dt * speed * (0.45 + (i % 4) * 0.14);
        c.rotation.x += dt * speed * 2.4;
        c.rotation.y += dt * speed * 3.1;
        if (c.position.y < -1.5) c.position.y = 9.5;
      }
      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.position.y -= dt * speed * (0.32 + (i % 5) * 0.07);
        p.position.x += Math.sin(t * 1.2 + i) * dt * speed * 0.4;
        p.rotation.z += dt * speed * 1.4;
        if (p.position.y < -1.7) p.position.y = 9.5;
      }
      const arr = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < dustCount; i += 1) {
        arr[i * 3 + 1] += dt * speed * (0.38 + (i % 5) * 0.09);
        arr[i * 3] += Math.sin(t + i) * dt * speed * 0.09;
        if (arr[i * 3 + 1] > 9.5) arr[i * 3 + 1] = -1.8;
      }
      dustGeo.attributes.position.needsUpdate = true;

      // Firecracker flash, smoke and continuous rocket/firework choreography.
      if (flash.value > 0) flash.value = Math.max(0, flash.value - dt * 2.6);
      crackerMat.emissiveIntensity = 0.25 + flash.value * 3.2;
      flashLight.intensity = flash.value * 55;
      nextSmoke -= dt * speed;
      if (nextSmoke <= 0) {
        nextSmoke = 0.22;
        crackerSmoke.emit(new THREE.Vector3(6.4 + (rand() - 0.5) * 0.4, 4.8 - rand() * 2, 2.2), 0.5);
      }
      crackerSmoke.update(dt * speed);
      nextRocket -= dt * speed;
      if (nextRocket <= 0) {
        nextRocket = 0.55 + Math.random() * 0.65;
        fireworks.launch((Math.random() - 0.5) * 12, -5 - Math.random() * 4, palettes[Math.floor(Math.random() * palettes.length)], styles[Math.floor(Math.random() * styles.length)]);
      }
      fireworks.update(dt * speed);
      sparks.update(dt * speed);
      renderer.render(scene, camera);
    },
    burst(nx, ny) {
      const origin = new THREE.Vector3(nx * 6.5, 2.8 + ny * 3.6, 0.5);
      const palette = palettes[Math.floor(Math.random() * palettes.length)];
      fireworks.burstAt(origin, palette, "double", 150);
      fireworks.launch(nx * 5, -4, palettes[(Math.floor(Math.random() * 3) + 1) % palettes.length], "willow");
      sparks.burst(origin, 90, [GOLD, BRIGHT_GOLD, ORANGE, RED], 6.2);
      flashLight.position.copy(origin);
      gsap.fromTo(flash, { value: 1.4 }, { value: 0, duration: MOTION.base, ease: MOTION.easeStandard });
      gsap.fromTo(dragonSurge, { value: 1 }, { value: 0, duration: MOTION.slow, ease: MOTION.easeStandard });
      gsap.fromTo(lionJump, { value: 0.75 }, { value: 0, duration: MOTION.slow, ease: MOTION.easeElastic });
      for (const l of lanterns) {
        gsap.fromTo(l.group.rotation, { z: l.group.rotation.z + 0.22 }, { z: 0, duration: MOTION.slow, ease: MOTION.easeElastic });
      }
      for (let i = 0; i < 6; i += 1) crackerSmoke.emit(new THREE.Vector3(6.4, 4.6 - i * 0.4, 2.2), 0.6);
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
      killSceneTweens(dragonSurge);
      killSceneTweens(lionJump);
      for (const l of lanterns) killSceneTweens(l.group.rotation);
      fuTex.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
