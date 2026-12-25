/**
 * `<ForecastMiniScene>` — compact 3D forecast bar chart for the ecosystem product card.
 *
 * Import: `import { ForecastMiniScene } from "@/components/three/ForecastMiniScene";`
 * Purely decorative (canvas aria-hidden), auto-rotates slowly, theme-aware, static under
 * reduced motion.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupMini: ThreeStageSetup = ({ scene, camera, renderer, isDark }) => {
  const rng = seededRandom(909);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  camera.position.set(0, 1.9, 6.6);
  camera.lookAt(0, 0.55, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.2);
  keyLight.position.set(3, 6, 5);
  scene.add(ambient, keyLight);

  const barMats = [
    track(
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0f766e,
        emissiveIntensity: 0.45,
        metalness: 0.3,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.4,
        metalness: 0.3,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.4,
        metalness: 0.3,
        roughness: 0.35,
      }),
    ),
  ];
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );

  const world = new THREE.Group();
  scene.add(world);

  const barsGroup = new THREE.Group();
  barsGroup.position.y = -0.25;
  const barGeo = track(new THREE.BoxGeometry(0.24, 1, 0.24));
  barGeo.translate(0, 0.5, 0);
  const bars: THREE.Mesh[] = [];
  const barBase: number[] = [];
  const barPhase: number[] = [];
  const COLS = 12;
  const ROWS = 3;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = (col - (COLS - 1) / 2) * 0.36;
      const z = (row - (ROWS - 1) / 2) * 0.6;
      const trend = 0.35 + (col / (COLS - 1)) * 1.25;
      const wobble = Math.sin(col * 0.85 + row * 1.1) * 0.32;
      const height = Math.max(0.2, trend + wobble + rng() * 0.16 - row * 0.12);
      const mesh = new THREE.Mesh(barGeo, barMats[(col + row) % barMats.length]);
      mesh.position.set(x, 0, z);
      mesh.scale.y = height;
      bars.push(mesh);
      barBase.push(height);
      barPhase.push(col * 0.5 + row * 0.8);
      barsGroup.add(mesh);
    }
  }
  world.add(barsGroup);

  // Tilted ring sweeping around the chart
  const ringTilt = new THREE.Group();
  ringTilt.rotation.set(1.15, 0, 0.25);
  const ringSpin = new THREE.Group();
  const ringGeo = track(new THREE.TorusGeometry(2.5, 0.015, 8, 96));
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ringSpin.add(ring);
  ringTilt.add(ringSpin);
  world.add(ringTilt);

  // Particles
  const COUNT = 140;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (rng() - 0.5) * 7;
    positions[i * 3 + 1] = -0.5 + rng() * 3.5;
    positions[i * 3 + 2] = -3 + rng() * 4.5;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.6 : 0.95;
    keyLight.intensity = dark ? 2.3 : 2;
    barMats[0].emissiveIntensity = dark ? 0.45 : 0.18;
    barMats[1].emissiveIntensity = dark ? 0.4 : 0.16;
    barMats[2].emissiveIntensity = dark ? 0.4 : 0.16;
    ringMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    ringMat.opacity = dark ? 0.45 : 0.3;
    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.55 : 0.32;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  world.rotation.y = 0.35;

  const update = (time: number, delta: number) => {
    world.rotation.y = 0.35 + Math.sin(time * 0.28) * 0.32;
    barsGroup.rotation.y = Math.sin(time * 0.18) * 0.08;
    for (let i = 0; i < bars.length; i++) {
      bars[i].scale.y = barBase[i] * (0.84 + 0.16 * Math.sin(time * 1.05 + barPhase[i]));
    }
    ringSpin.rotation.y += delta * 0.3;
    particles.rotation.y = time * 0.03;
  };

  const resize = (width: number, height: number) => {
    camera.fov = width / height < 1 ? 52 : 40;
    camera.updateProjectionMatrix();
  };

  return {
    update,
    resize,
    render,
    dispose: () => {
      stopTheme();
      disposables.forEach((d) => d.dispose());
    },
  };
};

export function ForecastMiniScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupMini} className={`h-full w-full ${className}`} />;
}
