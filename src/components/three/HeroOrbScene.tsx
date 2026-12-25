"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import * as THREE from "three";

export type HeroSceneVariant = "home" | "product" | "about" | "careers" | "policy" | "blog";

type Props = {
  variant?: HeroSceneVariant;
  className?: string;
};

const ORB_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uDistort;
  varying vec3 vNormal;
  varying float vDisplacement;

  float wave(vec3 p) {
    return sin(p.x * 2.7 + uTime * 1.1) *
           cos(p.y * 2.4 - uTime * 0.9) *
           sin(p.z * 2.6 + uTime * 0.7);
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float d = wave(position) * uDistort;
    vDisplacement = d;
    vec3 displaced = position + normal * d;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const ORB_FRAGMENT = /* glsl */ `
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying float vDisplacement;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
    float mixFactor = clamp(0.5 + vDisplacement * 3.5 + fresnel * 0.45, 0.0, 1.0);
    vec3 col = mix(uColor1, uColor2, mixFactor);
    float alpha = (0.28 + fresnel * 0.62) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

const VARIANT_CONFIG: Record<
  HeroSceneVariant,
  { color1: string; color2: string; ringColor: string; accentColor: string; distort: number; wireScale: number }
> = {
  home: {
    color1: "#0d9488",
    color2: "#5eead4",
    ringColor: "#14b8a6",
    accentColor: "#38bdf8",
    distort: 0.14,
    wireScale: 1.18,
  },
  product: {
    color1: "#0f766e",
    color2: "#2dd4bf",
    ringColor: "#38bdf8",
    accentColor: "#34d399",
    distort: 0.16,
    wireScale: 1.24,
  },
  about: {
    color1: "#0e7490",
    color2: "#5eead4",
    ringColor: "#22d3ee",
    accentColor: "#14b8a6",
    distort: 0.11,
    wireScale: 1.22,
  },
  careers: {
    color1: "#0d9488",
    color2: "#34d399",
    ringColor: "#2dd4bf",
    accentColor: "#818cf8",
    distort: 0.13,
    wireScale: 1.2,
  },
  policy: {
    color1: "#0f766e",
    color2: "#38bdf8",
    ringColor: "#14b8a6",
    accentColor: "#2dd4bf",
    distort: 0.09,
    wireScale: 1.26,
  },
  blog: {
    color1: "#115e59",
    color2: "#2dd4bf",
    ringColor: "#38bdf8",
    accentColor: "#a5f3fc",
    distort: 0.12,
    wireScale: 1.19,
  },
};

export function HeroOrbScene({ variant = "home", className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cfg = VARIANT_CONFIG[variant];

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 360;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "h-full w-full block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    camera.position.z = 5.4;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: { dispose: () => void }[] = [];

    // 1. Fluidic AI/Energy core orb with custom vertex-displacement GLSL shader
    const coreGeo =
      variant === "policy"
        ? new THREE.IcosahedronGeometry(1.18, 4)
        : variant === "product"
          ? new THREE.TorusKnotGeometry(0.9, 0.28, 128, 24, 2, 3)
          : new THREE.SphereGeometry(1.18, 48, 48);
    disposables.push(coreGeo);

    const orbUniforms = {
      uTime: { value: 0 },
      uDistort: { value: cfg.distort },
      uColor1: { value: new THREE.Color(cfg.color1) },
      uColor2: { value: new THREE.Color(cfg.color2) },
      uOpacity: { value: document.documentElement.classList.contains("dark") ? 0.92 : 0.72 },
    };

    const coreMat = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX,
      fragmentShader: ORB_FRAGMENT,
      uniforms: orbUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    disposables.push(coreMat);

    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 2. Crisp geodesic / circuit wireframe lattice representing AI & open-source architecture
    const wireGeo =
      variant === "policy"
        ? new THREE.OctahedronGeometry(1.55, 1)
        : variant === "careers"
          ? new THREE.DodecahedronGeometry(1.52, 0)
          : variant === "about"
            ? new THREE.IcosahedronGeometry(1.48, 1)
            : new THREE.IcosahedronGeometry(1.42, 1);
    const wireEdges = new THREE.EdgesGeometry(wireGeo);
    wireGeo.dispose();
    disposables.push(wireEdges);

    const wireMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(cfg.ringColor),
      transparent: true,
      opacity: document.documentElement.classList.contains("dark") ? 0.42 : 0.34,
    });
    disposables.push(wireMat);

    const wireFrame = new THREE.LineSegments(wireEdges, wireMat);
    wireFrame.scale.setScalar(cfg.wireScale * 0.85);
    rootGroup.add(wireFrame);

    // 3. Orbital rings representing commodities (Oil, Electricity, Water) / roles / network layers
    const ringsGroup = new THREE.Group();
    rootGroup.add(ringsGroup);

    const ringConfigs = [
      { radius: 1.95, tube: 0.014, rx: 1.25, ry: 0.25, color: cfg.ringColor },
      { radius: 2.28, tube: 0.012, rx: 0.85, ry: -0.75, color: cfg.accentColor },
      { radius: 2.55, tube: 0.01, rx: -1.1, ry: 0.65, color: cfg.color2 },
    ];

    const ringNodes: { pivot: THREE.Group; speed: number }[] = [];

    ringConfigs.forEach((rc, idx) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(rc.rx, rc.ry, idx * 0.4);

      const torusGeo = new THREE.TorusGeometry(rc.radius, rc.tube, 12, 96);
      const torusMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(rc.color),
        transparent: true,
        opacity: document.documentElement.classList.contains("dark") ? 0.55 : 0.4,
      });
      disposables.push(torusGeo, torusMat);
      pivot.add(new THREE.Mesh(torusGeo, torusMat));

      // Orbiting satellite node
      const nodeGeo = new THREE.SphereGeometry(0.085 - idx * 0.012, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(rc.color) });
      disposables.push(nodeGeo, nodeMat);
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(rc.radius, 0, 0);
      pivot.add(node);

      ringsGroup.add(pivot);
      ringNodes.push({ pivot, speed: 0.28 + idx * 0.12 });
    });

    // 4. Deep drifting particle constellation (data points / market signals)
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(cfg.color2),
      size: 0.045,
      transparent: true,
      opacity: document.documentElement.classList.contains("dark") ? 0.72 : 0.5,
      depthWrite: false,
    });
    disposables.push(pGeo, pMat);
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Theme reactivity
    const updateThemeOpacity = () => {
      const dark = document.documentElement.classList.contains("dark");
      orbUniforms.uOpacity.value = dark ? 0.92 : 0.72;
      wireMat.opacity = dark ? 0.42 : 0.34;
      pMat.opacity = dark ? 0.72 : 0.5;
    };
    const themeObserver = new MutationObserver(updateThemeOpacity);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Smooth GSAP entrance animation
    if (!prefersReduced) {
      rootGroup.scale.setScalar(0.6);
      gsap.to(rootGroup.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.25,
        ease: "expo.out",
      });
    }

    // Pointer parallax
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Pause rendering when scrolled offscreen or tab hidden
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    // Responsive sizing
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 2 || h < 2) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const start = performance.now();
    const tick = () => {
      if (!isVisible || document.hidden) return;
      const t = (performance.now() - start) * 0.001;
      orbUniforms.uTime.value = prefersReduced ? 0.4 : t;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      if (!prefersReduced) {
        coreMesh.rotation.y = t * 0.2 + mouse.x * 0.35;
        coreMesh.rotation.x = t * 0.1 + mouse.y * 0.25;
        wireFrame.rotation.y = -t * 0.14;
        wireFrame.rotation.z = t * 0.07;
        particles.rotation.y = t * 0.06;
        rootGroup.rotation.y = mouse.x * 0.22;
        rootGroup.rotation.x = mouse.y * 0.14;

        ringNodes.forEach(({ pivot, speed }, i) => {
          pivot.rotation.z = t * speed * (i % 2 === 0 ? 1 : -1) + i * 0.4;
        });
      }

      renderer.render(scene, camera);
    };

    tick();
    if (!prefersReduced) {
      gsap.ticker.add(tick);
    }

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
