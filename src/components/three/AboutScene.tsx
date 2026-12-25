/**
 * `<AboutScene>` — sculptural 3D milestone world.
 *
 * A wireframe globe wraps a glowing crystal core, four tilted orbital rings carry five
 * milestone monolith pillars with glowing caps, and a particle shell + grid horizon add
 * depth. Decorative WebGL layer rendered through Agent 1's `<ThreeStage>` (DPR cap,
 * offscreen pause, reduced-motion static frame, full GPU disposal). Theme-aware via
 * MutationObserver; shifts the world to the open side of the hero on wide screens.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageContext } from "./ThreeStage";
import { seededRandom } from "./sceneUtils";

type OrbitNode = {
  group: THREE.Group;
  radius: number;
  speed: number;
  phase: number;
  yOffset: number;
  tilt: number;
  bob: number;
};

type OrbitRing = {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speedX: number;
  speedZ: number;
};

function setupAboutScene(ctx: ThreeStageContext) {
  const { scene, camera } = ctx;
  const rand = seededRandom(20260925);
  camera.position.set(0, 0.3, 8.6);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.95);
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(4, 6, 8);
  const rim = new THREE.PointLight(0x2dd4bf, 2.6, 28);
  rim.position.set(-5, -2.5, 4);
  const fill = new THREE.DirectionalLight(0x38bdf8, 0.6);
  fill.position.set(-4, 2, -6);
  scene.add(ambient, key, rim, fill);

  const group = new THREE.Group();
  scene.add(group);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.46,
  });
  const shellMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    wireframe: true,
    transparent: true,
    opacity: 0.2,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.5,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.85,
    metalness: 0.45,
    roughness: 0.24,
  });
  const majorMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.05,
    metalness: 0.4,
    roughness: 0.2,
  });
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0f2a33,
    emissive: 0x0d9488,
    emissiveIntensity: 0.55,
    metalness: 0.55,
    roughness: 0.3,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.65,
    metalness: 0.5,
    roughness: 0.2,
  });
  const floorMat = new THREE.MeshBasicMaterial({
    color: 0x0d9488,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.07,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });

  // ---- Central world: wireframe globe + inner crystal ----
  const world = new THREE.Group();
  group.add(world);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.55, 22, 14), shellMat);
  world.add(shell);

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), wireMat);
  world.add(core);

  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), coreMat);
  world.add(inner);

  const equator = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.014, 8, 120), ringMat);
  equator.rotation.x = Math.PI / 2;
  world.add(equator);

  // ---- Tilted orbital rings ----
  const ringConfigs = [
    { r: 2.35, tiltX: 1.05, tiltZ: 0.25, speedX: 0.07, speedZ: 0.05 },
    { r: 3.05, tiltX: -0.75, tiltZ: -0.4, speedX: -0.05, speedZ: 0.06 },
    { r: 3.75, tiltX: 1.35, tiltZ: 0.7, speedX: 0.04, speedZ: -0.04 },
    { r: 4.3, tiltX: -1.15, tiltZ: 0.35, speedX: 0.03, speedZ: 0.03 },
  ];
  const rings: OrbitRing[] = ringConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.016, 8, 128), ringMat);
    mesh.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    group.add(mesh);
    return { mesh, baseX: cfg.tiltX, baseZ: cfg.tiltZ, speedX: cfg.speedX, speedZ: cfg.speedZ };
  });

  // ---- Milestone monolith pillars orbiting the world ----
  const nodes: OrbitNode[] = [];
  const nodeCount = 5;
  const pillarGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.72, 6);
  const capGeo = new THREE.OctahedronGeometry(0.17, 0);
  const haloGeo = new THREE.TorusGeometry(0.32, 0.012, 6, 40);
  for (let i = 0; i < nodeCount; i += 1) {
    const g = new THREE.Group();
    const major = i === nodeCount - 1;
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    g.add(pillar);
    const cap = new THREE.Mesh(capGeo, major ? majorMat : nodeMat);
    cap.position.y = 0.48;
    g.add(cap);
    const halo = new THREE.Mesh(haloGeo, ringMat);
    halo.rotation.x = Math.PI / 2.4;
    halo.position.y = 0.48;
    g.add(halo);
    nodes.push({
      group: g,
      radius: 2.55 + (i % 3) * 0.68,
      speed: 0.14 + (i % 4) * 0.03,
      phase: (i / nodeCount) * Math.PI * 2,
      yOffset: ((i % 3) - 1) * 0.72,
      tilt: 0.4 + (i % 2) * 0.22,
      bob: 0.1 + (i % 3) * 0.03,
    });
    group.add(g);
  }

  // ---- Grid horizon floor ----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20, 20, 20), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.8;
  group.add(floor);

  // ---- Particle shell (seeded, deterministic) ----
  const particleCount = 220;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const r = 3.4 + rand() * 4.6;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.72;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const applyTheme = (dark: boolean) => {
    ambient.intensity = dark ? 0.9 : 1.1;
    key.intensity = dark ? 1.45 : 1.2;
    rim.intensity = dark ? 2.8 : 1.7;
    fill.intensity = dark ? 0.6 : 0.8;
    wireMat.opacity = dark ? 0.5 : 0.36;
    wireMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    shellMat.opacity = dark ? 0.22 : 0.26;
    shellMat.color.set(dark ? "#5eead4" : "#0f766e");
    ringMat.opacity = dark ? 0.52 : 0.4;
    ringMat.color.set(dark ? "#5eead4" : "#14b8a6");
    particleMat.opacity = dark ? 0.78 : 0.52;
    particleMat.color.set(dark ? "#5eead4" : "#14b8a6");
    nodeMat.emissiveIntensity = dark ? 0.95 : 0.55;
    majorMat.emissiveIntensity = dark ? 1.2 : 0.72;
    pillarMat.emissiveIntensity = dark ? 0.65 : 0.35;
    pillarMat.color.set(dark ? "#0f2a33" : "#115e59");
    coreMat.emissiveIntensity = dark ? 0.85 : 0.45;
    floorMat.opacity = dark ? 0.26 : 0.2;
    floorMat.color.set(dark ? "#2dd4bf" : "#0f766e");
  };

  let dark = ctx.isDark();
  applyTheme(dark);
  const themeObserver = new MutationObserver(() => {
    const next = ctx.isDark();
    if (next === dark) return;
    dark = next;
    applyTheme(dark);
    ctx.renderer.render(scene, camera);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  let shiftX = 0;

  const update = (time: number) => {
    group.position.x = shiftX;
    group.rotation.y = time * 0.07;
    group.rotation.x = Math.sin(time * 0.16) * 0.1;

    world.rotation.y = time * 0.14;
    shell.rotation.y = -time * 0.08;
    shell.rotation.x = time * 0.04;
    core.rotation.y = time * 0.24;
    core.rotation.x = time * 0.11;
    inner.rotation.y = -time * 0.42;
    inner.rotation.z = time * 0.18;
    inner.scale.setScalar(1 + Math.sin(time * 1.3) * 0.06);
    equator.rotation.z = time * 0.12;

    rings.forEach((ring) => {
      ring.mesh.rotation.x = ring.baseX + time * ring.speedX;
      ring.mesh.rotation.z = ring.baseZ + time * ring.speedZ;
    });

    nodes.forEach((node, i) => {
      const a = time * node.speed + node.phase;
      node.group.position.set(
        Math.cos(a) * node.radius,
        node.yOffset +
          Math.sin(a * 1.4 + node.phase) * 0.45 * node.tilt +
          Math.sin(time * 0.8 + i) * node.bob,
        Math.sin(a) * node.radius * 0.62 + Math.sin(time * 0.6 + i) * 0.1,
      );
      node.group.scale.setScalar(1 + Math.sin(time * 1.6 + i * 1.3) * 0.07);
      node.group.rotation.y = time * 0.5 + i;
      node.group.rotation.z = Math.sin(time * 0.7 + i) * 0.12;
    });

    particles.rotation.y = -time * 0.025;
    particles.rotation.x = Math.sin(time * 0.1) * 0.08;

    camera.position.x = Math.sin(time * 0.16) * 0.4;
    camera.position.y = 0.3 + Math.sin(time * 0.21) * 0.18;
    camera.lookAt(shiftX * 0.55, 0, 0);
  };

  return {
    update,
    resize: (width: number) => {
      shiftX = width >= 1024 ? 2.0 : width >= 768 ? 1.1 : 0;
      update(0);
    },
    dispose: () => themeObserver.disconnect(),
  };
}

export function AboutScene({ className = "" }: { className?: string }) {
  return <ThreeStage setup={setupAboutScene} className={className} />;
}
