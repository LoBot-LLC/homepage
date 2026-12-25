"use client";

import * as THREE from "three";
import {
  glowBlending,
  makeGlowTexture,
  useThreeScene,
  type PointerState,
  type SceneInit,
} from "./useSceneHost";

type AboutPalette = {
  wire: number;
  wireOpacity: number;
  fill: number;
  fillOpacity: number;
  ring: number;
  ringOpacity: number;
  link: number;
  linkOpacity: number;
  nodes: number[];
  core: number;
  coreAccent: number;
  halo: number;
  haloOpacity: number;
  stars: number;
  starsOpacity: number;
};

const LIGHT_PALETTE: AboutPalette = {
  wire: 0x0f766e,
  wireOpacity: 0.42,
  fill: 0x5eead4,
  fillOpacity: 0.14,
  ring: 0x14b8a6,
  ringOpacity: 0.24,
  link: 0x0d9488,
  linkOpacity: 0.42,
  nodes: [0x0d9488, 0x059669, 0x0284c7, 0x14b8a6],
  core: 0x14b8a6,
  coreAccent: 0x0284c7,
  halo: 0x2dd4bf,
  haloOpacity: 0.5,
  stars: 0x0d9488,
  starsOpacity: 0.35,
};

const DARK_PALETTE: AboutPalette = {
  wire: 0x2dd4bf,
  wireOpacity: 0.52,
  fill: 0x0f766e,
  fillOpacity: 0.22,
  ring: 0x5eead4,
  ringOpacity: 0.26,
  link: 0x2dd4bf,
  linkOpacity: 0.48,
  nodes: [0x2dd4bf, 0x34d399, 0x818cf8, 0x38bdf8],
  core: 0x2dd4bf,
  coreAccent: 0x5eead4,
  halo: 0x2dd4bf,
  haloOpacity: 0.78,
  stars: 0x5eead4,
  starsOpacity: 0.5,
};

const BASE_Z = 6.4;

// Orbiting nodes forming an "open-source company constellation".
const NODE_DEFS = [
  { lat: 30, lon: 20, r: 1.62, speed: 0.2, phase: 0.0, color: 0 },
  { lat: 8, lon: 75, r: 1.78, speed: 0.16, phase: 1.2, color: 1 },
  { lat: -20, lon: 130, r: 1.6, speed: 0.24, phase: 2.4, color: 2 },
  { lat: -35, lon: 190, r: 1.7, speed: 0.18, phase: 3.1, color: 0 },
  { lat: -6, lon: 245, r: 1.86, speed: 0.21, phase: 4.0, color: 3 },
  { lat: 40, lon: 300, r: 1.58, speed: 0.19, phase: 5.2, color: 1 },
  { lat: 3, lon: 340, r: 1.82, speed: 0.17, phase: 0.9, color: 2 },
  { lat: -48, lon: 35, r: 1.66, speed: 0.23, phase: 2.0, color: 3 },
  { lat: 48, lon: 150, r: 1.72, speed: 0.15, phase: 3.7, color: 0 },
  { lat: -14, lon: 285, r: 1.55, speed: 0.26, phase: 4.8, color: 1 },
];

const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 0],
  [0, 5],
  [2, 7],
  [4, 9],
];

