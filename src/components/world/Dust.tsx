"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DUST_FRAG, DUST_VERT } from "./shaders";
import { PALETTES } from "./layout";
import type { ThemeName } from "./theme";
import { world } from "@/lib/world";

/** Star-dust that fills the whole journey; parallax sells the depth. */
export function Dust({ theme, reduced = false }: { theme: ThemeName; reduced?: boolean }) {
  const palette = PALETTES[theme];
  const count = world.quality === "high" ? 2600 : 420;
  const points = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);

  const { positions, scales, phases } = useMemo(() => {
    const rand = (seed: number) => {
      const x = Math.sin(seed * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand(i + 1) - 0.5) * 62;
      positions[i * 3 + 1] = (rand(i + 7) - 0.5) * 34;
      positions[i * 3 + 2] = 22 - rand(i + 13) * 168;
      scales[i] = 0.35 + rand(i + 19) * 1.5;
      phases[i] = rand(i + 23);
    }
    return { positions, scales, phases };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uColor: { value: new THREE.Color(palette.dust) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useMemo(() => {
    uniforms.uColor.value.set(palette.dust);
  }, [uniforms, palette]);

  useFrame((state) => {
    if (reduced || world.reduced) return;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uScroll.value = world.ts;
    if (points.current) {
      points.current.rotation.z = state.clock.elapsedTime * 0.008;
    }
    if (group.current) {
      group.current.position.x = world.sx * 0.6;
      group.current.position.y = -world.sy * 0.4;
    }
  });

  return (
    <group ref={group}>
      <points ref={points} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={DUST_VERT}
          fragmentShader={DUST_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
