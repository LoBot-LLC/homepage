"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Lightweight simplex-inspired fBM fluid shader with pointer ripple and theme blending.
const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform float uDark;
  uniform float uHueShift;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec3 uBgColor;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
     -0.577350269189626,
      0.024390243902439
    );
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    float freq = 1.0;
    for (int i = 0; i < 4; i++) {
      value += amp * snoise(p * freq);
      p = mat2(0.8, 0.6, -0.6, 0.8) * p;
      freq *= 1.9;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 mouse = (uMouse - 0.5) * aspect;

    // Gentle pointer ripple distortion
    float dMouse = length(uv - mouse);
    float ripple = sin(dMouse * 10.0 - uTime * 2.2) * exp(-dMouse * 3.4) * 0.055;
    uv += normalize(uv - mouse + vec2(0.0001)) * ripple;

    // Slow domain-warped fluid field modulated by scroll
    float t = uTime * 0.14;
    vec2 flow = uv * 1.15 + vec2(uScroll * 0.35, -uScroll * 0.55 + uHueShift);
    vec2 q = vec2(
      fbm(flow + vec2(0.0, t)),
      fbm(flow + vec2(5.2, 1.3 - t * 0.8))
    );
    vec2 r = vec2(
      fbm(flow + 1.8 * q + vec2(1.7 + t * 0.5, 9.2)),
      fbm(flow + 1.8 * q + vec2(8.3, 2.8 + t * 0.4))
    );

    float f = fbm(flow + 1.45 * r);
    float wave = smoothstep(-0.65, 0.85, f);
    float ridge = smoothstep(0.1, 0.9, abs(r.x - q.y));

    vec3 fluid = mix(uColorA, uColorB, wave);
    fluid = mix(fluid, uColorC, ridge * 0.55);

    // Subtle pointer caustic highlight
    float glow = exp(-dMouse * 2.6) * (0.14 + 0.1 * uDark);
    fluid += uColorC * glow;

    // Keep edges calmer so foreground typography stays crisp and legible
    float vignette = 1.0 - smoothstep(0.25, 1.25, length((vUv - 0.5) * vec2(1.05, 1.1)));
    float blendStrength = mix(0.16, 0.34, uDark) * (0.55 + 0.45 * vignette);

    vec3 col = mix(uBgColor, fluid, blendStrength);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const ROUTE_SHIFT: Record<string, number> = {
  "/": 0.0,
  "/products": 1.1,
  "/products/tecnoindicator": 1.4,
  "/about": 2.3,
  "/policy": 3.4,
  "/careers": 4.2,
  "/blog": 5.0,
};

const LIGHT_PALETTE = {
  bg: new THREE.Color("#f8fcfd"),
  a: new THREE.Color("#99f6e4"),
  b: new THREE.Color("#bae6fd"),
  c: new THREE.Color("#2dd4bf"),
};

const DARK_PALETTE = {
  bg: new THREE.Color("#05070d"),
  a: new THREE.Color("#0f766e"),
  b: new THREE.Color("#0c4a6e"),
  c: new THREE.Color("#2dd4bf"),
};

function getRouteShift(pathname: string): number {
  if (pathname in ROUTE_SHIFT) return ROUTE_SHIFT[pathname];
  if (pathname.startsWith("/blog/")) return 5.4;
  return 0.6;
}

export function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const uniformsRef = useRef<{
    uTime: { value: number };
    uResolution: { value: THREE.Vector2 };
    uMouse: { value: THREE.Vector2 };
    uScroll: { value: number };
    uDark: { value: number };
    uHueShift: { value: number };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uColorC: { value: THREE.Color };
    uBgColor: { value: THREE.Color };
  } | null>(null);

  // Smoothly shift fluid domain when navigating between routes.
  useEffect(() => {
    const uniforms = uniformsRef.current;
    if (!uniforms) return;
    gsap.to(uniforms.uHueShift, {
      value: getRouteShift(pathname),
      duration: 1.4,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDarkInitial = document.documentElement.classList.contains("dark");
    const initPalette = isDarkInitial ? DARK_PALETTE : LIGHT_PALETTE;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      // Headless or restricted environments without WebGL gracefully fall back to CSS gradients.
      canvas.style.display = "none";
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uScroll: { value: 0 },
      uDark: { value: isDarkInitial ? 1 : 0 },
      uHueShift: { value: getRouteShift(window.location.pathname) },
      uColorA: { value: initPalette.a.clone() },
      uColorB: { value: initPalette.b.clone() },
      uColorC: { value: initPalette.c.clone() },
      uBgColor: { value: initPalette.bg.clone() },
    };
    uniformsRef.current = uniforms;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    let targetScroll = 0;
    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = window.scrollY / maxScroll;
    };
    onScroll();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.5));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };

    // React seamlessly to Light/Dark theme toggles on <html>.
    const tweenTheme = (dark: boolean) => {
      const pal = dark ? DARK_PALETTE : LIGHT_PALETTE;
      gsap.to(uniforms.uDark, { value: dark ? 1 : 0, duration: 0.7, ease: "power2.out", overwrite: "auto" });
      gsap.to(uniforms.uBgColor.value, { r: pal.bg.r, g: pal.bg.g, b: pal.bg.b, duration: 0.7, overwrite: "auto" });
      gsap.to(uniforms.uColorA.value, { r: pal.a.r, g: pal.a.g, b: pal.a.b, duration: 0.7, overwrite: "auto" });
      gsap.to(uniforms.uColorB.value, { r: pal.b.r, g: pal.b.g, b: pal.b.b, duration: 0.7, overwrite: "auto" });
      gsap.to(uniforms.uColorC.value, { r: pal.c.r, g: pal.c.g, b: pal.c.b, duration: 0.7, overwrite: "auto" });
      if (prefersReduced) {
        renderer.render(scene, camera);
      }
    };

    const observer = new MutationObserver(() => {
      tweenTheme(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    // Sync single render tick with GSAP's ticker to eliminate jitter.
    const startTime = performance.now();
    const renderTick = () => {
      if (isHidden) return;
      const elapsed = (performance.now() - startTime) * 0.001;
      uniforms.uTime.value = prefersReduced ? 0.5 : elapsed;
      uniforms.uMouse.value.lerp(targetMouse, 0.06);
      uniforms.uScroll.value += (targetScroll - uniforms.uScroll.value) * 0.06;
      renderer.render(scene, camera);
    };

    // Render one initial frame immediately.
    renderTick();

    if (!prefersReduced) {
      gsap.ticker.add(renderTick);
    }

    return () => {
      gsap.ticker.remove(renderTick);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      uniformsRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
