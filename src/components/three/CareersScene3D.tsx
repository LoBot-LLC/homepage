"use client";

import * as THREE from "three";
import {
  glowBlending,
  makeGlowTexture,
  useThreeScene,
  type PointerState,
  type SceneInit,
} from "./useSceneHost";

type CareersPalette = {
  wire: number;
  wireOpacity: number;
  fill: number;
  fillOpacity: number;
  ring: number;
  ringOpacity: number;
  core: number;
  coreAccent: number;
  halo: number;
  haloOpacity: number;
  tokens: number[];
  tokenFillOpacity: number;
  tokenGlowOpacity: number;
  stars: number;
  starsOpacity: number;
};

const LIGHT_PALETTE: CareersPalette = {
  wire: 0x0f766e,
  wireOpacity: 0.42,
  fill: 0x5eead4,
  fillOpacity: 0.14,
  ring: 0x14b8a6,
  ringOpacity: 0.24,
  core: 0x14b8a6,
  coreAccent: 0x0284c7,
  halo: 0x2dd4bf,
  haloOpacity: 0.48,
  tokens: [0x0d9488, 0x059669, 0x0284c7, 0x0f766e, 0x14b8a6],
  tokenFillOpacity: 0.2,
  tokenGlowOpacity: 0.42,
  stars: 0x0d9488,
  starsOpacity: 0.32,
};

const DARK_PALETTE: CareersPalette = {
  wire: 0x2dd4bf,
  wireOpacity: 0.52,
  fill: 0x0f766e,
  fillOpacity: 0.22,
  ring: 0x5eead4,
  ringOpacity: 0.26,
  core: 0x2dd4bf,
  coreAccent: 0x5eead4,
  halo: 0x2dd4bf,
  haloOpacity: 0.76,
  tokens: [0x2dd4bf, 0x34d399, 0x818cf8, 0x38bdf8, 0x5eead4],
  tokenFillOpacity: 0.24,
  tokenGlowOpacity: 0.55,
  stars: 0x5eead4,
  starsOpacity: 0.48,
};

const BASE_Z = 6.6;

// Two tilted orbits of geometric "role tokens" around an AI companion core.
const ORBITS = [
  { radius: 1.8, tiltX: 1.02, tiltY: 0, tiltZ: 0.2, speed: 0.32, tokens: 5, phase: 0.2 },
  { radius: 2.18, tiltX: -0.65, tiltY: 0, tiltZ: 0.55, speed: -0.24, tokens: 5, phase: 0.85 },
];

type TokenState = {
  group: THREE.Group;
  basePos: THREE.Vector3;
  phase: number;
  spin: number;
};

