"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";

type Commodity = "oil" | "power" | "water";

const DATA: Record<Commodity, { label: string; unit: string; color: number; accent: string; base: number[] }> = {
  oil: {
    label: "Brent Crude",
    unit: "$/bbl",
    color: 0x14b8a6,
    accent: "text-teal-500 dark:text-teal-300",
    base: [74, 79, 83, 80, 88, 92, 95, 91, 98, 104],
  },
  power: {
    label: "Electricity",
    unit: "¢/kWh",
    color: 0x10b981,
    accent: "text-emerald-500 dark:text-emerald-300",
    base: [16, 17, 19, 20, 22, 21, 24, 26, 27, 29],
  },
  water: {
    label: "Water",
    unit: "$/m³",
    color: 0x0ea5e9,
    accent: "text-sky-500 dark:text-sky-300",
    base: [2.1, 2.25, 2.4, 2.55, 2.7, 2.9, 3.05, 3.2, 3.4, 3.65],
  },
};

/** Interactive Three.js 3D forecast cityscape + glowing scenario ribbon tubes. */
export function Forecast3DChart({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [commodity, setCommodity] = useState<Commodity>("oil");
  const [horizon, setHorizon] = useState<number>(10);

  const stateRef = useRef({ commodity: "oil" as Commodity, horizon: 10 });
  useEffect(() => {
    stateRef.current = { commodity, horizon };
  }, [commodity, horizon]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 360;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "h-full w-full block cursor-grab active:cursor-grabbing";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0.8, 4.3, 10.2);
    camera.lookAt(0, 1.0, 0);

    const stage = new THREE.Group();
    scene.add(stage);

    const disposables: { dispose: () => void }[] = [];

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0x5eead4, 1.9);
    key.position.set(6, 10, 8);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rim.position.set(-8, 4, -6);
    scene.add(key, rim);

    // Base holographic grid deck
    const grid = new THREE.GridHelper(11, 14, 0x14b8a6, 0x0f766e);
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.28;
    disposables.push(grid.geometry, gridMat);
    stage.add(grid);

    // 10-year 3D bar cityscape
    const bars: THREE.Mesh[] = [];
    const barGeo = new THREE.BoxGeometry(0.46, 1, 0.46);
    const edgeGeo = new THREE.EdgesGeometry(barGeo);
    disposables.push(barGeo, edgeGeo);

    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.85,
        roughness: 0.2,
        metalness: 0.45,
      });
      const eMat = new THREE.LineBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.7 });
      disposables.push(mat, eMat);

      const bar = new THREE.Mesh(barGeo, mat);
      bar.position.x = (i - 4.5) * 0.92;
      bar.add(new THREE.LineSegments(edgeGeo, eMat));
      stage.add(bar);
      bars.push(bar);
    }

    // 3 scenario curve lines (Optimistic, Average, Pessimistic)
    const curveGroup = new THREE.Group();
    stage.add(curveGroup);

    const makeScenarioLine = (colorHex: number, opacity: number) => {
      const lGeo = new THREE.BufferGeometry();
      const lMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
      disposables.push(lGeo, lMat);
      const line = new THREE.Line(lGeo, lMat);
      curveGroup.add(line);
      return line;
    };
    const optLine = makeScenarioLine(0x34d399, 0.95);
    const avgLine = makeScenarioLine(0x2dd4bf, 1.0);
    const pessLine = makeScenarioLine(0x38bdf8, 0.9);

    // Sweeping vertical holographic scan plane
    const scanGeo = new THREE.PlaneGeometry(0.06, 4.2);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    disposables.push(scanGeo, scanMat);
    const scanPlane = new THREE.Mesh(scanGeo, scanMat);
    scanPlane.position.y = 2.1;
    stage.add(scanPlane);

    // Update target heights from state
    const targetHeights = new Array(10).fill(1);
    const currentHeights = new Array(10).fill(0.5);
    const updateTargets = () => {
      const { commodity: c, horizon: h } = stateRef.current;
      const spec = DATA[c];
      const maxVal = Math.max(...spec.base);
      const minVal = Math.min(...spec.base) * 0.6;
      bars.forEach((bar, i) => {
        const norm = (spec.base[i] - minVal) / (maxVal - minVal);
        targetHeights[i] = i < h ? 0.65 + norm * 2.85 : 0.14;
        const m = bar.material as THREE.MeshStandardMaterial;
        m.color.setHex(spec.color);
        m.emissive.setHex(spec.color);
        m.opacity = i < h ? 0.88 : 0.22;
      });
    };

    // Drag to orbit horizontally + subtle hover tilt
    let dragging = false;
    let lastX = 0;
    let userYaw = -0.22;
    let targetYaw = -0.22;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        targetYaw += (e.clientX - lastX) * 0.008;
        lastX = e.clientX;
      }
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let isVisible = true;
    const io = new IntersectionObserver(([e]) => {
      isVisible = e?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    io.observe(container);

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
      updateTargets();

      const optPts: THREE.Vector3[] = [];
      const avgPts: THREE.Vector3[] = [];
      const pessPts: THREE.Vector3[] = [];

      bars.forEach((bar, i) => {
        const wave = prefersReduced ? 0 : Math.sin(t * 1.8 + i * 0.55) * 0.08;
        currentHeights[i] += (targetHeights[i] - currentHeights[i]) * 0.08;
        const h = Math.max(0.12, currentHeights[i] + wave);
        bar.scale.y = h;
        bar.position.y = h * 0.5;
        const x = bar.position.x;
        avgPts.push(new THREE.Vector3(x, h + 0.3, -0.55));
        optPts.push(new THREE.Vector3(x, Math.max(0.3, h - 0.15), 0.72));
        pessPts.push(new THREE.Vector3(x, h + 0.72, -1.1));
      });

      avgLine.geometry.setFromPoints(avgPts);
      optLine.geometry.setFromPoints(optPts);
      pessLine.geometry.setFromPoints(pessPts);

      if (!dragging && !prefersReduced) {
        targetYaw += 0.0016;
      }
      userYaw += (targetYaw - userYaw) * 0.06;
      stage.rotation.y = userYaw;
      stage.rotation.x = prefersReduced ? 0.08 : 0.08 + Math.sin(t * 0.4) * 0.04;

      const scanSpan = Math.max(stateRef.current.horizon - 1, 1) * 0.92;
      scanPlane.position.x = -4.5 * 0.92 + ((Math.sin(t * 0.8) + 1) * 0.5) * scanSpan;

      renderer.render(scene, camera);
    };

    tick();
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const spec = DATA[commodity];
  const finalVal = spec.base[horizon - 1];

  return (
    <div className={`monolith relative overflow-hidden p-4 sm:p-6 ${className}`}>
      {/* HUD Top Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-teal-400 shadow-[0_0_8px_#2dd4bf]" />
          <span className="font-mono text-[11px] font-bold tracking-widest text-slate-700 uppercase dark:text-teal-300">
            3D FORECAST // {spec.label}
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/70 p-1 dark:border-white/10 dark:bg-white/[0.06]">
          {(["oil", "power", "water"] as Commodity[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCommodity(key)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                commodity === key
                  ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {key === "oil" ? "Oil" : key === "power" ? "Power" : "Water"}
            </button>
          ))}
        </div>
      </div>

      {/* Live Three.js 3D Interactive Stage */}
      <div ref={mountRef} className="relative h-[260px] w-full sm:h-[310px]" aria-label="Interactive 3D 10-year commodity price forecast chart" />

      {/* HUD Bottom Controls: Horizon Slider + Scenario Legend */}
      <div className="relative z-10 mt-2 flex flex-col gap-3 border-t border-slate-200/70 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
        <label className="flex flex-1 items-center gap-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span className="font-mono text-[10px] tracking-wider uppercase text-slate-500 dark:text-slate-400">
            Horizon: {horizon}Y
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
            aria-label="Forecast horizon in years"
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-teal-500 dark:bg-white/15"
          />
        </label>
        <div className="flex items-center gap-3 font-mono text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
            <span className="h-1.5 w-3 rounded-full bg-emerald-400" /> OPT
          </span>
          <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-300">
            <span className="h-1.5 w-3 rounded-full bg-teal-400" /> AVG
          </span>
          <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-300">
            <span className="h-1.5 w-3 rounded-full bg-sky-400" /> MAX
          </span>
          <span className={`ml-1 rounded-md border border-slate-200/80 bg-white/80 px-2 py-0.5 dark:border-white/10 dark:bg-white/5 ${spec.accent}`}>
            {finalVal} {spec.unit}
          </span>
        </div>
      </div>
    </div>
  );
}
