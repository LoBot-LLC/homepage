"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { Dust } from "./Dust";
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

function Journey({ theme }: { theme: ThemeName }) {
  const palette = PALETTES[theme];
  return (
    <>
      <CameraRig />
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.fog, 14, 72]} />

      <ambientLight intensity={theme === "dark" ? 0.55 : 1.15} />
      <directionalLight position={[6, 9, 8]} intensity={theme === "dark" ? 1.1 : 1.8} color="#d8fff8" />
      <directionalLight position={[-8, -5, -6]} intensity={theme === "dark" ? 0.5 : 0.9} color={palette.accentDim} />

      <Dust theme={theme} />

      {ZONES.map((Zone, index) => (
        <group key={index} position={ZONE_POSITIONS[index]}>
          <Zone index={index} theme={theme} />
        </group>
      ))}

      <Preload all />
    </>
  );
}

function Effects({ theme }: { theme: ThemeName }) {
  if (world.quality !== "high" || world.reduced) return null;
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={theme === "dark" ? 0.95 : 0.55}
        luminanceThreshold={0.16}
        luminanceSmoothing={0.42}
        mipmapBlur
        radius={0.72}
      />
      <Vignette offset={0.26} darkness={theme === "dark" ? 0.72 : 0.32} />
    </EffectComposer>
  );
}

/**
 * Fixed, full-viewport WebGL stage. Loaded with `next/dynamic({ ssr: false })`
 * so no Three.js code is ever shipped in the server bundle.
 */
export default function Scene() {
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [failed, setFailed] = useState(false);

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

  useEffect(() => {
    const onLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    window.addEventListener("webglcontextlost", onLost);
    return () => window.removeEventListener("webglcontextlost", onLost);
  }, []);

  if (failed) {
    return <div className="h-full w-full bg-[radial-gradient(60%_60%_at_50%_20%,rgba(45,212,191,0.16),transparent_70%)]" />;
  }

  return (
    <Canvas
      className="h-full w-full"
      dpr={world.quality === "high" ? [1, 1.75] : [1, 1.15]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, depth: true }}
      camera={{ position: [0, 0.35, 9.6], fov: 44, near: 0.1, far: 240 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.setClearColor(new THREE.Color(PALETTES[theme].background), 1);
      }}
      style={{ touchAction: "auto" }}
    >
      <Suspense fallback={null}>
        <Journey theme={theme} />
        <Effects theme={theme} />
      </Suspense>
    </Canvas>
  );
}
