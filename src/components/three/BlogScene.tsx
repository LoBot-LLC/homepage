/**
 * `<BlogScene>` — bold sculptural 3D editorial world for the blog index and article hero.
 *
 * Procedural composition: a floating holographic magazine slab (cover, stacked back plate, glowing
 * masthead bar and text lines), a curved shelf of tall standing monoliths behind it, orbiting
 * article cards, an orbit ring with satellites, a wire constellation, a particle field and a
 * perspective floor grid.
 *
 * Theme-aware via MutationObserver on `<html class>`; pointer movement adds subtle camera
 * parallax. Reduced motion renders one composed static frame (handled by `ThreeStage`, which also
 * caps DPR at 2, pauses offscreen, and disposes every geometry/material on unmount).
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupBlogScene: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(2026);

  /* ---------- Lights ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.2);
  keyLight.position.set(5, 7, 8);
  const rimLight = new THREE.PointLight(0x38bdf8, 14, 34);
  rimLight.position.set(-7, -2, 4);
  const frontLight = new THREE.PointLight(0x2dd4bf, 10, 22);
  frontLight.position.set(2, 1.5, 5);
  scene.add(ambient, keyLight, rimLight, frontLight);

  /* ---------- Materials ---------- */
  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x0f2f38,
    emissive: 0x0d9488,
    emissiveIntensity: 0.5,
    metalness: 0.55,
    roughness: 0.35,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0x0a1e26,
    emissive: 0x0f766e,
    emissiveIntensity: 0.25,
    metalness: 0.45,
    roughness: 0.45,
  });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x0c2730,
    emissive: 0x0f766e,
    emissiveIntensity: 0.5,
    metalness: 0.5,
    roughness: 0.4,
    flatShading: true,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const lineMat = new THREE.MeshBasicMaterial({
    color: 0xa7f3eb,
    transparent: true,
    opacity: 0.8,
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xe6fffb,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.4,
    metalness: 0.2,
    roughness: 0.3,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x99f6e4,
    size: 0.06,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const constellationMat = new THREE.LineBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const constellationPointsMat = new THREE.PointsMaterial({
    color: 0x99f6e4,
    size: 0.09,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Central holographic magazine slab ---------- */
  const magazineGroup = new THREE.Group();
  magazineGroup.position.set(0, 0.3, -0.4);
  world.add(magazineGroup);

  const magazine = new THREE.Group();
  magazine.rotation.set(0.06, -0.32, 0.02);
  magazineGroup.add(magazine);

  const slabGeo = new THREE.BoxGeometry(2.7, 3.5, 0.16);
  const slabEdgesGeo = new THREE.EdgesGeometry(slabGeo);

  const backPlate = new THREE.Mesh(slabGeo, pageMat);
  backPlate.position.set(0.12, -0.06, -0.28);
  backPlate.scale.set(0.96, 0.96, 0.6);
  magazine.add(backPlate);

  const midPlate = new THREE.Mesh(slabGeo, pageMat);
  midPlate.position.set(0.06, -0.03, -0.14);
  midPlate.scale.set(0.985, 0.985, 0.7);
  magazine.add(midPlate);

  const cover = new THREE.Mesh(slabGeo, coverMat);
  magazine.add(cover);

  const coverEdges = new THREE.LineSegments(slabEdgesGeo, edgeMat);
  magazine.add(coverEdges);

  // Masthead bar
  const masthead = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 0.05), glowMat);
  masthead.position.set(0, 1.26, 0.1);
  magazine.add(masthead);

  // Cover "cover image" block
  const coverBlock = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.35, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0x115e59,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.32,
      metalness: 0.4,
      roughness: 0.5,
    }),
  );
  coverBlock.position.set(0, 0.3, 0.1);
  magazine.add(coverBlock);

  // Cover text lines
  for (let i = 0; i < 4; i++) {
    const width = i === 0 ? 1.35 : 1.1 + rng() * 0.7;
    const line = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, 0.03), lineMat);
    line.position.set(-1.08 + width / 2, -0.72 - i * 0.2, 0.105);
    magazine.add(line);
  }

  // A small front floating panel (like a pull-quote card) layered off the slab
  const quoteGroup = new THREE.Group();
  quoteGroup.position.set(-1.85, -0.62, 1.05);
  quoteGroup.rotation.set(0.08, 0.42, -0.1);
  const quoteGeo = new THREE.BoxGeometry(1.2, 0.82, 0.06);
  const quotePanel = new THREE.Mesh(quoteGeo, coverMat);
  const quoteEdges = new THREE.LineSegments(new THREE.EdgesGeometry(quoteGeo), edgeMat);
  quoteGroup.add(quotePanel, quoteEdges);
  for (let i = 0; i < 3; i++) {
    const w = i === 0 ? 0.72 : 0.5 + rng() * 0.38;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.02), lineMat);
    bar.position.set(-0.42 + w / 2, 0.22 - i * 0.15, 0.045);
    quoteGroup.add(bar);
  }
  world.add(quoteGroup);

  /* ---------- Curved shelf of standing monoliths ---------- */
  const shelfGroup = new THREE.Group();
  world.add(shelfGroup);

  const SLAB_COUNT = 7;
  for (let i = 0; i < SLAB_COUNT; i++) {
    const t = i / (SLAB_COUNT - 1);
    const angle = (t - 0.5) * 1.9;
    const radius = 5.2;
    const x = Math.sin(angle) * radius;
    const z = -Math.cos(angle) * radius * 0.68 - 0.7;
    const h = 2.3 + rng() * 2.1;
    const w = 0.95 + rng() * 0.55;

    const slab = new THREE.Group();
    slab.position.set(x, -2.7 + h / 2, z);
    slab.rotation.y = -x * 0.14;

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.34), slabMat);
    slab.add(body);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), edgeMat);
    slab.add(edges);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 0.38), glowMat);
    cap.position.y = h / 2 + 0.02;
    slab.add(cap);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.12, 0.04), lineMat);
    spine.position.set(0, h * 0.28, 0.18);
    slab.add(spine);
    const spine2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, 0.08, 0.04), lineMat);
    spine2.position.set(0, h * 0.28 - 0.22, 0.18);
    slab.add(spine2);

    shelfGroup.add(slab);
  }

  /* ---------- Floating article cards ---------- */
  type FloatingCard = {
    group: THREE.Group;
    base: THREE.Vector3;
    baseRot: THREE.Euler;
    phase: number;
    amp: number;
    speed: number;
    wobble: number;
  };
  const cards: FloatingCard[] = [];
  const cardGeo = new THREE.BoxGeometry(1.18, 0.84, 0.06);
  const cardEdgesGeo = new THREE.EdgesGeometry(cardGeo);
  const cardPositions: Array<[number, number, number]> = [
    [3.25, 1.65, 0.4],
    [3.55, -0.9, 0.9],
    [-3.35, 1.9, 0.2],
    [-2.95, -1.75, 1.35],
  ];
  cardPositions.forEach((pos, idx) => {
    const group = new THREE.Group();
    const base = new THREE.Vector3(pos[0], pos[1], pos[2]);
    group.position.copy(base);
    const face = new THREE.Mesh(cardGeo, coverMat);
    const edges = new THREE.LineSegments(cardEdgesGeo, edgeMat);
    group.add(face, edges);
    for (let r = 0; r < 3; r++) {
      const w = r === 0 ? 0.6 : 0.4 + rng() * 0.4;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, 0.025), lineMat);
      bar.position.set(-0.46 + w / 2, 0.2 - r * 0.17, 0.045);
      group.add(bar);
    }
    const baseRot = new THREE.Euler(
      (rng() - 0.5) * 0.3,
      -base.x * 0.16 + (rng() - 0.5) * 0.25,
      (rng() - 0.5) * 0.25,
    );
    group.rotation.copy(baseRot);
    world.add(group);
    cards.push({
      group,
      base,
      baseRot,
      phase: rng() * Math.PI * 2 + idx,
      amp: 0.14 + rng() * 0.14,
      speed: 0.4 + rng() * 0.35,
      wobble: 0.06 + rng() * 0.06,
    });
  });

  /* ---------- Orbit ring + satellites ---------- */
  const orbitTilt = new THREE.Group();
  orbitTilt.position.copy(magazineGroup.position);
  orbitTilt.rotation.set(1.05, 0, 0.32);
  const orbitSpin = new THREE.Group();
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.018, 8, 140), ringMat);
  orbitRing.rotation.x = Math.PI / 2;
  orbitSpin.add(orbitRing);
  const satelliteGeo = new THREE.SphereGeometry(0.085, 14, 14);
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    const sat = new THREE.Mesh(satelliteGeo, nodeMat);
    sat.position.set(Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7);
    orbitSpin.add(sat);
  }
  orbitTilt.add(orbitSpin);
  world.add(orbitTilt);

  /* ---------- Particle field + constellation ---------- */
  const PARTICLE_COUNT = 300;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = (rng() - 0.5) * 17;
    particlePositions[i * 3 + 1] = (rng() - 0.5) * 9;
    particlePositions[i * 3 + 2] = -8 + rng() * 12;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  const NODE_COUNT = 64;
  const nodePositions = new Float32Array(NODE_COUNT * 3);
  for (let i = 0; i < NODE_COUNT; i++) {
    const a = rng() * Math.PI * 2;
    const b = Math.acos(2 * rng() - 1);
    const rr = 3.6 + rng() * 3.6;
    nodePositions[i * 3] = Math.sin(b) * Math.cos(a) * rr;
    nodePositions[i * 3 + 1] = Math.cos(b) * rr * 0.55;
    nodePositions[i * 3 + 2] = Math.sin(b) * Math.sin(a) * rr * 0.7 - 1.4;
  }
  const constellationPositions: number[] = [];
  const MAX_EDGE = 2.0;
  const MAX_EDGES = 100;
  let edgeCount = 0;
  for (let i = 0; i < NODE_COUNT && edgeCount < MAX_EDGES; i++) {
    for (let j = i + 1; j < NODE_COUNT && edgeCount < MAX_EDGES; j++) {
      const dx = nodePositions[i * 3] - nodePositions[j * 3];
      const dy = nodePositions[i * 3 + 1] - nodePositions[j * 3 + 1];
      const dz = nodePositions[i * 3 + 2] - nodePositions[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < MAX_EDGE * MAX_EDGE && rng() < 0.5) {
        constellationPositions.push(
          nodePositions[i * 3],
          nodePositions[i * 3 + 1],
          nodePositions[i * 3 + 2],
          nodePositions[j * 3],
          nodePositions[j * 3 + 1],
          nodePositions[j * 3 + 2],
        );
        edgeCount++;
      }
    }
  }
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  const constellationNodes = new THREE.Points(nodeGeo, constellationPointsMat);
  const constellationLineGeo = new THREE.BufferGeometry();
  constellationLineGeo.setAttribute("position", new THREE.Float32BufferAttribute(constellationPositions, 3));
  const constellationLines = new THREE.LineSegments(constellationLineGeo, constellationMat);
  const constellationGroup = new THREE.Group();
  constellationGroup.add(constellationLines, constellationNodes);
  world.add(constellationGroup);

  /* ---------- Perspective floor grid ---------- */
  const grid = new THREE.GridHelper(30, 30, 0x2dd4bf, 0x0f766e);
  grid.position.set(0, -3.15, -2.5);
  const gridMat = grid.material as THREE.LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0.26;
  gridMat.depthWrite = false;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.95;
    keyLight.intensity = dark ? 2.3 : 2.0;
    rimLight.intensity = dark ? 15 : 8;
    frontLight.intensity = dark ? 11 : 6;

    coverMat.color.setHex(dark ? 0x0f2f38 : 0x115e59);
    coverMat.emissive.setHex(dark ? 0x14b8a6 : 0x0f766e);
    coverMat.emissiveIntensity = dark ? 0.55 : 0.38;

    pageMat.color.setHex(dark ? 0x0a1e26 : 0x0f766e);
    pageMat.emissive.setHex(dark ? 0x0f766e : 0x0d9488);
    pageMat.emissiveIntensity = dark ? 0.28 : 0.22;

    slabMat.color.setHex(dark ? 0x0c2730 : 0x134e4a);
    slabMat.emissive.setHex(dark ? 0x0f766e : 0x14b8a6);
    slabMat.emissiveIntensity = dark ? 0.55 : 0.3;

    edgeMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    edgeMat.opacity = dark ? 0.85 : 0.75;

    lineMat.color.setHex(dark ? 0xa7f3eb : 0x99f6e4);
    lineMat.opacity = dark ? 0.8 : 0.85;

    glowMat.color.setHex(dark ? 0x5eead4 : 0x2dd4bf);
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    ringMat.opacity = dark ? 0.55 : 0.5;

    nodeMat.color.setHex(dark ? 0xe6fffb : 0x0f766e);
    nodeMat.emissive.setHex(dark ? 0x2dd4bf : 0x14b8a6);
    nodeMat.emissiveIntensity = dark ? 1.4 : 1.0;

    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.7 : 0.5;
    constellationMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    constellationMat.opacity = dark ? 0.3 : 0.22;
    constellationPointsMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    constellationPointsMat.opacity = dark ? 0.8 : 0.6;

    gridMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    gridMat.opacity = dark ? 0.28 : 0.18;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  /* ---------- Pointer parallax (disabled for reduced motion) ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  /* ---------- Initial composed frame ---------- */
  camera.position.set(0, 0.25, 9.4);
  camera.lookAt(0, 0.1, -0.8);

  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 3.5);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    camera.position.x = smooth.x * 0.65;
    camera.position.y = 0.25 + smooth.y * 0.38;
    camera.position.z = 9.4;
    camera.lookAt(0, 0.1, -0.8);

    world.rotation.y = Math.sin(time * 0.07) * 0.05 + smooth.x * 0.12;
    world.rotation.x = smooth.y * 0.045;

    magazineGroup.position.y = 0.3 + Math.sin(time * 0.6) * 0.12;
    magazine.rotation.y = -0.32 + Math.sin(time * 0.3) * 0.12;
    magazine.rotation.x = 0.06 + Math.cos(time * 0.25) * 0.04;

    quoteGroup.position.y = -0.62 + Math.sin(time * 0.75 + 1.2) * 0.14;
    quoteGroup.rotation.y = 0.42 + Math.sin(time * 0.35) * 0.1;

    shelfGroup.rotation.y = Math.sin(time * 0.12) * 0.1;

    orbitSpin.rotation.y += 0.26 * delta;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const bob = Math.sin(time * card.speed + card.phase) * card.amp;
      card.group.position.set(card.base.x, card.base.y + bob, card.base.z);
      card.group.rotation.y = card.baseRot.y + Math.sin(time * 0.32 + card.phase) * card.wobble;
      card.group.rotation.x = card.baseRot.x + Math.cos(time * 0.27 + card.phase) * card.wobble * 0.6;
      card.group.rotation.z = card.baseRot.z + Math.sin(time * 0.22 + card.phase) * card.wobble * 0.4;
    }

    particles.rotation.y = time * 0.018;
    constellationGroup.rotation.y = time * 0.03;
    constellationGroup.rotation.x = Math.sin(time * 0.06) * 0.04;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.8 ? 58 : 44;
    camera.updateProjectionMatrix();
  };

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      stopTheme();
    },
  };
};

export function BlogScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupBlogScene} className={`h-full w-full ${className}`} />;
}

export default BlogScene;
