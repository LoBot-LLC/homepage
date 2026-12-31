"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTES } from "./layout";
import type { ThemeName } from "./theme";
import { world } from "@/lib/world";

/**
 * Lightweight deep-space backdrop: one additive points cloud, no textures and
 * no post-processing. The CSS-3D world already carries a starfield, so this is
 * the WebGL echo of the same silhouette — sparse, slow and cheap.
 *
 * Tiering follows the shared world state: software-raster (`lite`) and low
 * quality devices get ~300 points, full quality ~840. Under reduced motion the
 * field stays composed but does not drift.
 */
export function Starfield({ theme, lite = false }: { theme: ThemeName; lite?: boolean }) {
  const palette = PALETTES[theme];
  const points = useRef<THREE.Points>(null);

  const lowTier = lite || world.mode === "lite" || world.quality === "low";
  const count = lowTier ? 300 : 840;

  const { positions, colors } = useMemo(() => {
    const rand = (seed: number) => {
      const x = Math.sin(seed * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cool = new THREE.Color(palette.dust);
    const accent = new THREE.Color(palette.accent);
    const base = new THREE.Color(theme === "dark" ? "#e6fffb" : "#0f766e");
    const tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand(i + 1) - 0.5) * 96;
      positions[i * 3 + 1] = (rand(i + 41) - 0.5) * 58;
      positions[i * 3 + 2] = 16 - rand(i + 83) * 186;
      const pick = rand(i + 127);
      tint.copy(pick < 0.25 ? base : pick < 0.65 ? cool : accent);
      // Vary brightness per star so the field reads as depth, not a flat sheet.
      const level = 0.45 + rand(i + 173) * 0.55;
      colors[i * 3] = tint.r * level;
      colors[i * 3 + 1] = tint.g * level;
      colors[i * 3 + 2] = tint.b * level;
    }
    return { positions, colors };
  }, [count, palette, theme]);

  useFrame((state, delta) => {
    if (world.reduced || document.hidden || !points.current) return;
    // A very slow drift keeps the field alive without competing with the zones.
    points.current.rotation.y += delta * 0.004;
    points.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.03) * 0.015;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={lowTier ? 0.1 : 0.12}
        sizeAttenuation
        transparent
        opacity={theme === "dark" ? 0.8 : 0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}
