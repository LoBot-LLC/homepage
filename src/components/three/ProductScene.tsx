/**
 * `<ProductScene>` — TecnoIndicator energy forecast world.
 *
 * Bold instanced 3D energy bars rising from a travelling wireframe terrain, a glowing
 * pulse emblem (octahedron core + orbital rings) hovering above the data field, and a
 * particle shell. Rendered through `<ThreeStage>` so it inherits DPR capping,
 * offscreen/tab pausing, reduced-motion static rendering, theme awareness and disposal.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageContext } from "./ThreeStage";
import { seededRandom } from "./sceneUtils";

type ProductRing = {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  baseY: number;
  speedX: number;
  speedY: number;
};

function setupProductScene(ctx: ThreeStageContext) {
  const { scene, camera } = ctx;
  const rand = seededRandom(20261001);
  camera.position.set(0, 3.9, 9.4);
  camera.lookAt(0, 0.65, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.95);
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(5, 8, 7);
  const rim = new THREE.PointLight(0x2dd4bf, 2.8, 32);
  rim.position.set(-6, 3, -4);
  const fill = new THREE.DirectionalLight(0x38bdf8, 0.55);
  fill.position.set(4, -3, 6);
  scene.add(ambient, key, rim, fill);

  const group = new THREE.Group();
  scene.add(group);

  // ---- Instanced forecast bars ----
  const cols = 10;
  const rows = 5;
  const count = cols * rows;
  const spacingX = 0.64;
  const spacingZ = 0.7;
  const barGeo = new THREE.BoxGeometry(0.4, 1, 0.4);
  const barMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x0d9488,
    emissiveIntensity: 0.5,
    metalness: 0.4,
    roughness: 0.26,
    transparent: true,
    opacity: 0.96,
  });
  const bars = new THREE.InstancedMesh(barGeo, barMat, count);
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(bars);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = {
    darkLow: new THREE.Color("#0f766e"),
    darkHigh: new THREE.Color("#5eead4"),
    lightLow: new THREE.Color("#0d9488"),
    lightHigh: new THREE.Color("#38bdf8"),
  };
  for (let i = 0; i < count; i += 1) {
    bars.setColorAt(i, color.set(palette.darkLow));
  }

  // ---- Wireframe terrain ----
  const terrainGeo = new THREE.PlaneGeometry(11, 7.6, 40, 24);
  const terrainBase = Float32Array.from(
    terrainGeo.attributes.position.array as unknown as ArrayLike<number>,
  );
  const terrainPositions = terrainGeo.attributes.position;
  const terrainMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.5;
  group.add(terrain);

  // ---- Pulse emblem: octahedron core + cage + rings ----
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.0,
    metalness: 0.45,
    roughness: 0.18,
  });
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), orbMat);
  orb.position.set(0, 2.35, -0.6);
  group.add(orb);
  const orbCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.86, 1),
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    }),
  );
  orbCage.position.copy(orb.position);
  group.add(orbCage);

  // ---- Orbit rings around the emblem ----
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.48,
  });
  const ringConfigs = [
    { r: 1.15, x: 1.15, z: 0.2, y: -0.1, sx: 0.05, sy: 0.16 },
    { r: 1.55, x: 1.35, z: -0.35, y: 0.1, sx: -0.04, sy: -0.12 },
    { r: 1.95, x: 1.02, z: 0.6, y: 0.25, sx: 0.06, sy: 0.2 },
  ];
  const ringGroup = new THREE.Group();
  ringGroup.position.copy(orb.position);
  group.add(ringGroup);
  const rings: ProductRing[] = ringConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.016, 8, 110), ringMat);
    mesh.rotation.set(cfg.x, cfg.y, cfg.z);
    ringGroup.add(mesh);
    return { mesh, baseX: cfg.x, baseZ: cfg.z, baseY: cfg.y, speedX: cfg.sx, speedY: cfg.sy };
  });

  // ---- Particles ----
  const particleCount = 140;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const r = 4 + rand() * 4.2;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.55;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.8;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.06,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const applyTheme = (dark: boolean) => {
    ambient.intensity = dark ? 0.85 : 1.1;
    key.intensity = dark ? 1.55 : 1.3;
    rim.intensity = dark ? 2.9 : 1.8;
    fill.intensity = dark ? 0.55 : 0.75;
    barMat.emissiveIntensity = dark ? 0.62 : 0.34;
    barMat.opacity = dark ? 0.97 : 0.95;
    terrainMat.opacity = dark ? 0.46 : 0.4;
    terrainMat.color.set(dark ? "#2dd4bf" : "#0d9488");
    ringMat.opacity = dark ? 0.55 : 0.42;
    ringMat.color.set(dark ? "#5eead4" : "#14b8a6");
    particleMat.opacity = dark ? 0.72 : 0.48;
    orbMat.emissiveIntensity = dark ? 1.15 : 0.72;
    orbCage.material.opacity = dark ? 0.54 : 0.4;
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
    const low = dark ? palette.darkLow : palette.lightLow;
    const high = dark ? palette.darkHigh : palette.lightHigh;

    // Bars: rolling forecast heights.
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const idx = r * cols + c;
        const bx = (c - (cols - 1) / 2) * spacingX;
        const bz = (r - (rows - 1) / 2) * spacingZ;
        const wave = 0.5 + 0.5 * Math.sin(time * 0.85 + c * 0.62 - r * 0.45);
        const ripple = 0.5 + 0.5 * Math.sin(time * 0.5 + bx * 0.7 + bz * 0.9);
        const centerBoost = Math.max(0, 1 - Math.abs(c - (cols - 1) / 2) * 0.28) * 0.55;
        const h = 0.28 + wave * 1.3 + ripple * 0.65 + centerBoost;
        dummy.position.set(bx, -0.42 + h / 2, bz);
        dummy.scale.set(1, h, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        bars.setMatrixAt(idx, dummy.matrix);
        const t = Math.min(1, h / 2.8);
        bars.setColorAt(idx, color.copy(low).lerp(high, t));
      }
    }
    bars.instanceMatrix.needsUpdate = true;
    if (bars.instanceColor) bars.instanceColor.needsUpdate = true;

    // Terrain: travelling waves (local z is world y after rotation).
    for (let i = 0; i < terrainBase.length / 3; i += 1) {
      const x = terrainBase[i * 3];
      const y = terrainBase[i * 3 + 1];
      terrainPositions.setZ(
        i,
        Math.sin(x * 0.8 + time * 0.7) * 0.24 + Math.cos(y * 0.9 - time * 0.45) * 0.2,
      );
    }
    terrainPositions.needsUpdate = true;

    rings.forEach((ring) => {
      ring.mesh.rotation.x = ring.baseX + time * ring.speedX;
      ring.mesh.rotation.y = ring.baseY + time * ring.speedY;
    });

    const orbY = 2.35 + Math.sin(time * 0.9) * 0.16;
    orb.position.y = orbY;
    orb.rotation.y = time * 0.5;
    orb.scale.setScalar(1 + Math.sin(time * 1.4) * 0.07);
    ringGroup.position.y = orbY;
    orbCage.position.copy(orb.position);
    orbCage.rotation.y = time * 0.4;
    orbCage.rotation.x = time * 0.2;

    particles.rotation.y = time * 0.02;

    group.rotation.y = Math.sin(time * 0.12) * 0.16;

    camera.position.x = Math.sin(time * 0.18) * 0.55;
    camera.position.y = 3.9 + Math.sin(time * 0.17) * 0.22;
    camera.lookAt(shiftX * 0.55, 0.65, 0);
  };

  return {
    update,
    resize: (width: number) => {
      shiftX = width >= 1024 ? 2.1 : width >= 768 ? 1.1 : 0;
      update(0);
    },
    dispose: () => themeObserver.disconnect(),
  };
}

export function ProductScene({ className = "" }: { className?: string }) {
  return <ThreeStage setup={setupProductScene} className={className} />;
}
