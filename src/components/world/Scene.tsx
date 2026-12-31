"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { Dust } from "./Dust";
import { Starfield } from "./Starfield";
import { PALETTES, ZONE_POSITIONS } from "./layout";
import type { ThemeName } from "./theme";
import { Origin } from "./zones/Origin";
import { Fracture } from "./zones/Fracture";
import { Lattice } from "./zones/Lattice";
import { Monolith } from "./zones/Monolith";
import { Neural } from "./zones/Neural";
import { Portal } from "./zones/Portal";
import { world } from "@/lib/world";

const ZONES = [Origin, Fracture, Lattice, Monolith, Neural, Portal];

function Journey({ theme, lite }: { theme: ThemeName; lite: boolean }) {
  const palette = PALETTES[theme];
  return (
    <>
      <CameraRig />
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.fog, lite ? 20 : 14, lite ? 60 : 72]} />

      <ambientLight intensity={theme === "dark" ? 0.55 : 1.15} />
      <directionalLight position={[6, 9, 8]} intensity={theme === "dark" ? 1.1 : 1.8} color="#d8fff8" />
      <directionalLight position={[-8, -5, -6]} intensity={theme === "dark" ? 0.5 : 0.9} color={palette.accentDim} />

      <Starfield theme={theme} lite={lite} />
      <Dust theme={theme} />

      {ZONES.map((Zone, index) => (
        <group key={index} position={ZONE_POSITIONS[index]}>
          <Zone index={index} theme={theme} />
        </group>
      ))}

      {/* Warm the shader cache once; skipped on software raster to keep the
          first seconds responsive. */}
      {!lite && <Preload all />}
    </>
  );
}

function Effects({ theme }: { theme: ThemeName }) {
  return (
    <EffectComposer multisampling={0}>
      {/* Restrained HDR bloom: only the brightest additive/emissive hotspots
          pass the threshold. Materials are ACES-mapped, so their white points
          sit near 0.85–1.0; a 1.0 threshold would render the pass effectively
          dead, hence 0.9 with a low strength and narrow radius. */}
      <Bloom
        intensity={theme === "dark" ? 0.28 : 0.18}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.25}
        mipmapBlur
        radius={0.55}
      />
      <Vignette offset={0.26} darkness={theme === "dark" ? 0.72 : 0.32} />
    </EffectComposer>
  );
}

export type SceneMode = "webgl" | "lite";

/**
 * The WebGL stage.
 *
 * `mode === "lite"` is the software-raster path (hardware acceleration off,
 * SwiftShader / llvmpipe / WARP): the same world, but a fraction of the
 * particles, a low device-pixel-ratio, no post-processing and no shader
 * pre-warm, so the CPU can keep up with the rest of the page.
 */
export default function Scene({
  mode = "webgl",
  onReady,
}: {
  mode?: SceneMode;
  onReady?: () => void;
}) {
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [ready, setReady] = useState(false);
  const lite = mode === "lite";

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const next: ThemeName = root.classList.contains("dark") ? "dark" : "light";
      world.theme = next;
      setTheme(next);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-mode={mode}
    >
      <Canvas
        className="h-full w-full"
        dpr={lite ? 0.6 : [1, 1.75]}
        frameloop="always"
        performance={{ min: 0.4 }}
        gl={{
          antialias: false,
          alpha: false,
          stencil: false,
          depth: true,
          powerPreference: lite ? "low-power" : "high-performance",
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: false,
        }}
        camera={{ position: [0, 0.45, 9.2], fov: 44, near: 0.1, far: 240 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.setClearColor(new THREE.Color(PALETTES[theme].background), 1);
          // First frame will be drawn on the next rAF; fading in from here
          // avoids a flash of an empty (black) buffer over the CSS world.
          requestAnimationFrame(() => {
            setReady(true);
            onReady?.();
          });
        }}
        style={{ touchAction: "auto" }}
      >
        <Suspense fallback={null}>
          <Journey theme={theme} lite={lite} />
          {!lite && !world.reduced && <Effects theme={theme} />}
        </Suspense>
      </Canvas>
    </div>
  );
}
