/**
 * `<BlogScene>` — immersive 3D backdrop for the blog list and article hero.
 *
 * Procedural scene: a wireframe/emissive globe core, tilted orbit rings with satellite nodes,
 * floating "article cards" (thin boxes with text-line bars and glowing edges), an orbiting
 * constellation of ink particles connected by lines, plus a soft particle field. Theme-aware via
 * MutationObserver on `<html class>`; pointer movement adds subtle camera parallax. Reduced
 * motion renders a single static composed frame (handled by `ThreeStage`).
 *
 * Import: `import { BlogScene } from "@/components/three/BlogScene";`
 * Render inside a positioned, `pointer-events-none` wrapper.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupBlogScene: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(2026);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  /* ---------- Lights ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.0);
  keyLight.position.set(4, 6, 7);
  const rimLight = new THREE.PointLight(0x38bdf8, 10, 30);
  rimLight.position.set(-6, -2, 3);
  const coreLight = new THREE.PointLight(0x2dd4bf, 9, 14);
  coreLight.position.set(0, 0, 1.5);
  scene.add(ambient, keyLight, rimLight, coreLight);

  /* ---------- Shared materials ---------- */
  const cardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b2530,
      emissive: 0x0f766e,
      emissiveIntensity: 0.4,
      metalness: 0.3,
      roughness: 0.4,
      transparent: true,
      opacity: 0.92,
    }),
  );
  const edgeMat = track(
    new THREE.LineBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const lineMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x99f6e4,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );
  const globeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f2f36,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.42,
      metalness: 0.4,
      roughness: 0.3,
      flatShading: true,
    }),
  );
  const wireMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  const nodeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6fffb,
      emissive: 0x2dd4bf,
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.3,
    }),
  );
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.055,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const constellationMat = track(
    new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Globe core + orbit rings ---------- */
  const globeGroup = new THREE.Group();
  globeGroup.position.set(0, 0.1, -0.9);
  world.add(globeGroup);

  const globeGeo = track(new THREE.IcosahedronGeometry(1.5, 1));
  const globe = new THREE.Mesh(globeGeo, globeMat);
  const wireGeo = track(new THREE.IcosahedronGeometry(1.82, 1));
  const wireGlobe = new THREE.Mesh(wireGeo, wireMat);
  globeGroup.add(globe, wireGlobe);

  const orbitGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  const ringSpecs = [
    { radius: 2.45, tiltX: 1.0, tiltZ: 0.22, speed: 0.28, satellites: 2 },
    { radius: 3.1, tiltX: 1.34, tiltZ: -0.34, speed: -0.2, satellites: 3 },
  ];
  const satelliteGeo = track(new THREE.SphereGeometry(0.07, 12, 12));
  ringSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 1.2;
    const ringGeo = track(new THREE.TorusGeometry(spec.radius, 0.014, 8, 128));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    for (let s = 0; s < spec.satellites; s++) {
      const angle = (s / spec.satellites) * Math.PI * 2 + idx * 0.7;
      const satellite = new THREE.Mesh(satelliteGeo, nodeMat);
      satellite.position.set(Math.cos(angle) * spec.radius, 0, Math.sin(angle) * spec.radius);
      spin.add(satellite);
    }
    tilt.add(spin);
    globeGroup.add(tilt);
    orbitGroups.push({ spin, speed: spec.speed });
  });

  /* ---------- Floating article cards ---------- */
  const cardGeo = track(new THREE.BoxGeometry(1.35, 0.95, 0.035));
  const cardEdgesGeo = track(new THREE.EdgesGeometry(cardGeo));
  const textLineGeo = track(new THREE.PlaneGeometry(1, 1));
  type FloatingCard = {
    group: THREE.Group;
    base: THREE.Vector3;
    baseRot: THREE.Euler;
    phase: number;
    floatAmp: number;
    floatSpeed: number;
    wobble: number;
  };
  const cards: FloatingCard[] = [];
  const CARD_COUNT = 6;
  for (let i = 0; i < CARD_COUNT; i++) {
    const angle = (i / CARD_COUNT) * Math.PI * 2 + 0.4;
    const radius = 2.55 + rng() * 0.85;
    const base = new THREE.Vector3(
      Math.cos(angle) * radius * 1.32,
      (rng() - 0.5) * 2.7,
      Math.sin(angle) * radius * 0.85 - 0.4,
    );
    const group = new THREE.Group();
    group.position.copy(base);

    const face = new THREE.Mesh(cardGeo, cardMat);
    const edges = new THREE.LineSegments(cardEdgesGeo, edgeMat);
    group.add(face, edges);

    const rows = 4;
    for (let r = 0; r < rows; r++) {
      const width = r === 0 ? 0.55 + rng() * 0.15 : 0.5 + rng() * 0.42;
      const line = new THREE.Mesh(textLineGeo, lineMat);
      line.scale.set(width, 0.055, 1);
      line.position.set(-0.48 + width * 0.5, 0.26 - r * 0.17, 0.022);
      group.add(line);
    }

    const baseRot = new THREE.Euler((rng() - 0.5) * 0.35, -base.x * 0.22 + (rng() - 0.5) * 0.3, (rng() - 0.5) * 0.28);
    group.rotation.copy(baseRot);
    world.add(group);

    cards.push({
      group,
      base,
      baseRot,
      phase: rng() * Math.PI * 2,
      floatAmp: 0.12 + rng() * 0.14,
      floatSpeed: 0.35 + rng() * 0.35,
      wobble: 0.06 + rng() * 0.08,
    });
  }

  /* ---------- Particle field + ink constellation ---------- */
  const PARTICLE_COUNT = 220;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = (rng() - 0.5) * 15;
    particlePositions[i * 3 + 1] = (rng() - 0.5) * 8;
    particlePositions[i * 3 + 2] = -8 + rng() * 10;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  const NODE_COUNT = 70;
  const nodePositions = new Float32Array(NODE_COUNT * 3);
  for (let i = 0; i < NODE_COUNT; i++) {
    const a = rng() * Math.PI * 2;
    const b = Math.acos(2 * rng() - 1);
    const rr = 3.4 + rng() * 3.4;
    nodePositions[i * 3] = Math.sin(b) * Math.cos(a) * rr;
    nodePositions[i * 3 + 1] = Math.cos(b) * rr * 0.58;
    nodePositions[i * 3 + 2] = Math.sin(b) * Math.sin(a) * rr * 0.75 - 1.2;
  }
  const constellationPositions: number[] = [];
  const MAX_EDGE = 1.9;
  const MAX_EDGES = 110;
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
  const nodeGeo = track(new THREE.BufferGeometry());
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  const nodePointsMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.085,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const constellationNodes = new THREE.Points(nodeGeo, nodePointsMat);
  const constellationLineGeo = track(new THREE.BufferGeometry());
  constellationLineGeo.setAttribute("position", new THREE.Float32BufferAttribute(constellationPositions, 3));
  const constellationLines = new THREE.LineSegments(constellationLineGeo, constellationMat);
  const constellationGroup = new THREE.Group();
  constellationGroup.add(constellationLines, constellationNodes);
  world.add(constellationGroup);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.7 : 0.95;
    keyLight.intensity = dark ? 2.1 : 1.9;
    rimLight.intensity = dark ? 11 : 6;
    coreLight.intensity = dark ? 9 : 5;

    cardMat.color.setHex(dark ? 0x0b2530 : 0xf8fbfb);
    cardMat.emissive.setHex(dark ? 0x0f766e : 0x99f6e4);
    cardMat.emissiveIntensity = dark ? 0.4 : 0.22;
    cardMat.opacity = dark ? 0.92 : 0.9;

    edgeMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    edgeMat.opacity = dark ? 0.55 : 0.48;
    lineMat.color.setHex(dark ? 0x99f6e4 : 0x0f766e);
    lineMat.opacity = dark ? 0.5 : 0.55;

    globeMat.color.setHex(dark ? 0x0f2f36 : 0xccfbf1);
    globeMat.emissive.setHex(dark ? 0x14b8a6 : 0x0f766e);
    globeMat.emissiveIntensity = dark ? 0.42 : 0.2;

    wireMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    wireMat.opacity = dark ? 0.36 : 0.28;
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    ringMat.opacity = dark ? 0.4 : 0.32;
    nodeMat.color.setHex(dark ? 0xe6fffb : 0x0f766e);
    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.62 : 0.4;
    constellationMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    constellationMat.opacity = dark ? 0.22 : 0.16;
    nodePointsMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    nodePointsMat.opacity = dark ? 0.75 : 0.55;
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
  camera.position.set(0, 0.15, 8.4);
  camera.lookAt(0, -0.1, -0.7);

  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 3.5);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    camera.position.x = smooth.x * 0.6;
    camera.position.y = 0.15 + smooth.y * 0.35;
    camera.position.z = 8.4;
    camera.lookAt(0, -0.1, -0.7);

    world.rotation.y = Math.sin(time * 0.05) * 0.07 + smooth.x * 0.1;
    world.rotation.x = smooth.y * 0.04;

    globe.rotation.y = time * 0.12;
    globe.rotation.x = Math.sin(time * 0.15) * 0.1;
    wireGlobe.rotation.y = -time * 0.09;
    wireGlobe.rotation.z = Math.sin(time * 0.12) * 0.08;
    globeGroup.position.y = 0.1 + Math.sin(time * 0.4) * 0.08;

    orbitGroups.forEach((orbit) => {
      orbit.spin.rotation.y += orbit.speed * delta;
    });

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const bob = Math.sin(time * card.floatSpeed + card.phase) * card.floatAmp;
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
    camera.fov = aspect < 0.8 ? 54 : 44;
    camera.updateProjectionMatrix();
  };

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      stopTheme();
      disposables.forEach((d) => d.dispose());
    },
  };
};

export function BlogScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupBlogScene} className={`h-full w-full ${className}`} />;
}
