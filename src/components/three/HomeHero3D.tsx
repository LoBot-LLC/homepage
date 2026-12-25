"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const MAX_DPR = 2;
const BASE_Z = 7.0;
const STATIC_TIME = 1.15;
const GLOBE_R = 1.62;

type HeroPalette = {
  wire: number;
  wireOpacity: number;
  dots: number;
  dotsOpacity: number;
  fill: number;
  fillOpacity: number;
  atmosphere: number;
  atmosphereIntensity: number;
  arc: number;
  arcOpacity: number;
  ring: number;
  ringOpacity: number;
  core: number;
  coreAccent: number;
  halo: number;
  haloOpacity: number;
  packets: number[];
};

const LIGHT_PALETTE: HeroPalette = {
  wire: 0x0f766e,
  wireOpacity: 0.3,
  dots: 0x0d9488,
  dotsOpacity: 0.7,
  fill: 0x99f6e4,
  fillOpacity: 0.2,
  atmosphere: 0x5eead4,
  atmosphereIntensity: 0.55,
  arc: 0x0f766e,
  arcOpacity: 0.45,
  ring: 0x14b8a6,
  ringOpacity: 0.22,
  core: 0x14b8a6,
  coreAccent: 0x0284c7,
  halo: 0x2dd4bf,
  haloOpacity: 0.55,
  packets: [0x0d9488, 0x059669, 0x0284c7, 0x0ea5e9],
};

const DARK_PALETTE: HeroPalette = {
  wire: 0x2dd4bf,
  wireOpacity: 0.38,
  dots: 0x5eead4,
  dotsOpacity: 0.85,
  fill: 0x115e59,
  fillOpacity: 0.22,
  atmosphere: 0x2dd4bf,
  atmosphereIntensity: 0.85,
  arc: 0x2dd4bf,
  arcOpacity: 0.55,
  ring: 0x5eead4,
  ringOpacity: 0.28,
  core: 0x2dd4bf,
  coreAccent: 0x818cf8,
  halo: 0x2dd4bf,
  haloOpacity: 0.85,
  packets: [0x2dd4bf, 0x34d399, 0x818cf8, 0x38bdf8],
};

