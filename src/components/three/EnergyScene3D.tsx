"use client";

import * as THREE from "three";
import {
  glowBlending,
  makeGlowTexture,
  useThreeScene,
  type PointerState,
  type SceneInit,
} from "./useSceneHost";

type EnergyPalette = {
  bars: number[];
  lines: number[];
  particles: number[];
  grid: number;
  gridOpacity: number;
  barOpacity: number;
  lineOpacity: number;
};

const LIGHT_PALETTE: EnergyPalette = {
  bars: [0x0d9488, 0x059669, 0x0284c7],
  lines: [0x0f766e, 0x047857, 0x0369a1],
  particles: [0x14b8a6, 0x10b981, 0x38bdf8],
  grid: 0x0f766e,
  gridOpacity: 0.12,
  barOpacity: 0.2,
  lineOpacity: 0.85,
};

const DARK_PALETTE: EnergyPalette = {
  bars: [0x2dd4bf, 0x34d399, 0x38bdf8],
  lines: [0x2dd4bf, 0x34d399, 0x38bdf8],
  particles: [0x5eead4, 0x6ee7b7, 0x7dd3fc],
  grid: 0x2dd4bf,
  gridOpacity: 0.14,
  barOpacity: 0.22,
  lineOpacity: 0.92,
};

const BASE_Z = 7.2;
const BASE_Y = -1.1;
const X_MIN = -2.35;
const X_MAX = 2.35;
const SPAN = X_MAX - X_MIN;
const BAR_COUNT = 13;
const LANE_Z = [-1.05, 0, 1.05];

function barHeight(progress: number, lane: number) {
  const wave = Math.sin(progress * Math.PI * 2.2 + lane * 1.6) * 0.09;
  return 0.28 + Math.pow(progress, 1.12) * 1.28 + wave + lane * 0.04;
}

type Packet = {
  curve: THREE.CatmullRomCurve3;
  sprite: THREE.Sprite;
  offset: number;
  speed: number;
  baseScale: number;
  phase: number;
};

type Marker = {
  mat: THREE.SpriteMaterial;
  sprite: THREE.Sprite;
  lane: number;
};

