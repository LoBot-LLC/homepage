/**
 * `<CareersScene>` — ascending careers constellation world.
 *
 * A Fibonacci-sphere constellation linked by beam lines orbits a glowing hub, while a
 * sculptural staircase of emissive steps rises through the field and tilted growth rings
 * circle the whole assembly. Rendered through `<ThreeStage>` for DPR capping,
 * offscreen/tab pausing, reduced-motion static rendering, theme awareness and disposal.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageContext } from "./ThreeStage";
import { seededRandom } from "./sceneUtils";

type CareersRing = {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speedX: number;
  speedZ: number;
};

type Step = {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
};

function setupCareersScene(ctx: ThreeStageContext) {
  const { scene, camera } = ctx;
  const rand = seededRandom(20261101);
  camera.position.set(0, 0.4, 9.2);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.95);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 7, 8);
  const rim = new THREE.PointLight(0x2dd4bf, 2.6, 30);
  rim.position.set(-5, -1.5, 4);
  const fill = new THREE.DirectionalLight(0x38bdf8, 0.55);
  fill.position.set(3, -4, -5);
  scene.add(ambient, key, rim, fill);

  const group = new THREE.Group();
  scene.add(group);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.44,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.46,
  });
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.36,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.9,
    metalness: 0.45,
    roughness: 0.24,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.1,
    metalness: 0.4,
    roughness: 0.2,
  });
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0x0f2a33,
    emissive: 0x0d9488,
    emissiveIntensity: 0.55,
    metalness: 0.55,
    roughness: 0.28,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.06,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  // ---- Constellation nodes (Fibonacci sphere distribution) ----
  const nodeCount = 24;
  const nodePositions: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i += 1) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const r = 2.1 + (i % 3) * 0.42;
    nodePositions.push(
      new THREE.Vector3(
        Math.cos(theta) * radiusAtY * r,
        y * r * 0.78 + 0.25,
        Math.sin(theta) * radiusAtY * r,
      ),
    );
  }

  const nodeGeo = new THREE.SphereGeometry(0.105, 14, 14);
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(nodes);
  const dummy = new THREE.Object3D();

  // ---- Constellation links ----
  const linkVertices: number[] = [];
  for (let i = 0; i < nodeCount; i += 1) {
    for (let j = i + 1; j < nodeCount; j += 1) {
      if (nodePositions[i].distanceTo(nodePositions[j]) < 2.0) {
        linkVertices.push(
          nodePositions[i].x,
          nodePositions[i].y,
          nodePositions[i].z,
          nodePositions[j].x,
          nodePositions[j].y,
          nodePositions[j].z,
        );
      }
    }
  }
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(linkVertices, 3));
  const links = new THREE.LineSegments(linkGeo, lineMat);
  group.add(links);

  // ---- Central hub + wireframe shell ----
  const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 2), hubMat);
  hub.position.y = 0.25;
  group.add(hub);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), wireMat);
  shell.position.y = 0.25;
  group.add(shell);

  // ---- Ascending staircase of growth steps ----
  const stepCount = 6;
  const stepGeo = new THREE.BoxGeometry(0.78, 0.16, 0.95);
  const steps: Step[] = [];
  for (let i = 0; i < stepCount; i += 1) {
    const mesh = new THREE.Mesh(stepGeo, stepMat);
    mesh.position.set(-2.1 + i * 0.66, -1.75 + i * 0.42, 0.9 - i * 0.12);
    mesh.rotation.y = 0.35;
    steps.push({ mesh, baseY: mesh.position.y, phase: i * 0.55 });
    group.add(mesh);
  }

  // ---- Ascending growth rings ----
  const ringConfigs = [
    { r: 2.85, x: 1.2, z: 0.2, speedX: 0.03, speedZ: 0.06 },
    { r: 2.4, x: 1.35, z: -0.35, speedX: -0.025, speedZ: -0.055 },
    { r: 3.4, x: 1.05, z: 0.55, speedX: 0.035, speedZ: 0.07 },
  ];
  const rings: CareersRing[] = ringConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.016, 8, 120), ringMat);
    mesh.rotation.set(cfg.x, 0, cfg.z);
    mesh.position.y = 0.25;
    group.add(mesh);
    return { mesh, baseX: cfg.x, baseZ: cfg.z, speedX: cfg.speedX, speedZ: cfg.speedZ };
  });

  // ---- Particle shell ----
  const particleCount = 180;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const r = 3.6 + rand() * 4.4;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const applyTheme = (dark: boolean) => {
    ambient.intensity = dark ? 0.9 : 1.1;
    key.intensity = dark ? 1.5 : 1.2;
    rim.intensity = dark ? 2.8 : 1.75;
    fill.intensity = dark ? 0.55 : 0.75;
    wireMat.opacity = dark ? 0.48 : 0.34;
    wireMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    ringMat.opacity = dark ? 0.5 : 0.4;
    ringMat.color.set(dark ? "#5eead4" : "#14b8a6");
    lineMat.opacity = dark ? 0.38 : 0.28;
    lineMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    particleMat.opacity = dark ? 0.75 : 0.5;
    particleMat.color.set(dark ? "#5eead4" : "#14b8a6");
    nodeMat.emissiveIntensity = dark ? 1.0 : 0.58;
    hubMat.emissiveIntensity = dark ? 1.25 : 0.75;
    stepMat.emissiveIntensity = dark ? 0.72 : 0.4;
    stepMat.color.set(dark ? "#0f2a33" : "#115e59");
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
    group.rotation.y = time * 0.06;
    group.rotation.x = Math.sin(time * 0.15) * 0.09;

    for (let i = 0; i < nodeCount; i += 1) {
      const base = nodePositions[i];
      const pulse = 1 + Math.sin(time * 1.5 + i * 1.1) * 0.24;
      dummy.position.set(
        base.x,
        base.y + Math.sin(time * 0.6 + i * 0.8) * 0.07,
        base.z,
      );
      dummy.scale.setScalar(pulse);
      dummy.rotation.set(0, time * 0.3 + i, 0);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;
    links.rotation.y = time * 0.02;

    hub.scale.setScalar(1 + Math.sin(time * 1.2) * 0.09);
    hub.rotation.y = time * 0.35;
    shell.rotation.y = -time * 0.18;
    shell.rotation.x = time * 0.09;

    steps.forEach((step, i) => {
      step.mesh.position.y = step.baseY + Math.sin(time * 1.1 + step.phase) * 0.05;
      const glow = 0.9 + 0.1 * Math.sin(time * 1.4 + step.phase);
      step.mesh.scale.setScalar(glow);
      step.mesh.rotation.y = 0.35 + Math.sin(time * 0.4 + i) * 0.06;
    });

    rings.forEach((ring) => {
      ring.mesh.rotation.x = ring.baseX + time * ring.speedX;
      ring.mesh.rotation.z = ring.baseZ + time * ring.speedZ;
    });

    particles.rotation.y = -time * 0.022;
    particles.rotation.x = Math.sin(time * 0.1) * 0.07;

    camera.position.x = Math.sin(time * 0.14) * 0.45;
    camera.position.y = 0.4 + Math.sin(time * 0.19) * 0.16;
    camera.lookAt(shiftX * 0.55, 0.1, 0);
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

export function CareersScene({ className = "" }: { className?: string }) {
  return <ThreeStage setup={setupCareersScene} className={className} />;
}