const ATMOSPHERE_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const ATMOSPHERE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
  float glow = pow(clamp(rim, 0.0, 1.0), 2.6) * uIntensity;
  gl_FragColor = vec4(uColor * glow, glow);
}
`;

// [lat, lon] in degrees
const ARC_DEFS: [[number, number], [number, number]][] = [
  [[38, -95], [50, 8]],
  [[50, 8], [30, 105]],
  [[30, 105], [-22, 135]],
  [[40, -75], [-24, -46]],
  [[-24, -46], [6, 22]],
  [[6, 22], [30, 105]],
  [[-22, 135], [38, -95]],
];

function latLon(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  return new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon) * radius,
    Math.sin(lat) * radius,
    Math.cos(lat) * Math.sin(lon) * radius,
  );
}

function makeGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.72)");
    g.addColorStop(0.55, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

type Packet = {
  curve: THREE.QuadraticBezierCurve3;
  speed: number;
  offset: number;
  sprite: THREE.Sprite;
  baseScale: number;
  phase: number;
};

type Satellite = { radius: number; base: number; speed: number; sprite: THREE.Sprite; baseScale: number };

function initScene(container: HTMLDivElement, canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, reduced: boolean) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, BASE_Z);

  const tiltGroup = new THREE.Group();
  scene.add(tiltGroup);

  const system = new THREE.Group();
  system.rotation.set(0.3, 0, -0.18);
  tiltGroup.add(system);

  const root = document.documentElement;
  let running = false;

  // --- Globe ---------------------------------------------------------------
  const globeGeo = new THREE.IcosahedronGeometry(GLOBE_R, 3);
  const wireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.wire,
    transparent: true,
    opacity: LIGHT_PALETTE.wireOpacity,
    depthWrite: false,
  });
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(globeGeo), wireMat);
  wire.renderOrder = 2;
  system.add(wire);

  const dotsGeo = new THREE.IcosahedronGeometry(GLOBE_R * 1.004, 2);
  const dotsMat = new THREE.PointsMaterial({
    color: LIGHT_PALETTE.dots,
    size: 0.032,
    sizeAttenuation: true,
    transparent: true,
    opacity: LIGHT_PALETTE.dotsOpacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dots = new THREE.Points(dotsGeo, dotsMat);
  dots.renderOrder = 3;
  system.add(dots);

  const fillMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.fill,
    transparent: true,
    opacity: LIGHT_PALETTE.fillOpacity,
    depthWrite: false,
  });
  const fill = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R * 0.985, 48, 48), fillMat);
  fill.renderOrder = 0;
  system.add(fill);

  const atmosphereMat = new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERT,
    fragmentShader: ATMOSPHERE_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(LIGHT_PALETTE.atmosphere) },
      uIntensity: { value: LIGHT_PALETTE.atmosphereIntensity },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R * 1.14, 40, 40), atmosphereMat);
  atmosphere.renderOrder = 5;
  system.add(atmosphere);

  // --- Glow texture shared by core halo and packets ------------------------
  const glowTex = makeGlowTexture();

  // --- Arcs + packets ------------------------------------------------------
  const arcMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.arc,
    transparent: true,
    opacity: LIGHT_PALETTE.arcOpacity,
    depthWrite: false,
  });

  const packets: Packet[] = [];
  const packetMats: THREE.SpriteMaterial[] = [];
  const arcEnds: [THREE.Vector3, THREE.Vector3][] = [];

  ARC_DEFS.forEach(([a, b], arcIdx) => {
    const start = latLon(a[0], a[1], GLOBE_R * 1.01);
    const end = latLon(b[0], b[1], GLOBE_R * 1.01);
    arcEnds.push([start, end]);
    const angle = start.angleTo(end);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(GLOBE_R + 0.22 + angle * 0.5);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(44));
    const line = new THREE.Line(arcGeo, arcMat);
    line.renderOrder = 4;
    system.add(line);

    const perArc = arcIdx < 4 ? 2 : 1;
    for (let j = 0; j < perArc; j++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: LIGHT_PALETTE.packets[(arcIdx + j) % LIGHT_PALETTE.packets.length],
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      packetMats.push(mat);
      const sprite = new THREE.Sprite(mat);
      const baseScale = 0.28 + (j % 2) * 0.08;
      sprite.scale.setScalar(baseScale);
      sprite.renderOrder = 7;
      system.add(sprite);
      packets.push({
        curve,
        speed: 0.07 + ((arcIdx * 3 + j * 5) % 7) * 0.012,
        offset: ((arcIdx * 0.17 + j * 0.44) % 1 + 1) % 1,
        sprite,
        baseScale,
        phase: arcIdx * 1.3 + j * 2.1,
      });
    }
  });

  // Node markers at arc endpoints (small static glows on the surface)
  const nodeMats: THREE.SpriteMaterial[] = [];
  const nodeSeen = new Set<string>();
  arcEnds.forEach(([s, e], idx) => {
    for (const p of [s, e]) {
      const key = `${p.x.toFixed(2)}:${p.y.toFixed(2)}:${p.z.toFixed(2)}`;
      if (nodeSeen.has(key)) continue;
      nodeSeen.add(key);
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: LIGHT_PALETTE.packets[(idx + 1) % LIGHT_PALETTE.packets.length],
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      nodeMats.push(mat);
      const s = new THREE.Sprite(mat);
      s.position.copy(p);
      s.scale.setScalar(0.24);
      s.renderOrder = 6;
      system.add(s);
    }
  });

  // --- Orbiting rings + satellites -----------------------------------------
  const ringMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.ring,
    transparent: true,
    opacity: LIGHT_PALETTE.ringOpacity,
    depthWrite: false,
  });
  const satellites: Satellite[] = [];

  const orbitDefs: { radius: number; tiltX: number; tiltZ: number; speed: number; base: number; colorIdx: number }[] = [
    { radius: 2.0, tiltX: 1.15, tiltZ: 0.35, speed: 0.32, base: 0.6, colorIdx: 0 },
    { radius: 2.32, tiltX: 1.75, tiltZ: -0.55, speed: -0.22, base: 2.1, colorIdx: 2 },
  ];

  orbitDefs.forEach((def) => {
    const orbit = new THREE.Group();
    orbit.rotation.x = def.tiltX;
    orbit.rotation.z = def.tiltZ;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(def.radius, 0.0045, 5, 128), ringMat);
    torus.rotation.x = Math.PI / 2;
    torus.renderOrder = 1;
    orbit.add(torus);

    const spin = new THREE.Group();
    const satMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: LIGHT_PALETTE.packets[def.colorIdx % LIGHT_PALETTE.packets.length],
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    packetMats.push(satMat);
    const sprite = new THREE.Sprite(satMat);
    const baseScale = 0.36;
    sprite.scale.setScalar(baseScale);
    sprite.position.set(Math.cos(def.base) * def.radius, 0, Math.sin(def.base) * def.radius);
    sprite.renderOrder = 7;
    spin.add(sprite);
    orbit.add(spin);
    system.add(orbit);
    satellites.push({ radius: def.radius, base: def.base, speed: def.speed, sprite, baseScale });
  });

  // --- Central AI core -----------------------------------------------------
  const coreGroup = new THREE.Group();
  system.add(coreGroup);

  const coreMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.core,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), coreMat);
  core.renderOrder = 8;
  coreGroup.add(core);

  const coreWireMat = new THREE.LineBasicMaterial({
    color: LIGHT_PALETTE.coreAccent,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.5, 0)), coreWireMat);
  coreWire.renderOrder = 9;
  coreGroup.add(coreWire);

  const ringCoreMat = new THREE.MeshBasicMaterial({
    color: LIGHT_PALETTE.coreAccent,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const coreRingGeo = new THREE.TorusGeometry(0.62, 0.006, 5, 72);
  const coreRingA = new THREE.Mesh(coreRingGeo, ringCoreMat);
  const coreRingB = new THREE.Mesh(coreRingGeo, ringCoreMat);
  coreRingA.renderOrder = 9;
  coreRingB.renderOrder = 9;
  coreRingB.scale.setScalar(1.18);
  coreGroup.add(coreRingA, coreRingB);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: LIGHT_PALETTE.halo,
    transparent: true,
    opacity: LIGHT_PALETTE.haloOpacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(2.3);
  halo.renderOrder = 10;
  coreGroup.add(halo);

  let haloOpacity = LIGHT_PALETTE.haloOpacity;

  // --- Theme ---------------------------------------------------------------
  function applyTheme() {
    const p = root.classList.contains("dark") ? DARK_PALETTE : LIGHT_PALETTE;
    wireMat.color.setHex(p.wire);
    wireMat.opacity = p.wireOpacity;
    dotsMat.color.setHex(p.dots);
    dotsMat.opacity = p.dotsOpacity;
    fillMat.color.setHex(p.fill);
    fillMat.opacity = p.fillOpacity;
    (atmosphereMat.uniforms.uColor.value as THREE.Color).setHex(p.atmosphere);
    atmosphereMat.uniforms.uIntensity.value = p.atmosphereIntensity;
    arcMat.color.setHex(p.arc);
    arcMat.opacity = p.arcOpacity;
    ringMat.color.setHex(p.ring);
    ringMat.opacity = p.ringOpacity;
    coreMat.color.setHex(p.core);
    coreWireMat.color.setHex(p.coreAccent);
    ringCoreMat.color.setHex(p.coreAccent);
    ringCoreMat.opacity = p.ringOpacity + 0.12;
    haloMat.color.setHex(p.halo);
    haloOpacity = p.haloOpacity;
    packetMats.forEach((m, i) => m.color.setHex(p.packets[i % p.packets.length]));
    nodeMats.forEach((m, i) => m.color.setHex(p.packets[(i + 1) % p.packets.length]));
    if (!running) renderFrame(STATIC_TIME);
  }

  // --- Pointer parallax ----------------------------------------------------
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  function onPointerMove(e: PointerEvent) {
    target.x = THREE.MathUtils.clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
    target.y = THREE.MathUtils.clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
  }

  if (!reduced) window.addEventListener("pointermove", onPointerMove, { passive: true });

  // --- Render --------------------------------------------------------------
  const tmpVec = new THREE.Vector3();

  function renderFrame(time: number) {
    system.rotation.y = time * 0.14;
    tiltGroup.rotation.x = pointer.y * 0.14;
    tiltGroup.rotation.y = pointer.x * 0.3;

    const pulse = 1 + Math.sin(time * 2.4) * 0.05;
    core.scale.setScalar(pulse);
    core.rotation.y = time * 0.55;
    core.rotation.x = Math.sin(time * 0.4) * 0.2;
    coreWire.rotation.y = -time * 0.8;
    coreWire.rotation.x = time * 0.35;
    coreRingA.rotation.set(1.2 + time * 0.25, 0, time * 0.18);
    coreRingB.rotation.set(-0.7, time * 0.34, 0.5);
    haloMat.opacity = haloOpacity * (0.86 + 0.14 * Math.sin(time * 2.2));
    halo.scale.setScalar(2.3 * (1 + Math.sin(time * 1.7) * 0.03));

    for (const p of packets) {
      const t = ((p.offset + time * p.speed) % 1 + 1) % 1;
      p.curve.getPointAt(t, tmpVec);
      p.sprite.position.copy(tmpVec);
      p.sprite.scale.setScalar(p.baseScale * (0.85 + 0.25 * Math.sin(time * 4 + p.phase)));
    }

    for (const s of satellites) {
      const a = s.base + time * s.speed;
      s.sprite.position.set(Math.cos(a) * s.radius, 0, Math.sin(a) * s.radius);
      s.sprite.scale.setScalar(s.baseScale * (0.9 + 0.15 * Math.sin(time * 3 + s.base)));
    }

    renderer.render(scene, camera);
  }

  // --- Sizing --------------------------------------------------------------
  function resize() {
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = camera.aspect < 1 ? 1 / Math.max(camera.aspect, 0.6) : 1;
    camera.position.z = BASE_Z * narrow;
    camera.updateProjectionMatrix();
    if (!running) renderFrame(STATIC_TIME);
  }

  // --- Loop + pause control ------------------------------------------------
  let raf = 0;
  let lastTime = 0;
  let elapsed = 0;
  let isVisible = document.visibilityState === "visible";
  let onScreen = true;

  function frame(now: number) {
    raf = 0;
    if (!isVisible || !onScreen) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;
    const ease = Math.min(1, dt * 4);
    pointer.x += (target.x - pointer.x) * ease;
    pointer.y += (target.y - pointer.y) * ease;
    renderFrame(elapsed);
    raf = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (reduced || raf || !isVisible || !onScreen) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onVisibility() {
    isVisible = document.visibilityState === "visible";
    if (isVisible) startLoop();
    else stopLoop();
  }
  document.addEventListener("visibilitychange", onVisibility);

  const io = new IntersectionObserver(
    (entries) => {
      onScreen = entries[0]?.isIntersecting ?? true;
      if (onScreen) startLoop();
      else stopLoop();
    },
    { threshold: 0 },
  );
  io.observe(container);

  const ro = new ResizeObserver(() => resize());
  ro.observe(container);

  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });

  resize();
  applyTheme();
  running = !reduced;
  if (reduced) {
    stopLoop();
    renderFrame(STATIC_TIME);
  } else {
    startLoop();
  }

  return () => {
    running = false;
    stopLoop();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", onVisibility);
    io.disconnect();
    ro.disconnect();
    themeObserver.disconnect();

    globeGeo.dispose();
    dotsGeo.dispose();
    glowTex.dispose();

    scene.traverse((obj) => {
      const meshLike = obj as THREE.Mesh;
      if (meshLike.geometry) meshLike.geometry.dispose();
      const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    packetMats.forEach((m) => m.dispose());
    nodeMats.forEach((m) => m.dispose());
    scene.clear();
    renderer.dispose();
  };
}

export function HomeHero3D({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const containerEl = containerRef.current;
    const canvasEl = canvasRef.current;
    if (!containerEl || !canvasEl || typeof window === "undefined") return;
    const container: HTMLDivElement = containerEl;
    const canvas: HTMLCanvasElement = canvasEl;

    let dispose: (() => void) | null = null;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function start() {
      dispose?.();
      dispose = null;
      canvas.style.display = "";

      let gl: WebGL2RenderingContext | null = null;
      try {
        gl = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          depth: true,
          stencil: false,
          powerPreference: "high-performance",
        });
      } catch {
        gl = null;
      }
      if (!gl) {
        canvas.style.display = "none";
        return;
      }

      try {
        dispose = initScene(container, canvas, gl, motionQuery.matches);
      } catch {
        dispose = null;
      }
      if (!dispose) canvas.style.display = "none";
    }

    start();
    const onMotionChange = () => start();
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      dispose?.();
      dispose = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full ${className}`}
    >
      <div className="hero-orb-fallback pointer-events-none absolute inset-0" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}

export default HomeHero3D;
