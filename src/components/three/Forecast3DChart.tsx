"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";

type Commodity = "oil" | "power" | "water";

type Spec = {
  label: string;
  unit: string;
  color: number;
  hex: string;
  hexDark: string;
  hexLight: string;
  accent: string;
  base: number[];
};

const DATA: Record<Commodity, Spec> = {
  oil: {
    label: "Brent Crude",
    unit: "$/bbl",
    color: 0x0d9488,
    hex: "#0d9488",
    hexDark: "#0f766e",
    hexLight: "#5eead4",
    accent: "text-teal-700 dark:text-teal-300",
    base: [74, 79, 83, 80, 88, 92, 95, 91, 98, 104],
  },
  power: {
    label: "Electricity",
    unit: "¢/kWh",
    color: 0x059669,
    hex: "#059669",
    hexDark: "#047857",
    hexLight: "#6ee7b7",
    accent: "text-emerald-700 dark:text-emerald-300",
    base: [16, 17, 19, 20, 22, 21, 24, 26, 27, 29],
  },
  water: {
    label: "Water",
    unit: "$/m³",
    color: 0x0284c7,
    hex: "#0284c7",
    hexDark: "#0369a1",
    hexLight: "#7dd3fc",
    accent: "text-sky-700 dark:text-sky-300",
    base: [2.1, 2.25, 2.4, 2.55, 2.7, 2.9, 3.05, 3.2, 3.4, 3.65],
  },
};

type Vec3 = { x: number; y: number; z: number };

