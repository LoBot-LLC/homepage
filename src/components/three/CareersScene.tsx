/**
 * `<CareersScene>` — constellation of growth nodes connected by lines, with ascending orbit
 * rings, a central hub and a particle shell. Rendered through `<ThreeStage>` for DPR capping,
 * offscreen/tab pausing, reduced-motion static rendering and disposal.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageContext } from "./ThreeStage";

type CareersRing = {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speedX: number;
  speedZ: number;
};

function setupCareersScene(ctx: ThreeStageContext) {
  const { scene, camera } = ctx;
  camera.position.set(0, 0.3, 9);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  const key = new THREE.DirectionalLight(0xffffff, 1.25);
  key.position.set(4, 7, 8);
  const rim = new THREE.PointLight(0x2dd4bf, 2.1, 28);
  rim.position.set(-5, -1.5, 4);
  const fill = new THREE.DirectionalLight(0x38bdf8, 0.5);
  fill.position.set(3, -4, -5);
  scene.add(ambient, key, rim, fill);

  const group = new THREE.Group();
  scene.add(group);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.28,
  });
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.26,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.65,
    metalness: 0.45,
    roughness: 0.25,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.85,
    metalness: 0.4,
    roughness: 0.2,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.05,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });

  // ---- Constellation nodes (Fibonacci sphere distribution) ----
  const nodeCount = 22;
  const nodePositions: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i += 1) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const r = 2.15 + (i % 3) * 0.38;
    nodePositions.push(
      new THREE.Vector3(
        Math.cos(theta) * radiusAtY * r,
        y * r * 0.78,
        Math.sin(theta) * radiusAtY * r,
      ),
    );
  }

  const nodeGeo = new THREE.SphereGeometry(0.09, 14, 14);
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(nodes);
  const dummy = new THREE.Object3D();

  // ---- Constellation links ----
  const linkVertices: number[] = [];
  for (let i = 0; i < nodeCount; i += 1) {
    for (let j = i + 1; j < nodeCount; j += 1) {
      if (nodePositions[i].distanceTo(nodePositions[j]) < 1.95) {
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
  const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 2), hubMat);
  group.add(hub);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), wireMat);
  group.add(shell);

  // ---- Ascending growth rings ----
  const ringConfigs = [
    { r: 2.75, x: 1.2, z: 0.2, speedX: 0.03, speedZ: 0.06 },
    { r: 2.35, x: 1.35, z: -0.35, speedX: -0.025, speedZ: -0.055 },
    { r: 1.95, x: 1.05, z: 0.55, speedX: 0.035, speedZ: 0.07 },
  ];
  const rings: CareersRing[] = ringConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.012, 8, 110), ringMat);
    mesh.rotation.set(cfg.x, 0, cfg.z);
    group.add(mesh);
    return { mesh, baseX: cfg.x, baseZ: cfg.z, speedX: cfg.speedX, speedZ: cfg.speedZ };
  });

  // ---- Particle shell ----
  const particleCount = 140;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const r = 3.8 + Math.random() * 4.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const applyTheme = (dark: boolean) => {
    ambient.intensity = dark ? 0.85 : 1.05;
    key.intensity = dark ? 1.3 : 1.05;
    rim.intensity = dark ? 2.3 : 1.45;
    fill.intensity = dark ? 0.5 : 0.7;
    wireMat.opacity = dark ? 0.32 : 0.22;
    wireMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    ringMat.opacity = dark ? 0.32 : 0.23;
    ringMat.color.set(dark ? "#5eead4" : "#14b8a6");
    lineMat.opacity = dark ? 0.28 : 0.18;
    lineMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    particleMat.opacity = dark ? 0.65 : 0.42;
    particleMat.color.set(dark ? "#5eead4" : "#14b8a6");
    nodeMat.emissiveIntensity = dark ? 0.75 : 0.42;
    hubMat.emissiveIntensity = dark ? 0.95 : 0.55;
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
    group.rotation.y = time * 0.06;
    group.rotation.x = Math.sin(time * 0.15) * 0.1;

    for (let i = 0; i < nodeCount; i += 1) {
      const base = nodePositions[i];
      const pulse = 1 + Math.sin(time * 1.5 + i * 1.1) * 0.22;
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

    hub.scale.setScalar(1 + Math.sin(time * 1.2) * 0.08);
    hub.rotation.y = time * 0.35;
    shell.rotation.y = -time * 0.18;
    shell.rotation.x = time * 0.09;

    rings.forEach((ring) => {
      ring.mesh.rotation.x = ring.baseX + time * ring.speedX;
      ring.mesh.rotation.z = ring.baseZ + time * ring.speedZ;
    });

    particles.rotation.y = -time * 0.022;
    particles.rotation.x = Math.sin(time * 0.1) * 0.07;

    camera.position.x = Math.sin(time * 0.14) * 0.45;
    camera.position.y = 0.3 + Math.sin(time * 0.19) * 0.16;
    camera.lookAt(0, 0, 0);
  };

  return {
    update,
    dispose: () => themeObserver.disconnect(),
  };
}

export function CareersScene({ className = "" }: { className?: string }) {
  return <ThreeStage setup={setupCareersScene} className={className} />;
}