const initEnergyScene: SceneInit = ({ scene, camera }) => {
  const system = new THREE.Group();
  scene.add(system);

  const glowTex = makeGlowTexture();
  const packets: Packet[] = [];
  const packetMats: SpriteMaterialEntry[] = [];
  const markers: Marker[] = [];
  const barMats: THREE.MeshBasicMaterial[] = [];
  const lineMats: THREE.MeshBasicMaterial[] = [];

  // --- Subtle forecast grid floor -----------------------------------------
  const gridVerts: number[] = [];
  const GX0 = -3;
  const GX1 = 3;
  const GZ0 = -2.1;
  const GZ1 = 2.1;
  const STEP = 0.5;
  for (let x = GX0; x <= GX1 + 0.001; x += STEP) gridVerts.push(x, BASE_Y - 0.04, GZ0, x, BASE_Y - 0.04, GZ1);
  for (let z = GZ0; z <= GZ1 + 0.001; z += STEP) gridVerts.push(GX0, BASE_Y - 0.04, z, GX1, BASE_Y - 0.04, z);
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridVerts, 3));
  const gridMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.grid,
    transparent: true,
    opacity: LIGHT_PALETTE.gridOpacity,
    depthWrite: false,
  });
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.renderOrder = 0;
  system.add(grid);

  // --- Three commodity lanes: Oil, Electricity, Water ---------------------
  const barGeo = new THREE.BoxGeometry(0.2, 1, 0.2);
  const dummy = new THREE.Object3D();

  LANE_Z.forEach((z, lane) => {
    const laneGroup = new THREE.Group();
    laneGroup.position.z = z;
    system.add(laneGroup);

    // Rising forecast bars (instanced).
    const barMat = new THREE.MeshBasicMaterial({
      color: LIGHT_PALETTE.bars[lane],
      transparent: true,
      opacity: LIGHT_PALETTE.barOpacity,
      depthWrite: false,
    });
    barMats.push(barMat);
    const bars = new THREE.InstancedMesh(barGeo, barMat, BAR_COUNT);
    bars.renderOrder = 1;
    for (let i = 0; i < BAR_COUNT; i++) {
      const progress = i / (BAR_COUNT - 1);
      const height = barHeight(progress, lane);
      const x = X_MIN + progress * SPAN;
      dummy.position.set(x, BASE_Y + height / 2, 0);
      dummy.scale.set(1, height, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bars.setMatrixAt(i, dummy.matrix);
    }
    bars.instanceMatrix.needsUpdate = true;
    laneGroup.add(bars);

    // Trend curve + glowing tube.
    const curvePoints: THREE.Vector3[] = [];
    const SAMPLES = 36;
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const x = X_MIN + t * SPAN;
      const y = BASE_Y + barHeight(t, lane) + 0.14 + Math.sin(t * Math.PI * 3 + lane) * 0.025;
      const zWave = Math.sin(t * Math.PI + lane * 0.8) * 0.05;
      curvePoints.push(new THREE.Vector3(x, y, zWave));
    }
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.024, 6, false);
    const lineMat = new THREE.MeshBasicMaterial({
      color: LIGHT_PALETTE.lines[lane],
      transparent: true,
      opacity: LIGHT_PALETTE.lineOpacity,
      depthWrite: false,
    });
    lineMats.push(lineMat);
    const tube = new THREE.Mesh(tubeGeo, lineMat);
    tube.renderOrder = 5;
    laneGroup.add(tube);

    // Flowing forecast packets along each trend line.
    for (let j = 0; j < 3; j++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: LIGHT_PALETTE.particles[lane],
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: glowBlending(false),
      });
      packetMats.push({ mat, lane });
      const sprite = new THREE.Sprite(mat);
      const baseScale = 0.24 + j * 0.03;
      sprite.scale.setScalar(baseScale);
      sprite.renderOrder = 7;
      laneGroup.add(sprite);
      packets.push({
        curve,
        sprite,
        offset: (((j / 3 + lane * 0.17) % 1) + 1) % 1,
        speed: 0.075 + lane * 0.015,
        baseScale,
        phase: lane * 1.4 + j * 2.1,
      });
    }

    // Forecast horizon marker at the far end of the lane.
    const markerMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: LIGHT_PALETTE.particles[lane],
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: glowBlending(false),
    });
    const marker = new THREE.Sprite(markerMat);
    marker.position.copy(curve.getPointAt(1));
    marker.scale.setScalar(0.34);
    marker.renderOrder = 7;
    laneGroup.add(marker);
    markers.push({ mat: markerMat, sprite: marker, lane });
  });

  function applyTheme(dark: boolean) {
    const p = dark ? DARK_PALETTE : LIGHT_PALETTE;
    gridMat.color.setHex(p.grid);
    gridMat.opacity = p.gridOpacity;
    barMats.forEach((m, i) => {
      m.color.setHex(p.bars[i % p.bars.length]);
      m.opacity = p.barOpacity;
    });
    lineMats.forEach((m, i) => {
      m.color.setHex(p.lines[i % p.lines.length]);
      m.opacity = p.lineOpacity;
    });
    packetMats.forEach(({ mat, lane }) => {
      mat.color.setHex(p.particles[lane % p.particles.length]);
      mat.blending = glowBlending(dark);
    });
    markers.forEach(({ mat, lane }) => {
      mat.color.setHex(p.particles[lane % p.particles.length]);
      mat.blending = glowBlending(dark);
    });
  }

  function render(time: number, pointer: PointerState) {
    system.rotation.y = Math.sin(time * 0.2) * 0.14 + pointer.x * 0.18;
    system.rotation.x = pointer.y * 0.06;
    system.position.y = Math.sin(time * 0.7) * 0.04;

    for (const p of packets) {
      const t = ((p.offset + time * p.speed) % 1 + 1) % 1;
      const point = p.curve.getPointAt(t);
      p.sprite.position.copy(point);
      p.sprite.scale.setScalar(p.baseScale * (0.82 + 0.26 * Math.sin(time * 4 + p.phase)));
    }

    for (const m of markers) {
      m.sprite.scale.setScalar(0.34 * (1 + Math.sin(time * 2.2 + m.lane) * 0.12));
      m.mat.opacity = 0.72 + 0.18 * Math.sin(time * 2.2 + m.lane);
    }
  }

  function handleResize(_w: number, _h: number, aspect: number) {
    const narrow = aspect < 1 ? 1 / Math.max(aspect, 0.62) : 1;
    camera.position.set(0, 0.65, BASE_Z * narrow);
    camera.lookAt(0, -0.1, 0);
  }

  applyTheme(false);
  handleResize(1, 1, 1);

  return {
    render,
    resize: handleResize,
    theme: applyTheme,
  };
};

type SpriteMaterialEntry = { mat: THREE.SpriteMaterial; lane: number };

export function EnergyScene3D({ className = "" }: { className?: string }) {
  const { containerRef, canvasRef } = useThreeScene(initEnergyScene);
  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`}
    >
      <div className="hero-orb-fallback pointer-events-none absolute inset-0" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}

export default EnergyScene3D;