const initCareersScene: SceneInit = ({ scene, camera }) => {
  const tilt = new THREE.Group();
  scene.add(tilt);
  const system = new THREE.Group();
  system.rotation.set(0.16, 0, -0.06);
  tilt.add(system);

  const glowTex = makeGlowTexture();

  // --- Central AI companion orb -------------------------------------------
  const orbGeo = new THREE.IcosahedronGeometry(0.9, 2);
  const wireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.wire,
    transparent: true,
    opacity: LIGHT_PALETTE.wireOpacity,
    depthWrite: false,
  });
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(orbGeo), wireMat);
  wire.renderOrder = 3;
  system.add(wire);

  const fillMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.fill,
    transparent: true,
    opacity: LIGHT_PALETTE.fillOpacity,
    depthWrite: false,
  });
  const fill = new THREE.Mesh(orbGeo, fillMat);
  fill.renderOrder = 2;
  system.add(fill);

  const coreMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.core,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), coreMat);
  core.renderOrder = 6;
  system.add(core);

  const coreWireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.coreAccent,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const coreWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.5, 0)),
    coreWireMat,
  );
  coreWire.renderOrder = 7;
  system.add(coreWire);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: LIGHT_PALETTE.halo,
    transparent: true,
    opacity: LIGHT_PALETTE.haloOpacity,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(2.4);
  halo.renderOrder = 5;
  system.add(halo);

  // --- Orbit rings ---------------------------------------------------------
  const ringMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.ring,
    transparent: true,
    opacity: LIGHT_PALETTE.ringOpacity,
    depthWrite: false,
  });

  // --- Role tokens (shared palette materials) -----------------------------
  const tokenFillMats = LIGHT_PALETTE.tokens.map(
    (c) =>
      new THREE.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: LIGHT_PALETTE.tokenFillOpacity,
        depthWrite: false,
      }),
  );
  const tokenLineMats = LIGHT_PALETTE.tokens.map(
    (c) =>
      new THREE.LineBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
  );
  const tokenGlowMats = LIGHT_PALETTE.tokens.map(
    (c) =>
      new THREE.SpriteMaterial({
        map: glowTex,
        color: c,
        transparent: true,
        opacity: LIGHT_PALETTE.tokenGlowOpacity,
        depthWrite: false,
        blending: glowBlending(false),
      }),
  );

  const tokenGeoFactories: (() => THREE.BufferGeometry)[] = [
    () => new THREE.OctahedronGeometry(0.18),
    () => new THREE.BoxGeometry(0.24, 0.24, 0.24),
    () => new THREE.TetrahedronGeometry(0.22),
    () => new THREE.IcosahedronGeometry(0.17, 0),
    () => new THREE.DodecahedronGeometry(0.16, 0),
  ];

  const tokens: TokenState[] = [];
  const spins: THREE.Group[] = [];

  ORBITS.forEach((orbitDef, orbitIdx) => {
    const orbit = new THREE.Group();
    orbit.rotation.set(orbitDef.tiltX, orbitDef.tiltY, orbitDef.tiltZ);
    system.add(orbit);

    const spin = new THREE.Group();
    orbit.add(spin);
    spins.push(spin);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(orbitDef.radius, 0.005, 5, 128),
      ringMat,
    );
    torus.rotation.x = Math.PI / 2;
    torus.renderOrder = 1;
    spin.add(torus);

    for (let i = 0; i < orbitDef.tokens; i++) {
      const angle = orbitDef.phase + (i / orbitDef.tokens) * Math.PI * 2;
      const geo = tokenGeoFactories[(i + orbitIdx * 2) % tokenGeoFactories.length]();
      const colorIdx = (i + orbitIdx * 2) % LIGHT_PALETTE.tokens.length;

      const group = new THREE.Group();
      const mesh = new THREE.Mesh(geo, tokenFillMats[colorIdx]);
      mesh.renderOrder = 4;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), tokenLineMats[colorIdx]);
      edges.renderOrder = 5;
      const glow = new THREE.Sprite(tokenGlowMats[colorIdx]);
      glow.scale.setScalar(0.62);
      glow.renderOrder = 3;
      group.add(mesh, edges, glow);

      const basePos = new THREE.Vector3(
        Math.cos(angle) * orbitDef.radius,
        0,
        Math.sin(angle) * orbitDef.radius,
      );
      group.position.copy(basePos);
      spin.add(group);
      tokens.push({
        group,
        basePos,
        phase: angle * 1.7 + orbitIdx,
        spin: 0.45 + (i % 3) * 0.18,
      });
    }
  });

  // --- Distant stars -------------------------------------------------------
  const STAR_COUNT = 56;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const y = 1 - (2 * i) / STAR_COUNT;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963;
    const r = 2.5 + (i % 4) * 0.16;
    starPositions[i * 3] = Math.cos(theta) * radius * r;
    starPositions[i * 3 + 1] = y * r;
    starPositions[i * 3 + 2] = Math.sin(theta) * radius * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: LIGHT_PALETTE.stars,
    size: 0.032,
    sizeAttenuation: true,
    transparent: true,
    opacity: LIGHT_PALETTE.starsOpacity,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = 1;
  system.add(stars);

  let haloOpacity = LIGHT_PALETTE.haloOpacity;

  function applyTheme(dark: boolean) {
    const p = dark ? DARK_PALETTE : LIGHT_PALETTE;
    wireMat.color.setHex(p.wire);
    wireMat.opacity = p.wireOpacity;
    fillMat.color.setHex(p.fill);
    fillMat.opacity = p.fillOpacity;
    ringMat.color.setHex(p.ring);
    ringMat.opacity = p.ringOpacity;
    coreMat.color.setHex(p.core);
    coreMat.blending = glowBlending(dark);
    coreWireMat.color.setHex(p.coreAccent);
    haloMat.color.setHex(p.halo);
    haloOpacity = p.haloOpacity;
    haloMat.blending = glowBlending(dark);
    starMat.color.setHex(p.stars);
    starMat.opacity = p.starsOpacity;
    starMat.blending = glowBlending(dark);
    p.tokens.forEach((c, i) => {
      tokenFillMats[i].color.setHex(c);
      tokenFillMats[i].opacity = p.tokenFillOpacity;
      tokenLineMats[i].color.setHex(c);
      tokenGlowMats[i].color.setHex(c);
      tokenGlowMats[i].opacity = p.tokenGlowOpacity;
      tokenGlowMats[i].blending = glowBlending(dark);
    });
  }

  function render(time: number, pointer: PointerState) {
    system.rotation.y = time * 0.13;
    tilt.rotation.x = pointer.y * 0.12;
    tilt.rotation.y = pointer.x * 0.24;

    const pulse = 1 + Math.sin(time * 2.3) * 0.05;
    core.scale.setScalar(pulse);
    core.rotation.set(time * 0.32, time * 0.5, 0);
    coreWire.rotation.set(time * 0.38, -time * 0.7, 0);
    haloMat.opacity = haloOpacity * (0.86 + 0.14 * Math.sin(time * 2.1));
    halo.scale.setScalar(2.4 * (1 + Math.sin(time * 1.6) * 0.03));

    spins[0].rotation.y = time * ORBITS[0].speed;
    spins[1].rotation.y = time * ORBITS[1].speed;

    for (const token of tokens) {
      token.group.position.set(
        token.basePos.x,
        Math.sin(time * 1.1 + token.phase) * 0.07,
        token.basePos.z,
      );
      token.group.rotation.x = time * token.spin + token.phase;
      token.group.rotation.y = time * token.spin * 1.25;
      token.group.rotation.z = Math.sin(time * 0.7 + token.phase) * 0.35;
    }
  }

  function handleResize(_w: number, _h: number, aspect: number) {
    const narrow = aspect < 1 ? 1 / Math.max(aspect, 0.6) : 1;
    camera.position.set(0, 0, BASE_Z * narrow);
    camera.lookAt(0, 0, 0);
  }

  applyTheme(false);
  handleResize(1, 1, 1);

  return {
    render,
    resize: handleResize,
    theme: applyTheme,
  };
};

export function CareersScene3D({ className = "" }: { className?: string }) {
  const { containerRef, canvasRef } = useThreeScene(initCareersScene);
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

export default CareersScene3D;