const initAboutScene: SceneInit = ({ scene, camera }) => {
  const tilt = new THREE.Group();
  scene.add(tilt);
  const system = new THREE.Group();
  system.rotation.set(0.2, 0, -0.12);
  tilt.add(system);

  const glowTex = makeGlowTexture();

  // --- Faceted central icosahedron ----------------------------------------
  const solidGeo = new THREE.IcosahedronGeometry(0.78, 1);
  const wireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.wire,
    transparent: true,
    opacity: LIGHT_PALETTE.wireOpacity,
    depthWrite: false,
  });
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(solidGeo), wireMat);
  wire.renderOrder = 3;
  system.add(wire);

  const fillMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.fill,
    transparent: true,
    opacity: LIGHT_PALETTE.fillOpacity,
    depthWrite: false,
  });
  const fill = new THREE.Mesh(solidGeo, fillMat);
  fill.renderOrder = 2;
  system.add(fill);

  const coreMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.core,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 1), coreMat);
  core.renderOrder = 6;
  system.add(core);

  const coreWireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.coreAccent,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const coreWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.48, 0)),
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
  halo.scale.setScalar(2.3);
  halo.renderOrder = 5;
  system.add(halo);

  // --- Collaboration rings -------------------------------------------------
  const ringMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.ring,
    transparent: true,
    opacity: LIGHT_PALETTE.ringOpacity,
    depthWrite: false,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.006, 5, 128), ringMat);
  ringA.rotation.set(1.15, 0.2, 0.3);
  ringA.renderOrder = 1;
  system.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.005, 5, 128), ringMat);
  ringB.rotation.set(-0.75, 0.5, 0.9);
  ringB.renderOrder = 1;
  system.add(ringB);

  // --- Orbiting team/collaboration nodes ----------------------------------
  const nodeMats: THREE.SpriteMaterial[] = [];
  const nodeSprites: THREE.Sprite[] = [];
  const nodeScales: number[] = [];
  NODE_DEFS.forEach((def, i) => {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: LIGHT_PALETTE.nodes[def.color % LIGHT_PALETTE.nodes.length],
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: glowBlending(false),
    });
    nodeMats.push(mat);
    const sprite = new THREE.Sprite(mat);
    const baseScale = 0.24 + (i % 3) * 0.05;
    sprite.scale.setScalar(baseScale);
    sprite.renderOrder = 8;
    system.add(sprite);
    nodeSprites.push(sprite);
    nodeScales.push(baseScale);
  });

  const linkGeo = new THREE.BufferGeometry();
  const linkPositions = new Float32Array(LINKS.length * 6);
  linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPositions, 3).setUsage(THREE.DynamicDrawUsage));
  const linkMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.link,
    transparent: true,
    opacity: LIGHT_PALETTE.linkOpacity,
    depthWrite: false,
  });
  const links = new THREE.LineSegments(linkGeo, linkMat);
  links.frustumCulled = false;
  links.renderOrder = 4;
  system.add(links);

  // --- Distant stars -------------------------------------------------------
  const STAR_COUNT = 64;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const y = 1 - (2 * i) / STAR_COUNT;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963;
    const r = 2.35 + (i % 5) * 0.14;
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
    linkMat.color.setHex(p.link);
    linkMat.opacity = p.linkOpacity;
    coreMat.color.setHex(p.core);
    coreMat.blending = glowBlending(dark);
    coreWireMat.color.setHex(p.coreAccent);
    haloMat.color.setHex(p.halo);
    haloOpacity = p.haloOpacity;
    haloMat.blending = glowBlending(dark);
    starMat.color.setHex(p.stars);
    starMat.opacity = p.starsOpacity;
    starMat.blending = glowBlending(dark);
    nodeMats.forEach((m, i) => {
      m.color.setHex(p.nodes[NODE_DEFS[i].color % p.nodes.length]);
      m.blending = glowBlending(dark);
    });
  }

  const nodePositions = NODE_DEFS.map(() => new THREE.Vector3());

  function render(time: number, pointer: PointerState) {
    system.rotation.y = time * 0.15;
    tilt.rotation.x = pointer.y * 0.12;
    tilt.rotation.y = pointer.x * 0.22;

    const pulse = 1 + Math.sin(time * 2.2) * 0.05;
    core.scale.setScalar(pulse);
    core.rotation.set(time * 0.3, time * 0.55, 0);
    coreWire.rotation.set(time * 0.35, -time * 0.72, 0);
    haloMat.opacity = haloOpacity * (0.86 + 0.14 * Math.sin(time * 2.1));
    halo.scale.setScalar(2.3 * (1 + Math.sin(time * 1.6) * 0.03));
    ringA.rotation.z = 0.3 + time * 0.08;

    for (let i = 0; i < NODE_DEFS.length; i++) {
      const def = NODE_DEFS[i];
      const lat = THREE.MathUtils.degToRad(def.lat) + Math.sin(time * 0.55 + def.phase) * 0.06;
      const lon = THREE.MathUtils.degToRad(def.lon) + time * def.speed;
      const r = def.r + Math.sin(time * 0.8 + def.phase) * 0.04;
      const x = Math.cos(lat) * Math.cos(lon) * r;
      const y = Math.sin(lat) * r;
      const z = Math.cos(lat) * Math.sin(lon) * r;
      nodePositions[i].set(x, y, z);
      const sprite = nodeSprites[i];
      sprite.position.set(x, y, z);
      sprite.scale.setScalar(nodeScales[i] * (0.88 + 0.2 * Math.sin(time * 3 + def.phase)));
    }

    for (let i = 0; i < LINKS.length; i++) {
      const [a, b] = LINKS[i];
      const pa = nodePositions[a];
      const pb = nodePositions[b];
      const o = i * 6;
      linkPositions[o] = pa.x;
      linkPositions[o + 1] = pa.y;
      linkPositions[o + 2] = pa.z;
      linkPositions[o + 3] = pb.x;
      linkPositions[o + 4] = pb.y;
      linkPositions[o + 5] = pb.z;
    }
    linkGeo.attributes.position.needsUpdate = true;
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

export function AboutScene3D({ className = "" }: { className?: string }) {
  const { containerRef, canvasRef } = useThreeScene(initAboutScene);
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

export default AboutScene3D;
