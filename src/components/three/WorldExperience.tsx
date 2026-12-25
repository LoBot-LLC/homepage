"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import * as THREE from "three";

const LIGHT_THEME = {
  bg: new THREE.Color("#ecf9f7"),
  fog: new THREE.Color("#e6f7f4"),
  terrainLow: new THREE.Color("#99f6e4"),
  terrainHigh: new THREE.Color("#0d9488"),
  wire: new THREE.Color("#0f766e"),
  coreA: new THREE.Color("#0d9488"),
  coreB: new THREE.Color("#06b6d4"),
  ring: new THREE.Color("#14b8a6"),
  accent: new THREE.Color("#0ea5e9"),
  emerald: new THREE.Color("#10b981"),
  particle: new THREE.Color("#0d9488"),
};

const DARK_THEME = {
  bg: new THREE.Color("#03080f"),
  fog: new THREE.Color("#040b14"),
  terrainLow: new THREE.Color("#072a30"),
  terrainHigh: new THREE.Color("#2dd4bf"),
  wire: new THREE.Color("#14b8a6"),
  coreA: new THREE.Color("#14b8a6"),
  coreB: new THREE.Color("#38bdf8"),
  ring: new THREE.Color("#2dd4bf"),
  accent: new THREE.Color("#38bdf8"),
  emerald: new THREE.Color("#34d399"),
  particle: new THREE.Color("#5eead4"),
};

const CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying float vDisp;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    float d = sin(position.x * 2.8 + uTime * 1.1) *
              cos(position.y * 2.5 - uTime * 0.85) *
              sin(position.z * 2.7 + uTime * 0.75) * 0.22;
    vDisp = d;
    vec3 pos = position + normal * d;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying float vDisp;
  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.3);
    vec3 col = mix(uColorA, uColorB, clamp(0.4 + vDisp * 3.0 + fresnel * 0.65, 0.0, 1.0));
    float alpha = clamp((0.18 + fresnel * 0.78) * uOpacity, 0.0, 0.95);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Camera waypoints along a 3D spline world journey tied to scroll progress (0 -> 1).
const HOME_CAM_POINTS = [
  new THREE.Vector3(3.4, 2.2, 12.0),   // Chapter 0: Hero — AI Energy Core Orb
  new THREE.Vector3(-4.5, 4.4, 2.0),   // Chapter 1: Volatility Monolith Field
  new THREE.Vector3(5.2, 2.4, -8.5),   // Chapter 2: Harmonic 3D Forecast Ribbons
  new THREE.Vector3(-2.6, 1.6, -21.0), // Chapter 3: Ecosystem Constellation
  new THREE.Vector3(0.0, 0.6, -34.0),  // Chapter 4: Inside the 4-Gate AI Neural Tunnel
];

const HOME_LOOK_POINTS = [
  new THREE.Vector3(1.6, 0.7, 0.0),
  new THREE.Vector3(-1.2, 1.0, -4.5),
  new THREE.Vector3(0.0, 1.0, -14.5),
  new THREE.Vector3(0.0, 0.8, -26.5),
  new THREE.Vector3(0.0, 0.4, -52.0),
];

function getRouteScrollBias(pathname: string): number {
  if (pathname.startsWith("/products")) return 0.46;
  if (pathname.startsWith("/about")) return 0.66;
  if (pathname.startsWith("/policy")) return 0.82;
  if (pathname.startsWith("/careers")) return 0.25;
  if (pathname.startsWith("/blog")) return 0.56;
  return 0.0;
}

