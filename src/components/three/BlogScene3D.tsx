"use client";

import * as THREE from "three";
import {
  glowBlending,
  makeGlowTexture,
  useThreeScene,
  type PointerState,
  type SceneInit,
} from "./useSceneHost";

type BlogPalette = {
  card: number;
  cardFillOpacity: number;
  edge: number;
  edgeOpacity: number;
  ink: number;
  inkOpacity: number;
  link: number;
  linkOpacity: number;
  ring: number;
  ringOpacity: number;
  hub: number;
  halo: number;
  haloOpacity: number;
  stars: number;
  starsOpacity: number;
};

const LIGHT_PALETTE: BlogPalette = {
  card: 0x0f766e,
  cardFillOpacity: 0.12,
  edge: 0x0f766e,
  edgeOpacity: 0.75,
  ink: 0x0d9488,
  inkOpacity: 0.6,
  link: 0x0d9488,
  linkOpacity: 0.34,
  ring: 0x14b8a6,
  ringOpacity: 0.16,
  hub: 0x14b8a6,
  halo: 0x2dd4bf,
  haloOpacity: 0.42,
  stars: 0x0d9488,
  starsOpacity: 0.3,
};

const DARK_PALETTE: BlogPalette = {
  card: 0x2dd4bf,
  cardFillOpacity: 0.16,
  edge: 0x5eead4,
  edgeOpacity: 0.8,
  ink: 0x2dd4bf,
  inkOpacity: 0.7,
  link: 0x2dd4bf,
  linkOpacity: 0.4,
  ring: 0x5eead4,
  ringOpacity: 0.18,
  hub: 0x2dd4bf,
  halo: 0x2dd4bf,
  haloOpacity: 0.62,
  stars: 0x5eead4,
  starsOpacity: 0.46,
};

const BASE_Z = 6.6;

// Floating "article" cards orbiting as a connected knowledge graph.
const CARD_DEFS = [
  { lat: 28, lon: 15, r: 1.62, speed: 0.1, phase: 0.2, tiltX: 0.12, tiltZ: 0.2 },
  { lat: 4, lon: 80, r: 1.92, speed: 0.08, phase: 1.1, tiltX: -0.15, tiltZ: -0.18 },
  { lat: -22, lon: 140, r: 1.7, speed: 0.12, phase: 2.0, tiltX: 0.18, tiltZ: 0.14 },
  { lat: 30, lon: 200, r: 1.78, speed: 0.09, phase: 2.8, tiltX: -0.1, tiltZ: 0.24 },
  { lat: -8, lon: 255, r: 1.66, speed: 0.11, phase: 3.6, tiltX: 0.14, tiltZ: -0.2 },
  { lat: -30, lon: 310, r: 1.95, speed: 0.07, phase: 4.4, tiltX: -0.18, tiltZ: 0.1 },
  { lat: 12, lon: 350, r: 1.74, speed: 0.1, phase: 5.2, tiltX: 0.08, tiltZ: -0.16 },
  { lat: -42, lon: 55, r: 1.88, speed: 0.09, phase: 0.7, tiltX: 0.16, tiltZ: 0.12 },
];

const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

type CardState = {
  group: THREE.Group;
  def: (typeof CARD_DEFS)[number];
};