/** High-DPI 2D canvas renderer using real 3D rotation & perspective projection math (fallback when WebGL is unavailable or blocked). */
function startCanvas2D3DEngine(
  container: HTMLDivElement,
  stateRef: React.MutableRefObject<{ commodity: Commodity; horizon: number }>,
  dragRef: React.MutableRefObject<{ dragging: boolean; lastX: number; yaw: number; targetYaw: number }>
): () => void {
  const canvas = document.createElement("canvas");
  canvas.className = "h-full w-full block cursor-grab active:cursor-grabbing";
  container.innerHTML = "";
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const currentHeights = new Array(10).fill(0.5);

  let width = container.clientWidth || 560;
  let height = container.clientHeight || 300;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(container.clientWidth, 240);
    height = Math.max(container.clientHeight, 220);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const project = (v: Vec3, yaw: number, pitch: number) => {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const rx = v.x * cosY - v.z * sinY;
    const rz1 = v.x * sinY + v.z * cosY;

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const ry = v.y * cosP - rz1 * sinP;
    const rz = v.y * sinP + rz1 * cosP;

    const camDist = 11.2;
    const fov = Math.min(width * 0.92, height * 1.65);
    const depth = camDist + rz;
    const scale = fov / Math.max(depth, 1.5);
    return {
      x: width * 0.5 + rx * scale,
      y: height * 0.72 - ry * scale,
      z: depth,
    };
  };

  const drawPoly = (pts: { x: number; y: number }[], fill: string | CanvasGradient, stroke?: string, lw = 1) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  const start = performance.now();
  const render = () => {
    const dark = document.documentElement.classList.contains("dark");
    const t = prefersReduced ? 0.4 : (performance.now() - start) * 0.001;
    const { commodity, horizon } = stateRef.current;
    const spec = DATA[commodity];

    if (!dragRef.current.dragging && !prefersReduced) {
      dragRef.current.targetYaw += 0.0012;
      // Keep yaw gently oscillating near a hero 3/4 view so labels always stay readable.
      if (dragRef.current.targetYaw > 0.52) dragRef.current.targetYaw = -0.52;
    }
    dragRef.current.yaw += (dragRef.current.targetYaw - dragRef.current.yaw) * 0.08;
    const yaw = dragRef.current.yaw;
    const pitch = 0.36;

    ctx.clearRect(0, 0, width, height);

    // 1. Perspective 3D floor grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = dark ? "rgba(45, 212, 191, 0.22)" : "rgba(13, 148, 136, 0.22)";
    for (let gx = -5; gx <= 5; gx += 1) {
      const a = project({ x: gx * 0.9, y: 0, z: -2.2 }, yaw, pitch);
      const b = project({ x: gx * 0.9, y: 0, z: 2.2 }, yaw, pitch);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let gz = -2; gz <= 2; gz += 1) {
      const a = project({ x: -4.5, y: 0, z: gz * 1.1 }, yaw, pitch);
      const b = project({ x: 4.5, y: 0, z: gz * 1.1 }, yaw, pitch);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Back vertical scale lines
    const maxVal = Math.max(...spec.base);
    const minVal = Math.min(...spec.base) * 0.55;
    for (let g = 1; g <= 3; g++) {
      const gy = (g / 3) * 3.1;
      const a = project({ x: -4.5, y: gy, z: -2.2 }, yaw, pitch);
      const b = project({ x: 4.5, y: gy, z: -2.2 }, yaw, pitch);
      ctx.strokeStyle = dark ? "rgba(148, 232, 224, 0.14)" : "rgba(15, 118, 110, 0.14)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Smooth bar heights & sort back-to-front (painter's algorithm)
    const barsData = spec.base.map((val, i) => {
      const norm = (val - minVal) / (maxVal - minVal);
      const target = i < horizon ? 0.72 + norm * 2.45 : 0.18;
      const wave = prefersReduced ? 0 : Math.sin(t * 1.7 + i * 0.55) * 0.06;
      currentHeights[i] += (target - currentHeights[i]) * 0.1;
      const h = Math.max(0.14, currentHeights[i] + wave);
      const x = (i - 4.5) * 0.88;
      const centerP = project({ x, y: h * 0.5, z: 0 }, yaw, pitch);
      return { i, val, x, h, zDepth: centerP.z, active: i < horizon };
    });

    barsData.sort((a, b) => b.zDepth - a.zDepth);

    const bw = 0.28;
    const bd = 0.28;
    const strokeCol = dark ? "rgba(153, 246, 228, 0.75)" : "rgba(255, 255, 255, 0.8)";

    barsData.forEach(({ i, val, x, h, active }) => {
      const v000 = project({ x: x - bw, y: 0, z: -bd }, yaw, pitch);
      const v100 = project({ x: x + bw, y: 0, z: -bd }, yaw, pitch);
      const v101 = project({ x: x + bw, y: 0, z: bd }, yaw, pitch);
      const v001 = project({ x: x - bw, y: 0, z: bd }, yaw, pitch);
      const v010 = project({ x: x - bw, y: h, z: -bd }, yaw, pitch);
      const v110 = project({ x: x + bw, y: h, z: -bd }, yaw, pitch);
      const v111 = project({ x: x + bw, y: h, z: bd }, yaw, pitch);
      const v011 = project({ x: x - bw, y: h, z: bd }, yaw, pitch);

      const alpha = active ? (dark ? 0.92 : 0.88) : dark ? 0.24 : 0.22;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Soft ground drop shadow
      drawPoly([v000, v100, v101, v001], dark ? "rgba(0,0,0,0.4)" : "rgba(15,118,110,0.16)");

      // Side faces (left/right based on yaw)
      if (yaw >= 0) {
        drawPoly([v000, v001, v011, v010], spec.hexDark, strokeCol, 0.8);
        drawPoly([v100, v101, v111, v110], spec.hexDark, strokeCol, 0.6);
      } else {
        drawPoly([v100, v101, v111, v110], spec.hexDark, strokeCol, 0.8);
        drawPoly([v000, v001, v011, v010], spec.hexDark, strokeCol, 0.6);
      }
      // Front face with vertical luminance gradient
      const frontGrad = ctx.createLinearGradient(0, v011.y, 0, v001.y);
      frontGrad.addColorStop(0, active ? spec.hexLight : spec.hex);
      frontGrad.addColorStop(1, spec.hex);
      drawPoly([v001, v101, v111, v011], frontGrad, strokeCol, 0.9);
      // Specular top cap
      drawPoly([v010, v110, v111, v011], active ? spec.hexLight : spec.hex, strokeCol, 1);

      ctx.restore();

      // Year labels directly below floor base
      const lbl = project({ x, y: -0.05, z: 1.55 }, yaw, pitch);
      ctx.font = i === horizon - 1 ? "700 11px ui-monospace, monospace" : "600 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle =
        i === horizon - 1
          ? dark ? "#5eead4" : "#0f766e"
          : active
            ? dark ? "rgba(226,248,245,0.85)" : "rgba(15,23,42,0.7)"
            : dark ? "rgba(148,163,184,0.4)" : "rgba(100,116,139,0.45)";
      ctx.fillText(`Y${i + 1}`, lbl.x, lbl.y);

      // Selected horizon floating value pin
      if (i === horizon - 1) {
        const tip = project({ x, y: h + 0.55, z: 0 }, yaw, pitch);
        const tag = `${val} ${spec.unit}`;
        ctx.font = "700 11px ui-monospace, monospace";
        const tw = ctx.measureText(tag).width + 14;
        ctx.fillStyle = dark ? "rgba(4, 24, 34, 0.92)" : "rgba(15, 23, 42, 0.9)";
        ctx.beginPath();
        ctx.roundRect(tip.x - tw / 2, tip.y - 20, tw, 22, 6);
        ctx.fill();
        ctx.strokeStyle = spec.hexLight;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(tag, tip.x, tip.y - 5);
      }
    });

    // 3. Animated 3D scenario ribbons (OPT, AVG, MAX)
    const orderedBars = [...barsData].sort((a, b) => a.i - b.i);
    const drawCurve = (yOffset: number, zOffset: number, color: string, lw: number, dashed = false) => {
      ctx.beginPath();
      orderedBars.forEach((b, idx) => {
        const p = project({ x: b.x, y: Math.max(0.25, b.h + yOffset), z: zOffset }, yaw, pitch);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw glowing curve nodes
      orderedBars.forEach((b) => {
        if (!b.active) return;
        const p = project({ x: b.x, y: Math.max(0.25, b.h + yOffset), z: zOffset }, yaw, pitch);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });
    };

    drawCurve(-0.22, 0.65, dark ? "#34d399" : "#059669", 2.2);
    drawCurve(0.18, 0.0, dark ? "#2dd4bf" : "#0d9488", 2.6);
    drawCurve(0.62, -0.75, dark ? "#38bdf8" : "#0284c7", 2.0, true);

    // 4. Sweeping vertical holographic scan plane
    const maxSpan = Math.max(horizon - 1, 1);
    const scanX = -4.5 * 0.88 + ((Math.sin(t * 0.85) + 1) * 0.5) * maxSpan * 0.88;
    const sp1 = project({ x: scanX, y: 0, z: -1.1 }, yaw, pitch);
    const sp2 = project({ x: scanX, y: 3.4, z: -1.1 }, yaw, pitch);
    const sp3 = project({ x: scanX, y: 3.4, z: 1.1 }, yaw, pitch);
    const sp4 = project({ x: scanX, y: 0, z: 1.1 }, yaw, pitch);
    drawPoly([sp1, sp2, sp3, sp4], dark ? "rgba(94,234,212,0.14)" : "rgba(13,148,136,0.11)", dark ? "rgba(94,234,212,0.55)" : "rgba(13,148,136,0.35)", 1);
  };

  render();
  gsap.ticker.add(render);

  return () => {
    gsap.ticker.remove(render);
    ro.disconnect();
  };
}

/** Interactive 3D energy forecast chart: uses Three.js WebGL with seamless automatic 3D Canvas-2D fallback. */
export function Forecast3DChart({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [commodity, setCommodity] = useState<Commodity>("oil");
  const [horizon, setHorizon] = useState<number>(10);
  const [engineLabel, setEngineLabel] = useState<"WEBGL 3D" | "ISO 3D">("WEBGL 3D");

  const stateRef = useRef({ commodity: "oil" as Commodity, horizon: 10 });
  const dragRef = useRef({ dragging: false, lastX: 0, yaw: -0.24, targetYaw: -0.24 });

  useEffect(() => {
    stateRef.current = { commodity, horizon };
  }, [commodity, horizon]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 300;

    let cleanupFallback: (() => void) | null = null;
    const switchToFallback = () => {
      if (cleanupFallback) return;
      setEngineLabel("ISO 3D");
      cleanupFallback = startCanvas2D3DEngine(container, stateRef, dragRef);
    };

    const onDown = (e: PointerEvent) => {
      dragRef.current.dragging = true;
      dragRef.current.lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (dragRef.current.dragging) {
        dragRef.current.targetYaw += (e.clientX - dragRef.current.lastX) * 0.008;
        dragRef.current.lastX = e.clientX;
      }
    };
    const onUp = () => {
      dragRef.current.dragging = false;
    };

    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let renderer: THREE.WebGLRenderer | null = null;
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      gl = renderer.getContext();
      if (!gl || gl.isContextLost()) {
        throw new Error("WebGL context unavailable");
      }
    } catch {
      if (renderer) renderer.dispose();
      switchToFallback();
      return () => {
        container.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (cleanupFallback) cleanupFallback();
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "h-full w-full block cursor-grab active:cursor-grabbing";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      switchToFallback();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0.4, 4.3, 10.6);
    camera.lookAt(0, 1.15, 0);

    const stage = new THREE.Group();
    scene.add(stage);

    const disposables: { dispose: () => void }[] = [];

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const key = new THREE.DirectionalLight(0x99f6e4, 2.0);
    key.position.set(6, 12, 9);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rim.position.set(-8, 5, -6);
    scene.add(key, rim);

    // Base holographic grid deck
    const grid = new THREE.GridHelper(11, 12, 0x0d9488, 0x14b8a6);
    const gMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.36;
      disposables.push(m);
    });
    disposables.push(grid.geometry);
    stage.add(grid);

    // 10-year 3D extruded bar cityscape
    const bars: THREE.Mesh[] = [];
    const barGeo = new THREE.BoxGeometry(0.5, 1, 0.5);
    const edgeGeo = new THREE.EdgesGeometry(barGeo);
    disposables.push(barGeo, edgeGeo);

    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0d9488,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.32,
        transparent: true,
        opacity: 0.92,
        roughness: 0.25,
        metalness: 0.3,
      });
      const eMat = new THREE.LineBasicMaterial({ color: 0xccfbf1, transparent: true, opacity: 0.85 });
      disposables.push(mat, eMat);

      const bar = new THREE.Mesh(barGeo, mat);
      bar.position.x = (i - 4.5) * 0.92;
      bar.add(new THREE.LineSegments(edgeGeo, eMat));
      stage.add(bar);
      bars.push(bar);
    }

    // Pre-allocated Float32Array buffers for 3 scenario curves (no GC churn per frame)
    const makeCurve = (colorHex: number, opacity: number) => {
      const lGeo = new THREE.BufferGeometry();
      const arr = new Float32Array(10 * 3);
      const attr = new THREE.BufferAttribute(arr, 3);
      lGeo.setAttribute("position", attr);
      const lMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
      disposables.push(lGeo, lMat);
      const line = new THREE.Line(lGeo, lMat);
      stage.add(line);
      return { line, arr, attr };
    };
    const optCurve = makeCurve(0x059669, 0.95);
    const avgCurve = makeCurve(0x0d9488, 1.0);
    const pessCurve = makeCurve(0x0284c7, 0.92);

    // Sweeping vertical holographic scan plane
    const scanGeo = new THREE.PlaneGeometry(0.08, 4.0);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
    });
    disposables.push(scanGeo, scanMat);
    const scanPlane = new THREE.Mesh(scanGeo, scanMat);
    scanPlane.position.y = 2.0;
    stage.add(scanPlane);

    const targetHeights = new Array(10).fill(1);
    const currentHeights = new Array(10).fill(0.5);

    const ro = new ResizeObserver(() => {
      if (!renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 2 || h < 2) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let frameCount = 0;
    let verifiedNonBlank = false;
    const start = performance.now();

    const tick = () => {
      if (cleanupFallback || !renderer || document.hidden) return;
      const t = (performance.now() - start) * 0.001;
      const { commodity: c, horizon: h } = stateRef.current;
      const spec = DATA[c];
      const maxVal = Math.max(...spec.base);
      const minVal = Math.min(...spec.base) * 0.55;
      const dark = document.documentElement.classList.contains("dark");

      bars.forEach((bar, i) => {
        const norm = (spec.base[i] - minVal) / (maxVal - minVal);
        targetHeights[i] = i < h ? 0.7 + norm * 2.75 : 0.16;
        const wave = prefersReduced ? 0 : Math.sin(t * 1.7 + i * 0.55) * 0.07;
        currentHeights[i] += (targetHeights[i] - currentHeights[i]) * 0.1;
        const bh = Math.max(0.14, currentHeights[i] + wave);
        bar.scale.y = bh;
        bar.position.y = bh * 0.5;

        const m = bar.material as THREE.MeshStandardMaterial;
        m.color.setHex(spec.color);
        m.emissive.setHex(spec.color);
        m.emissiveIntensity = dark ? 0.48 : 0.25;
        m.opacity = i < h ? 0.92 : 0.24;

        const x = bar.position.x;
        const o = i * 3;
        optCurve.arr[o] = x;
        optCurve.arr[o + 1] = Math.max(0.3, bh - 0.18);
        optCurve.arr[o + 2] = 0.75;

        avgCurve.arr[o] = x;
        avgCurve.arr[o + 1] = bh + 0.25;
        avgCurve.arr[o + 2] = 0.0;

        pessCurve.arr[o] = x;
        pessCurve.arr[o + 1] = bh + 0.68;
        pessCurve.arr[o + 2] = -0.85;
      });
      optCurve.attr.needsUpdate = true;
      avgCurve.attr.needsUpdate = true;
      pessCurve.attr.needsUpdate = true;

      if (!dragRef.current.dragging && !prefersReduced) {
        dragRef.current.targetYaw += 0.0014;
      }
      dragRef.current.yaw += (dragRef.current.targetYaw - dragRef.current.yaw) * 0.06;
      stage.rotation.y = dragRef.current.yaw;
      stage.rotation.x = prefersReduced ? 0.1 : 0.1 + Math.sin(t * 0.4) * 0.04;

      const scanSpan = Math.max(h - 1, 1) * 0.92;
      scanPlane.position.x = -4.5 * 0.92 + ((Math.sin(t * 0.8) + 1) * 0.5) * scanSpan;

      renderer.render(scene, camera);

      // Verify the GPU actually drew pixels on frame 3 across the chart region; otherwise switch to ISO 3D Canvas 2D.
      frameCount += 1;
      if (!verifiedNonBlank && frameCount === 3 && gl) {
        try {
          const cw = Math.max(1, renderer.domElement.width);
          const ch = Math.max(1, renderer.domElement.height);
          const px = new Uint8Array(4);
          let hasInk = false;
          for (let sx = 0.2; sx <= 0.8 && !hasInk; sx += 0.1) {
            for (let sy = 0.25; sy <= 0.75 && !hasInk; sy += 0.125) {
              gl.readPixels(Math.floor(cw * sx), Math.floor(ch * sy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
              if (px[3] > 10) hasInk = true;
            }
          }
          if (!hasInk) {
            switchToFallback();
          } else {
            verifiedNonBlank = true;
          }
        } catch {
          verifiedNonBlank = true;
        }
      }
    };

    tick();
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (renderer) {
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      }
      if (cleanupFallback) cleanupFallback();
    };
  }, []);

  const spec = DATA[commodity];
  const finalVal = spec.base[horizon - 1];
  const minBand = Number((finalVal * 0.86).toFixed(2));
  const maxBand = Number((finalVal * 1.18).toFixed(2));

  return (
    <div className={`monolith hud-corners relative overflow-hidden p-4 sm:p-6 ${className}`}>
      {/* HUD Top Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-teal-900/12 pb-3 dark:border-teal-300/15">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]" />
          <span className="font-mono text-[11px] font-bold tracking-widest text-slate-800 uppercase dark:text-teal-200">
            3D FORECAST // {spec.label}
          </span>
          <span className="hidden rounded border border-teal-500/25 bg-teal-500/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-teal-700 sm:inline dark:text-teal-300">
            {engineLabel}
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-teal-900/15 bg-white/80 p-1 dark:border-teal-300/20 dark:bg-white/[0.06]">
          {(["oil", "power", "water"] as Commodity[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCommodity(key)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                commodity === key
                  ? "bg-brand-600 text-white shadow-sm dark:bg-teal-400 dark:text-slate-950"
                  : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {key === "oil" ? "Oil" : key === "power" ? "Power" : "Water"}
            </button>
          ))}
        </div>
      </div>

      {/* High-contrast 3D Stage Well */}
      <div className="relative mt-3 overflow-hidden rounded-2xl border border-teal-900/12 bg-gradient-to-br from-[#e2f6f3] via-[#f0fdfa] to-[#dceffc] shadow-inner dark:border-teal-300/18 dark:from-[#04111b] dark:via-[#071c29] dark:to-[#04131e]">
        {/* Overlay subtle grid + live range readout */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold">
          <span className="rounded-md bg-white/80 px-2 py-1 text-slate-700 shadow-xs backdrop-blur-sm dark:bg-slate-900/75 dark:text-teal-100">
            Y1 → Y{horizon}: <strong className={spec.accent}>{finalVal} {spec.unit}</strong>
          </span>
          <span className="hidden rounded-md bg-white/70 px-2 py-1 text-slate-600 backdrop-blur-sm sm:inline dark:bg-slate-900/65 dark:text-slate-300">
            Band {minBand}–{maxBand}
          </span>
        </div>

        <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-md bg-white/70 px-2 py-1 font-mono text-[9px] font-bold tracking-wider text-slate-600 uppercase backdrop-blur-sm dark:bg-slate-900/65 dark:text-teal-200/80">
          Drag to orbit
        </span>

        {/* Mount point for Three.js WebGL OR automatic 3D ISO Canvas-2D fallback */}
        <div
          ref={mountRef}
          className="relative h-[265px] w-full sm:h-[310px]"
          aria-label="Interactive 3D 10-year commodity price forecast chart"
        />

        {/* Crisp Year Scale Footer for WebGL mode */}
        {engineLabel === "WEBGL 3D" && (
          <div className="pointer-events-none flex justify-between border-t border-teal-900/10 bg-white/40 px-4 py-1.5 font-mono text-[10px] font-bold backdrop-blur-sm dark:border-teal-300/10 dark:bg-slate-950/35">
            {spec.base.map((val, i) => (
              <span
                key={i}
                className={
                  i === horizon - 1
                    ? spec.accent
                    : i < horizon
                      ? "text-slate-700 dark:text-teal-100/75"
                      : "text-slate-400/50 dark:text-slate-500/45"
                }
                title={`Y${i + 1}: ${val} ${spec.unit}`}
              >
                Y{i + 1}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* HUD Bottom Controls: Horizon Slider + Scenario Legend */}
      <div className="relative z-10 mt-3 flex flex-col gap-3 border-t border-teal-900/12 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-teal-300/15">
        <label className="flex flex-1 items-center gap-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
          <span className="font-mono text-[10px] font-bold tracking-wider text-slate-600 uppercase dark:text-teal-200/80">
            Horizon: {horizon}Y
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
            aria-label="Forecast horizon in years"
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-teal-900/15 accent-teal-600 dark:bg-white/15 dark:accent-teal-400"
          />
        </label>
        <div className="flex items-center gap-3 font-mono text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <span className="h-1.5 w-3 rounded-full bg-emerald-500 dark:bg-emerald-400" /> OPT
          </span>
          <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300">
            <span className="h-1.5 w-3 rounded-full bg-teal-600 dark:bg-teal-400" /> AVG
          </span>
          <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
            <span className="h-1.5 w-3 rounded-full bg-sky-600 dark:bg-sky-400" /> MAX
          </span>
          <span className={`ml-1 rounded-md border border-teal-900/15 bg-white/85 px-2.5 py-0.5 dark:border-teal-300/20 dark:bg-white/10 ${spec.accent}`}>
            {finalVal} {spec.unit}
          </span>
        </div>
      </div>
    </div>
  );
}