/** Persistent full-viewport 3D world canvas with scroll-driven camera spline flythrough. */
export function WorldExperience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglActive, setWebglActive] = useState(true);
  const pathname = usePathname();
  const routeBiasRef = useRef<number>(getRouteScrollBias(pathname));
  const currentBiasRef = useRef<number>(getRouteScrollBias(pathname));

  useEffect(() => {
    routeBiasRef.current = getRouteScrollBias(pathname);
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDarkInit = document.documentElement.classList.contains("dark");
    const pal = isDarkInit ? DARK_THEME : LIGHT_THEME;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: window.innerWidth >= 768,
        alpha: false,
      });
      const gl = renderer.getContext();
      if (!gl || gl.isContextLost()) {
        throw new Error("WebGL context unavailable");
      }
    } catch {
      if (renderer) renderer.dispose();
      canvas.style.display = "none";
      setWebglActive(false);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      canvas.style.display = "none";
      setWebglActive(false);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(pal.bg, 1);

    const scene = new THREE.Scene();
    scene.background = pal.bg.clone();
    const fog = new THREE.FogExp2(pal.fog.getHex(), isDarkInit ? 0.026 : 0.021);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 140);
    const disposables: { dispose: () => void }[] = [];

    // Lighting rig tuned for translucent teal/emerald/cyan volumetric depth
    const amb = new THREE.AmbientLight(0xffffff, isDarkInit ? 0.55 : 0.9);
    const keyLight = new THREE.DirectionalLight(0x5eead4, isDarkInit ? 1.8 : 1.2);
    keyLight.position.set(10, 18, 12);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, isDarkInit ? 1.4 : 0.9);
    rimLight.position.set(-14, 6, -24);
    scene.add(amb, keyLight, rimLight);

    // ─── LAYER 0: Infinite undulating 3D Energy Ocean Floor ───────────────────────
    const floorGeo = new THREE.PlaneGeometry(110, 120, isMobile ? 38 : 64, isMobile ? 38 : 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorBase = Float32Array.from(floorGeo.attributes.position.array as Float32Array);
    const floorMat = new THREE.MeshBasicMaterial({
      color: pal.wire.clone(),
      wireframe: true,
      transparent: true,
      opacity: isDarkInit ? 0.24 : 0.26,
    });
    disposables.push(floorGeo, floorMat);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -3.4, -22);
    scene.add(floorMesh);

    // ─── ZONE 0: Hero AI Energy Core + 3 Gyro Rings + 3 Commodity Sculptures ─────
    const heroGroup = new THREE.Group();
    heroGroup.position.set(2.2, 0.9, 0.0);
    scene.add(heroGroup);

    const coreUniforms = {
      uTime: { value: 0 },
      uColorA: { value: pal.coreA.clone() },
      uColorB: { value: pal.coreB.clone() },
      uOpacity: { value: isDarkInit ? 0.96 : 0.72 },
    };
    const coreGeo = new THREE.IcosahedronGeometry(2.1, 4);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      uniforms: coreUniforms,
      transparent: true,
      depthWrite: false,
    });
    disposables.push(coreGeo, coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    heroGroup.add(coreMesh);

    const coreCageGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.55, 1));
    const coreCageMat = new THREE.LineBasicMaterial({
      color: pal.ring.clone(),
      transparent: true,
      opacity: isDarkInit ? 0.45 : 0.34,
    });
    disposables.push(coreCageGeo, coreCageMat);
    const coreCage = new THREE.LineSegments(coreCageGeo, coreCageMat);
    heroGroup.add(coreCage);

    // Three orbital gyro rings with solid 3D commodity icons (Oil, Power, Water)
    const orbits: { pivot: THREE.Group; speed: number }[] = [];
    const orbitSpecs = [
      { r: 3.45, tube: 0.032, rx: 1.2, ry: 0.3, satGeo: new THREE.CylinderGeometry(0.18, 0.22, 0.45, 10), color: pal.ring },
      { r: 4.15, tube: 0.025, rx: 0.7, ry: -0.9, satGeo: new THREE.OctahedronGeometry(0.28, 0), color: pal.emerald },
      { r: 4.85, tube: 0.022, rx: -1.1, ry: 0.55, satGeo: new THREE.DodecahedronGeometry(0.26, 0), color: pal.accent },
    ];
    orbitSpecs.forEach((spec, idx) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(spec.rx, spec.ry, idx * 0.7);
      const tGeo = new THREE.TorusGeometry(spec.r, spec.tube, 10, 96);
      const tMat = new THREE.MeshBasicMaterial({
        color: spec.color.clone(),
        transparent: true,
        opacity: isDarkInit ? 0.65 : 0.48,
      });
      const satMat = new THREE.MeshStandardMaterial({
        color: spec.color.clone(),
        emissive: spec.color.clone(),
        emissiveIntensity: 0.55,
        metalness: 0.35,
        roughness: 0.25,
      });
      disposables.push(tGeo, tMat, spec.satGeo, satMat);
      pivot.add(new THREE.Mesh(tGeo, tMat));
      const sat = new THREE.Mesh(spec.satGeo, satMat);
      sat.position.set(spec.r, 0, 0);
      pivot.add(sat);
      heroGroup.add(pivot);
      orbits.push({ pivot, speed: 0.24 + idx * 0.09 });
    });

    // ─── ZONE 1: Volatility Monolith Field (Problem Chapter) ─────────────────────
    const monolithGroup = new THREE.Group();
    monolithGroup.position.set(-2.2, -3.2, -5.5);
    scene.add(monolithGroup);

    const monolithMeshes: { mesh: THREE.Mesh; baseH: number; phase: number }[] = [];
    const monoGeo = new THREE.BoxGeometry(0.75, 1, 0.75);
    const monoEdgeGeo = new THREE.EdgesGeometry(monoGeo);
    disposables.push(monoGeo, monoEdgeGeo);

    for (let i = 0; i < 24; i++) {
      const row = Math.floor(i / 6);
      const col = i % 6;
      const baseH = 1.1 + ((i * 37) % 10) * 0.45;
      const mMat = new THREE.MeshStandardMaterial({
        color: i % 5 === 0 ? 0xf43f5e : pal.terrainHigh.getHex(),
        transparent: true,
        opacity: isDarkInit ? 0.42 : 0.3,
        metalness: 0.35,
        roughness: 0.3,
      });
      const eMat = new THREE.LineBasicMaterial({
        color: i % 5 === 0 ? 0xfb7185 : pal.ring.getHex(),
        transparent: true,
        opacity: isDarkInit ? 0.75 : 0.52,
      });
      disposables.push(mMat, eMat);

      const m = new THREE.Mesh(monoGeo, mMat);
      m.position.set((col - 2.5) * 1.9, baseH * 0.5, (row - 1.5) * 1.9);
      m.scale.y = baseH;
      m.add(new THREE.LineSegments(monoEdgeGeo, eMat));
      monolithGroup.add(m);
      monolithMeshes.push({ mesh: m, baseH, phase: i * 0.55 });
    }

    // ─── ZONE 2: 3D Harmonic Scenario Ribbon Waves (Solution / Forecast) ─────────
    const ribbonsGroup = new THREE.Group();
    ribbonsGroup.position.set(0, 0.2, -14.5);
    scene.add(ribbonsGroup);

    const ribbonSpecs = [
      { yOff: 1.8, amp: 1.0, color: pal.emerald, r: 0.085 },
      { yOff: 0.4, amp: 0.75, color: pal.ring, r: 0.11 },
      { yOff: -0.9, amp: 1.15, color: pal.accent, r: 0.08 },
    ];
    ribbonSpecs.forEach((spec, idx) => {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        pts.push(
          new THREE.Vector3(
            (u - 0.5) * 16,
            spec.yOff + Math.sin(u * Math.PI * 2.5 + idx) * spec.amp + u * 1.6,
            Math.cos(u * Math.PI * 1.5 + idx) * 2.4
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tGeo = new THREE.TubeGeometry(curve, 64, spec.r, 10, false);
      const tMat = new THREE.MeshStandardMaterial({
        color: spec.color.clone(),
        emissive: spec.color.clone(),
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: isDarkInit ? 0.85 : 0.68,
      });
      disposables.push(tGeo, tMat);
      ribbonsGroup.add(new THREE.Mesh(tGeo, tMat));
    });

    // ─── ZONE 3: Ecosystem Constellation & Central Prism ─────────────────────────
    const clusterGroup = new THREE.Group();
    clusterGroup.position.set(0.2, 0.8, -26.0);
    scene.add(clusterGroup);

    const prismGeo = new THREE.OctahedronGeometry(1.7, 0);
    const prismMat = new THREE.MeshStandardMaterial({
      color: pal.coreB.clone(),
      emissive: pal.coreA.clone(),
      emissiveIntensity: 0.55,
      wireframe: false,
      transparent: true,
      opacity: isDarkInit ? 0.45 : 0.35,
      roughness: 0.15,
      metalness: 0.7,
    });
    const prismWireGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(2.15, 0));
    const prismWireMat = new THREE.LineBasicMaterial({ color: pal.ring.clone(), transparent: true, opacity: 0.8 });
    disposables.push(prismGeo, prismMat, prismWireGeo, prismWireMat);
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    prismMesh.add(new THREE.LineSegments(prismWireGeo, prismWireMat));
    clusterGroup.add(prismMesh);

    const nodePositions: THREE.Vector3[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: pal.particle.clone() });
    disposables.push(nodeGeo, nodeMat);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rad = 3.2 + (i % 3) * 1.4;
      const y = Math.sin(i * 1.7) * 2.1;
      const p = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.8);
      nodePositions.push(p);
      const n = new THREE.Mesh(nodeGeo, nodeMat);
      n.position.copy(p);
      clusterGroup.add(n);
    }
    const edgeVerts: number[] = [];
    nodePositions.forEach((p, i) => {
      edgeVerts.push(0, 0, 0, p.x, p.y, p.z);
      const next = nodePositions[(i + 1) % nodePositions.length];
      edgeVerts.push(p.x, p.y, p.z, next.x, next.y, next.z);
    });
    const clusterLineGeo = new THREE.BufferGeometry();
    clusterLineGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgeVerts, 3));
    const clusterLineMat = new THREE.LineBasicMaterial({
      color: pal.ring.clone(),
      transparent: true,
      opacity: isDarkInit ? 0.35 : 0.25,
    });
    disposables.push(clusterLineGeo, clusterLineMat);
    clusterGroup.add(new THREE.LineSegments(clusterLineGeo, clusterLineMat));

    // ─── ZONE 4: 4-Gate Neural Warp Tunnel (AI Core Pipeline) ────────────────────
    const tunnelGroup = new THREE.Group();
    tunnelGroup.position.set(0, 0.5, -36.5);
    scene.add(tunnelGroup);

    const gates: THREE.Mesh[] = [];
    for (let g = 0; g < 4; g++) {
      const gGeo = new THREE.TorusGeometry(4.2 - g * 0.25, 0.09, 10, 6);
      const gMat = new THREE.MeshBasicMaterial({
        color: g % 2 === 0 ? pal.ring.clone() : pal.accent.clone(),
        transparent: true,
        opacity: isDarkInit ? 0.72 : 0.5,
      });
      disposables.push(gGeo, gMat);
      const gate = new THREE.Mesh(gGeo, gMat);
      gate.position.z = -g * 5.2;
      gate.rotation.z = g * 0.5;
      tunnelGroup.add(gate);
      gates.push(gate);
    }

    // ─── GLOBAL DEEP STAR / DATA PARTICLE FIELD ──────────────────────────────────
    const pCount = isMobile ? 220 : 480;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 44;
      pPos[i * 3 + 1] = Math.random() * 14 - 3;
      pPos[i * 3 + 2] = 16 - Math.random() * 76;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: pal.particle.clone(),
      size: isDarkInit ? 0.14 : 0.11,
      transparent: true,
      opacity: isDarkInit ? 0.72 : 0.52,
      depthWrite: false,
    });
    disposables.push(pGeo, pMat);
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Camera spline paths
    const camCurve = new THREE.CatmullRomCurve3(HOME_CAM_POINTS);
    const lookCurve = new THREE.CatmullRomCurve3(HOME_LOOK_POINTS);

    // Live scroll + pointer tracking
    let targetScroll = 0;
    let smoothScroll = 0;
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    onScroll();

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };

    // Seamless Light <-> Dark transitions via GSAP
    const applyTheme = (dark: boolean) => {
      const next = dark ? DARK_THEME : LIGHT_THEME;
      gsap.to(scene.background as THREE.Color, { r: next.bg.r, g: next.bg.g, b: next.bg.b, duration: 0.7, overwrite: "auto" });
      gsap.to(fog.color, { r: next.fog.r, g: next.fog.g, b: next.fog.b, duration: 0.7, overwrite: "auto" });
      gsap.to(floorMat, { opacity: dark ? 0.2 : 0.16, duration: 0.7, overwrite: "auto" });
      gsap.to(floorMat.color, { r: next.wire.r, g: next.wire.g, b: next.wire.b, duration: 0.7, overwrite: "auto" });
      gsap.to(coreUniforms.uOpacity, { value: dark ? 0.96 : 0.72, duration: 0.7, overwrite: "auto" });
      gsap.to(pMat, { opacity: dark ? 0.72 : 0.52, duration: 0.7, overwrite: "auto" });
      amb.intensity = dark ? 0.55 : 0.9;
      keyLight.intensity = dark ? 1.8 : 1.2;
      if (prefersReduced) renderer.render(scene, camera);
    };

    const themeObs = new MutationObserver(() => {
      applyTheme(document.documentElement.classList.contains("dark"));
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const startTime = performance.now();

    const tick = () => {
      if (document.hidden) return;
      const t = prefersReduced ? 0.3 : (performance.now() - startTime) * 0.001;

      smoothScroll += (targetScroll - smoothScroll) * 0.065;
      currentBiasRef.current += (routeBiasRef.current - currentBiasRef.current) * 0.04;
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      // Blend route preset offset with live page scroll progress
      const u = Math.min(Math.max(currentBiasRef.current * 0.55 + smoothScroll * (1 - currentBiasRef.current * 0.45), 0), 0.999);

      camCurve.getPointAt(u, tmpPos);
      lookCurve.getPointAt(u, tmpLook);
      camera.position.set(
        tmpPos.x + mouse.x * 1.15,
        tmpPos.y - mouse.y * 0.55,
        tmpPos.z
      );
      camera.lookAt(tmpLook.x + mouse.x * 0.4, tmpLook.y - mouse.y * 0.25, tmpLook.z);

      // Animate core & orbital gyro rings
      coreUniforms.uTime.value = t;
      coreMesh.rotation.y = t * 0.22;
      coreCage.rotation.y = -t * 0.14;
      coreCage.rotation.x = t * 0.08;
      orbits.forEach(({ pivot, speed }, i) => {
        pivot.rotation.z = t * speed * (i % 2 === 0 ? 1 : -1) + i * 0.7;
      });

      // Animate undulating 3D energy ocean terrain
      if (!prefersReduced) {
        const posAttr = floorGeo.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < arr.length; i += 3) {
          const bx = floorBase[i];
          const bz = floorBase[i + 2];
          arr[i + 1] =
            Math.sin(bx * 0.14 + t * 0.9) * Math.cos(bz * 0.12 - t * 0.65) * 1.15 +
            Math.sin((bx + bz) * 0.08 + smoothScroll * 6.0) * 0.55;
        }
        posAttr.needsUpdate = true;
      }

      // Animate volatility monolith pillars
      monolithMeshes.forEach(({ mesh, baseH, phase }) => {
        const h = Math.max(0.45, baseH + Math.sin(t * 1.3 + phase) * 0.7);
        mesh.scale.y = h;
        mesh.position.y = h * 0.5;
      });

      // Animate ribbons, ecosystem prism, tunnel gates & particles
      ribbonsGroup.rotation.y = Math.sin(t * 0.28) * 0.14;
      prismMesh.rotation.y = t * 0.32;
      prismMesh.rotation.x = Math.sin(t * 0.4) * 0.2;
      clusterGroup.rotation.y = -t * 0.08;
      gates.forEach((g, idx) => {
        g.rotation.z = t * (0.28 + idx * 0.07) * (idx % 2 === 0 ? 1 : -1) + idx * 0.5;
      });
      particles.rotation.y = t * 0.015;

      renderer.render(scene, camera);
    };

    tick();
    if (!prefersReduced) {
      gsap.ticker.add(tick);
    }

    return () => {
      gsap.ticker.remove(tick);
      themeObs.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <>
      {!webglActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(circle_at_72%_24%,rgba(20,184,166,0.22),transparent_44%),radial-gradient(circle_at_18%_78%,rgba(14,165,233,0.16),transparent_46%)]"
        >
          <div
            className="absolute inset-x-[-20%] bottom-[-18%] h-[62vh] opacity-35 dark:opacity-28"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(15,118,110,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,118,110,0.45) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
              transform: "perspective(520px) rotateX(62deg)",
              transformOrigin: "center bottom",
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent 95%)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent 95%)",
            }}
          />
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
    </>
  );
}
