"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { resolveSpaceRenderer } from "@/lib/space-renderer";
import { CSSSpaceScene } from "./CSSSpaceScene";

function seeded(index: number) {
  const value = Math.sin(index * 91.733 + 17.13) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * The only WebGL owner in the application. The CSS scene is rendered first and
 * stays in the DOM as a permanent fallback; a canvas is an enhancement only.
 */
export function SpaceScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"css" | "webgl">("css");
  const visibleMode = reduced ? "css" : mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let frame = 0;
    let modeFrame = 0;
    let disposed = false;
    let contextLost = false;
    let media: ReturnType<typeof gsap.matchMedia> | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const releaseProbe = (probe: HTMLCanvasElement) => {
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };

    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        releaseProbe(probe);
        return;
      }
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : "";
      releaseProbe(probe);
      // Software rasterisation is not a reason to make the page slower or less
      // reliable. Keep the full CSS scene instead of a blank or stalled canvas.
      if (resolveSpaceRenderer(String(rendererName), true, reduced) === "css") return;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 8.5);

      const world = new THREE.Group();
      scene.add(world);

      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const geometry = <T extends THREE.BufferGeometry>(value: T) => {
        geometries.push(value);
        return value;
      };
      const material = <T extends THREE.Material>(value: T) => {
        materials.push(value);
        return value;
      };

      const planet = new THREE.Mesh(
        geometry(new THREE.SphereGeometry(1.48, 48, 48)),
        material(new THREE.MeshStandardMaterial({
          color: 0x071d31,
          roughness: 0.72,
          metalness: 0.28,
          emissive: 0x061526,
          emissiveIntensity: 0.7,
        })),
      );
      planet.rotation.z = -0.18;
      world.add(planet);

      const wire = new THREE.Mesh(
        geometry(new THREE.SphereGeometry(1.495, 24, 16)),
        material(new THREE.MeshBasicMaterial({ color: 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.12 })),
      );
      world.add(wire);

      const atmosphere = new THREE.Mesh(
        geometry(new THREE.SphereGeometry(1.62, 32, 32)),
        material(new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.055, side: THREE.BackSide })),
      );
      world.add(atmosphere);

      const ringMaterial = material(new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.58 }));
      const ringOne = new THREE.Mesh(geometry(new THREE.TorusGeometry(2.25, 0.009, 6, 160)), ringMaterial);
      ringOne.rotation.x = Math.PI / 2.7;
      ringOne.rotation.y = 0.35;
      world.add(ringOne);
      const ringTwo = new THREE.Mesh(
        geometry(new THREE.TorusGeometry(2.75, 0.006, 6, 160)),
        material(new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.28 })),
      );
      ringTwo.rotation.x = Math.PI / 2.15;
      ringTwo.rotation.y = -0.5;
      world.add(ringTwo);

      const satellite = new THREE.Mesh(
        geometry(new THREE.SphereGeometry(0.075, 16, 16)),
        material(new THREE.MeshBasicMaterial({ color: 0xfbbf24 })),
      );
      satellite.position.set(2.25, 0.7, 0.4);
      world.add(satellite);

      const starCount = 520;
      const positions = new Float32Array(starCount * 3);
      for (let index = 0; index < starCount; index += 1) {
        const radius = 5 + seeded(index) * 15;
        const theta = seeded(index + 1000) * Math.PI * 2;
        const phi = Math.acos(2 * seeded(index + 2000) - 1);
        positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[index * 3 + 2] = radius * Math.cos(phi) - 5;
      }
      const starGeometry = geometry(new THREE.BufferGeometry());
      starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const stars = new THREE.Points(
        starGeometry,
        material(new THREE.PointsMaterial({ color: 0xb5f5ec, size: 0.025, transparent: true, opacity: 0.75 })),
      );
      scene.add(stars);

      scene.add(new THREE.AmbientLight(0x8adfd7, 0.65));
      const keyLight = new THREE.DirectionalLight(0xb8fff1, 3.2);
      keyLight.position.set(-3, 4, 5);
      scene.add(keyLight);
      const rimLight = new THREE.PointLight(0x6366f1, 18, 20);
      rimLight.position.set(4, -2, 3);
      scene.add(rimLight);

      const resize = () => {
        if (!renderer || !camera || !scene) return;
        const width = Math.max(window.innerWidth, 1);
        const height = Math.max(window.innerHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        world.position.x = width < 768 ? 0 : 2.5;
        world.position.y = width < 768 ? -0.5 : 0;
        world.scale.setScalar(width < 768 ? 0.78 : 1);
      };
      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(document.documentElement);

      media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const rotation = gsap.to(world.rotation, { y: Math.PI * 2, duration: 52, repeat: -1, ease: "none" });
        const satelliteOrbit = gsap.to(satellite.position, { x: -2.25, duration: 13, repeat: -1, yoyo: true, ease: "sine.inOut" });
        return () => {
          rotation.kill();
          satelliteOrbit.kill();
        };
      });

      const onPointerMove = (event: PointerEvent) => {
        if (reduced || !camera) return;
        gsap.to(camera.position, {
          x: (event.clientX / window.innerWidth - 0.5) * 0.32,
          y: (0.5 - event.clientY / window.innerHeight) * 0.22,
          duration: 0.8,
          ease: "power3.out",
          overwrite: "auto",
        });
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const onContextLost = (event: Event) => {
        event.preventDefault();
        contextLost = true;
        cancelAnimationFrame(frame);
        setMode("css");
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      const clock = new THREE.Clock();
      const render = () => {
        if (disposed || contextLost || !renderer || !scene || !camera) return;
        // Reading the clock keeps the render loop live even when GSAP is the
        // owner of object transforms; it also provides a stable frame cadence.
        clock.getDelta();
        renderer.render(scene, camera);
        frame = requestAnimationFrame(render);
      };
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
      modeFrame = requestAnimationFrame(() => {
        if (!disposed) setMode("webgl");
      });

      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        cancelAnimationFrame(modeFrame);
        media?.revert();
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        geometries.forEach((item) => item.dispose());
        materials.forEach((item) => item.dispose());
        renderer?.dispose();
        renderer?.forceContextLoss();
        scene?.clear();
      };
    } catch {
      // WebGL can be disabled by browser policy even when a probe succeeds.
      queueMicrotask(() => {
        if (!disposed) setMode("css");
      });
      media?.revert();
      resizeObserver?.disconnect();
      renderer?.dispose();
      scene?.clear();
      return;
    }
  }, [reduced]);

  return (
    <>
      <div
        className="space-stage"
        data-testid="space-scene"
        data-space-mode={visibleMode}
        data-reduced={reduced ? "true" : "false"}
        aria-hidden="true"
      >
        <CSSSpaceScene />
        <canvas ref={canvasRef} className="space-stage__canvas" />
        <div className="space-stage__veil" />
      </div>
      <span className="sr-only" role="status" data-testid="space-renderer">
        {visibleMode === "webgl" ? "WebGL space renderer active" : "CSS space renderer active"}
      </span>
    </>
  );
}
