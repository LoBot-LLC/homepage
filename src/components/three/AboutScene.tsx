/**
 * `<AboutScene>` — orbiting milestone nodes + wireframe core + particle shell.
 * Decorative WebGL layer rendered through Agent 1's `<ThreeStage>` (DPR cap, offscreen pause,
 * reduced-motion static frame, full GPU disposal). Theme-aware via MutationObserver.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageContext } from "./ThreeStage";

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
  camera.position.set(0, 0.25, 8.2);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(4, 6, 8);
  const rim = new THREE.PointLight(0x2dd4bf, 2.0, 26);
  rim.position.set(-5, -2.5, 4);
  const fill = new THREE.DirectionalLight(0xffffff, 0.55);
  fill.position.set(-4, 2, -6);
  scene.add(ambient, key, rim, fill);

  const group = new THREE.Group();
  scene.add(group);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.28,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.6,
    metalness: 0.45,
    roughness: 0.25,
  });
  const majorMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.8,
    metalness: 0.4,
    roughness: 0.2,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.35,
    metalness: 0.5,
    roughness: 0.22,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.055,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });

  // Central wireframe core + inner crystal.
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), wireMat);
  group.add(core);
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 0), coreMat);
  group.add(inner);

  // Tilted orbit rings.
  const ringConfigs = [
    { r: 2.1, tiltX: 1.05, tiltZ: 0.25, speedX: 0.07, speedZ: 0.05 },
    { r: 2.85, tiltX: -0.75, tiltZ: -0.4, speedX: -0.05, speedZ: 0.06 },
    { r: 3.6, tiltX: 1.35, tiltZ: 0.7, speedX: 0.04, speedZ: -0.04 },
  ];
  const rings: OrbitRing[] = ringConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.012, 8, 120), ringMat);
    mesh.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    group.add(mesh);
    return { mesh, baseX: cfg.tiltX, baseZ: cfg.tiltZ, speedX: cfg.speedX, speedZ: cfg.speedZ };
  });

  // Milestone nodes orbiting on elliptical paths.
  const nodes: OrbitNode[] = [];
  const nodeCount = 7;
  for (let i = 0; i < nodeCount; i += 1) {
    const g = new THREE.Group();
    const major = i === nodeCount - 1;
    const body = new THREE.Mesh(
      major ? new THREE.OctahedronGeometry(0.17, 0) : new THREE.SphereGeometry(0.105, 16, 16),
      major ? majorMat : nodeMat,
    );
    g.add(body);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(major ? 0.34 : 0.22, 0.008, 6, 40),
      ringMat,
    );
    halo.rotation.x = Math.PI / 2.4;
    g.add(halo);
    nodes.push({
      group: g,
      radius: 2.05 + (i % 3) * 0.65,
      speed: 0.16 + (i % 4) * 0.035,
      phase: (i / nodeCount) * Math.PI * 2,
      yOffset: ((i % 3) - 1) * 0.55,
      tilt: 0.35 + (i % 2) * 0.2,
      bob: 0.08 + (i % 3) * 0.02,
    });
    group.add(g);
  }

  // Particle shell.
  const particleCount = 150;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const r = 3.6 + Math.random() * 4.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const applyTheme = (dark: boolean) => {
    ambient.intensity = dark ? 0.85 : 1.05;
    key.intensity = dark ? 1.25 : 1.05;
    rim.intensity = dark ? 2.2 : 1.4;
    fill.intensity = dark ? 0.55 : 0.75;
    wireMat.opacity = dark ? 0.34 : 0.24;
    wireMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    ringMat.opacity = dark ? 0.32 : 0.24;
    ringMat.color.set(dark ? "#5eead4" : "#14b8a6");
    particleMat.opacity = dark ? 0.65 : 0.42;
    particleMat.color.set(dark ? "#5eead4" : "#14b8a6");
    nodeMat.emissiveIntensity = dark ? 0.7 : 0.4;
    majorMat.emissiveIntensity = dark ? 0.95 : 0.55;
    coreMat.emissiveIntensity = dark ? 0.45 : 0.25;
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

  const update = (time: number) => {
    group.rotation.y = time * 0.08;
    group.rotation.x = Math.sin(time * 0.18) * 0.12;

    core.rotation.y = time * 0.22;
    core.rotation.x = time * 0.1;
    inner.rotation.y = -time * 0.36;
    inner.scale.setScalar(1 + Math.sin(time * 1.3) * 0.05);

    rings.forEach((ring) => {
      ring.mesh.rotation.x = ring.baseX + time * ring.speedX;
      ring.mesh.rotation.z = ring.baseZ + time * ring.speedZ;
    });

    nodes.forEach((node, i) => {
      const a = time * node.speed + node.phase;
      node.group.position.set(
        Math.cos(a) * node.radius,
        node.yOffset + Math.sin(a * 1.4 + node.phase) * 0.45 * node.tilt + Math.sin(time * 0.8 + i) * node.bob,
        Math.sin(a) * node.radius * 0.62 + Math.sin(time * 0.6 + i) * 0.1,
      );
      node.group.scale.setScalar(1 + Math.sin(time * 1.6 + i * 1.3) * 0.09);
      node.group.rotation.y = time * 0.5 + i;
    });

    particles.rotation.y = -time * 0.025;
    particles.rotation.x = Math.sin(time * 0.1) * 0.08;

    camera.position.x = Math.sin(time * 0.16) * 0.4;
    camera.position.y = 0.25 + Math.sin(time * 0.21) * 0.18;
    camera.lookAt(0, 0, 0);
  };

  return {
    update,
    dispose: () => themeObserver.disconnect(),
  };
}

export function AboutScene({ className = "" }: { className?: string }) {
  return <ThreeStage setup={setupAboutScene} className={className} />;
}
