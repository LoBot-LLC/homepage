"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Site-wide 3D fluid background.
 *
 * A single plane filling clip space, rendered with an orthographic camera.
 * All the work happens in the fragment shader: simplex-noise fBm with two
 * layers of domain warping produces an organic "fluid ink" look in LoBot's
 * teal/emerald/cyan palette. The canvas is fixed, pointer-transparent and
 * sits behind all content; CSS keeps it subtle (dimmer in light mode) so
 * body text stays readable in both themes.
 *
 * Fails silent: if WebGL is unavailable the canvas element is removed and
 * the site renders normally without it.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uDark;
  uniform vec2 uRes;
  varying vec2 vUv;

  // Ashima Arts / Stefan Gustavson 2D simplex noise (MIT).
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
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
    float amplitude = 0.55;
    for (int i = 0; i < 5; i++) {
      value += amplitude * snoise(p);
      p = p * 2.02 + vec2(11.7, 5.3);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.2;

    float t = uTime * 0.05;
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0) * 0.9;

    // Two rounds of domain warping -> fluid ink swirls.
    vec2 q = vec2(fbm(p + vec2(0.0, 0.0) + t), fbm(p + vec2(5.2, 1.3) - t * 0.8));
    vec2 r = vec2(
      fbm(p + 1.8 * q + vec2(1.7, 9.2) + 0.18 * t + m),
      fbm(p + 1.8 * q + vec2(8.3, 2.8) - 0.14 * t - m)
    );
    float f = fbm(p + 2.2 * r);
    f = f * 0.5 + 0.5;

    // Soft glow that follows the (lerped) pointer.
    float md = distance((uv - 0.5) * vec2(aspect, 1.0), (uMouse - 0.5) * vec2(aspect, 1.0));
    float glow = exp(-4.5 * md * md);

    vec3 col;
    if (uDark < 0.5) {
      // Light mode: pale mint / teal washes on near-white.
      vec3 base = vec3(0.988, 0.996, 0.992);           // near white
      vec3 mid  = vec3(0.800, 0.984, 0.945);           // brand-100 ccfbf1
      vec3 deep = vec3(0.055, 0.580, 0.529);           // brand-600 0d9488
      vec3 cyan = vec3(0.055, 0.455, 0.549);           // cyan-700 0e7490
      col = mix(base, mid, smoothstep(0.15, 0.95, f));
      col = mix(col, deep, 0.35 * smoothstep(0.55, 1.0, length(r)) * smoothstep(0.4, 0.9, f));
      col = mix(col, cyan, 0.18 * smoothstep(0.6, 1.0, q.y));
      col = mix(col, mid, glow * 0.35);
    } else {
      // Dark mode: teal / emerald / cyan glows on the deep page ink.
      vec3 base = vec3(0.020, 0.027, 0.051);           // #05070d
      vec3 mid  = vec3(0.059, 0.463, 0.431);           // brand-700 0f766e
      vec3 glowC = vec3(0.176, 0.831, 0.749);          // brand-400 2dd4bf
      vec3 cyan = vec3(0.086, 0.306, 0.412);           // cyan-800-ish
      col = mix(base, cyan, smoothstep(0.1, 0.9, q.x));
      col = mix(col, mid, 0.6 * smoothstep(0.35, 0.95, f));
      col = mix(col, glowC, 0.30 * smoothstep(0.6, 1.0, length(r)));
      col = mix(col, glowC, glow * 0.18);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function FluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      // No WebGL: remove the canvas so the site renders normally without it.
      canvas.remove();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uDark: { value: document.documentElement.classList.contains("dark") ? 1 : 0 },
        uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geometry, material));

    const setDPR = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      material.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
    };
    setDPR();

    // --- Theme tracking -------------------------------------------------
    const darkObserver = new MutationObserver(() => {
      material.uniforms.uDark.value = document.documentElement.classList.contains("dark") ? 1 : 0;
    });
    darkObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // --- Pointer (lerped) -----------------------------------------------
    const mouseTarget = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      mouseTarget.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // --- Resize ----------------------------------------------------------
    window.addEventListener("resize", setDPR);

    // --- Reduced motion --------------------------------------------------
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const renderFrame = (time: number) => {
      // Lerp the pointer uniform for smooth, organic drift.
      material.uniforms.uMouse.value.lerp(mouseTarget, 0.045);
      material.uniforms.uTime.value = time / 1000;
      renderer.render(scene, camera);
    };

    let raf = 0;
    let running = false;
    const start = () => {
      if (running || reducedQuery.matches) return;
      running = true;
      const loop = (time: number) => {
        renderFrame(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onReducedChange = () => {
      if (reducedQuery.matches) {
        // Freeze on a single static frame.
        stop();
        renderFrame(material.uniforms.uTime.value * 1000);
      } else {
        start();
      }
    };
    reducedQuery.addEventListener("change", onReducedChange);

    if (reducedQuery.matches) {
      // Static frame only — no continuous animation.
      renderFrame(12_000);
    } else {
      start();
    }

    // --- Cleanup ----------------------------------------------------------
    return () => {
      stop();
      reducedQuery.removeEventListener("change", onReducedChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", setDPR);
      darkObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-30 dark:opacity-45"
    />
  );
}