const initBlogScene: SceneInit = ({ scene, camera }) => {
  const tilt = new THREE.Group();
  scene.add(tilt);
  const system = new THREE.Group();
  system.rotation.set(0.14, 0, -0.08);
  tilt.add(system);

  const glowTex = makeGlowTexture();

  // --- Shared document geometry + materials -------------------------------
  const cardGeo = new THREE.BoxGeometry(0.58, 0.78, 0.04);
  const edgeGeo = new THREE.EdgesGeometry(cardGeo);
  const inkGeo = new THREE.BoxGeometry(1, 0.018, 0.012);

  const fillMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.card,
    transparent: true,
    opacity: LIGHT_PALETTE.cardFillOpacity,
    depthWrite: false,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.edge,
    transparent: true,
    opacity: LIGHT_PALETTE.edgeOpacity,
    depthWrite: false,
  });
  const inkMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.ink,
    transparent: true,
    opacity: LIGHT_PALETTE.inkOpacity,
    depthWrite: false,
  });

  const cards: CardState[] = [];
  CARD_DEFS.forEach((def) => {
    const group = new THREE.Group();

    const mesh = new THREE.Mesh(cardGeo, fillMat);
    mesh.renderOrder = 3;
    group.add(mesh);

    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.renderOrder = 4;
    group.add(edges);

    // Stylized text lines on the card face.
    const lineDefs = [
      { y: 0.24, width: 0.28, x: -0.15 },
      { y: 0.13, width: 0.42, x: -0.08 },
      { y: 0.02, width: 0.34, x: -0.12 },
      { y: -0.09, width: 0.4, x: -0.09 },
      { y: -0.2, width: 0.24, x: -0.17 },
    ];
    lineDefs.forEach((line) => {
      const ink = new THREE.Mesh(inkGeo, inkMat);
      ink.position.set(line.x, line.y, 0.026);
      ink.scale.x = line.width;
      ink.renderOrder = 4;
      group.add(ink);
    });

    system.add(group);
    cards.push({ group, def });
  });

  // --- Connecting knowledge links -----------------------------------------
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
  links.renderOrder = 2;
  system.add(links);

  // --- Central knowledge hub ----------------------------------------------
  const hubMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.hub,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), hubMat);
  hub.renderOrder = 5;
  system.add(hub);
  const hubWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.36, 0)),
    edgeMat,
  );
  hubWire.renderOrder = 6;
  system.add(hubWire);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: LIGHT_PALETTE.halo,
    transparent: true,
    opacity: LIGHT_PALETTE.haloOpacity,
    depthWrite: false,
    blending: glowBlending(false),
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(1.9);
  halo.renderOrder = 4;
  system.add(halo);

  // --- Depth rings ---------------------------------------------------------
  const ringMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.ring,
    transparent: true,
    opacity: LIGHT_PALETTE.ringOpacity,
    depthWrite: false,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.005, 5, 128), ringMat);
  ringA.rotation.set(1.2, 0.2, 0.3);
  system.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.005, 5, 128), ringMat);
  ringB.rotation.set(-0.7, 0.5, 0.9);
  system.add(ringB);

  // --- Distant stars -------------------------------------------------------
  const STAR_COUNT = 52;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const y = 1 - (2 * i) / STAR_COUNT;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963;
    const r = 2.5 + (i % 4) * 0.15;
    starPositions[i * 3] = Math.cos(theta) * radius * r;
    starPositions[i * 3 + 1] = y * r;
    starPositions[i * 3 + 2] = Math.sin(theta) * radius * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: LIGHT_PALETTE.stars,
    size: 0.03,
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
    fillMat.color.setHex(p.card);
    fillMat.opacity = p.cardFillOpacity;
    edgeMat.color.setHex(p.edge);
    edgeMat.opacity = p.edgeOpacity;
    inkMat.color.setHex(p.ink);
    inkMat.opacity = p.inkOpacity;
    linkMat.color.setHex(p.link);
    linkMat.opacity = p.linkOpacity;
    ringMat.color.setHex(p.ring);
    ringMat.opacity = p.ringOpacity;
    hubMat.color.setHex(p.hub);
    hubMat.blending = glowBlending(dark);
    haloMat.color.setHex(p.halo);
    haloOpacity = p.haloOpacity;
    haloMat.blending = glowBlending(dark);
    starMat.color.setHex(p.stars);
    starMat.opacity = p.starsOpacity;
    starMat.blending = glowBlending(dark);
  }

  const cardPositions = CARD_DEFS.map(() => new THREE.Vector3());

  function render(time: number, pointer: PointerState) {
    system.rotation.y = time * 0.11;
    tilt.rotation.x = pointer.y * 0.12;
    tilt.rotation.y = pointer.x * 0.22;

    const pulse = 1 + Math.sin(time * 2.4) * 0.08;
    hub.scale.setScalar(pulse);
    hub.rotation.set(time * 0.4, time * 0.55, 0);
    hubWire.rotation.set(time * 0.3, -time * 0.6, 0);
    haloMat.opacity = haloOpacity * (0.86 + 0.14 * Math.sin(time * 2));
    halo.scale.setScalar(1.9 * (1 + Math.sin(time * 1.7) * 0.04));

    for (let i = 0; i < cards.length; i++) {
      const { group, def } = cards[i];
      const lat = THREE.MathUtils.degToRad(def.lat) + Math.sin(time * 0.5 + def.phase) * 0.05;
      const lon = THREE.MathUtils.degToRad(def.lon) + time * def.speed;
      const r = def.r + Math.sin(time * 0.7 + def.phase) * 0.04;
      const x = Math.cos(lat) * Math.cos(lon) * r;
      const y = Math.sin(lat) * r + Math.sin(time * 0.9 + def.phase) * 0.07;
      const z = Math.cos(lat) * Math.sin(lon) * r;

      group.position.set(x, y, z);
      group.rotation.set(
        def.tiltX + Math.sin(time * 0.45 + def.phase) * 0.08,
        Math.PI / 2 - lon,
        def.tiltZ + Math.sin(time * 0.55 + def.phase) * 0.07,
      );
      cardPositions[i].set(x, y, z);
    }

    for (let i = 0; i < LINKS.length; i++) {
      const [a, b] = LINKS[i];
      const pa = cardPositions[a];
      const pb = cardPositions[b];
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

export function BlogScene3D({ className = "" }: { className?: string }) {
  const { containerRef, canvasRef } = useThreeScene(initBlogScene);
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

export default BlogScene3D;
