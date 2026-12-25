"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CORE_VERT, CORE_FRAG, GLOW_FRAG, GLOW_VERT } from "../shaders";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { clamp, damp, focusOn, world } from "@/lib/world";

/** Chapter 0 — the LoBot core: a living, breathing data-heart. */
export function Origin({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const satellites = useRef<THREE.Group>(null);
  const focus = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.34 },
      uFocus: { value: 0 },
      uAccent: { value: new THREE.Color(palette.accent) },
      uBase: { value: new THREE.Color(palette.base) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const glowUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(palette.accent) },
      uIntensity: { value: 0.55 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useMemo(() => {
    uniforms.uAccent.value.set(palette.accent);
    uniforms.uBase.value.set(palette.base);
    glowUniforms.uColor.value.set(palette.accent);
  }, [palette, uniforms, glowUniforms]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.15), 6, delta);
    uniforms.uFocus.value = focus.current;

    const f = focus.current;
    const breathe = 1 + Math.sin(t * 0.8) * 0.02;

    if (core.current) {
      core.current.rotation.y = t * 0.14 + world.sx * 0.22;
      core.current.rotation.x = Math.sin(t * 0.2) * 0.14 + world.sy * 0.16;
      core.current.scale.setScalar((1.4 - f * 0.35) * breathe);
    }
    if (inner.current) {
      inner.current.rotation.y = -t * 0.3;
      inner.current.rotation.z = t * 0.1;
      inner.current.scale.setScalar(1.55 - f * 0.3);
    }
    if (ringA.current) {
      ringA.current.rotation.z = t * 0.28;
      ringA.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.3) * 0.16;
    }
    if (ringB.current) {
      ringB.current.rotation.y = -t * 0.34;
      ringB.current.rotation.x = Math.PI / 3.1;
    }
    if (ringC.current) {
      ringC.current.rotation.x = t * 0.2;
      ringC.current.rotation.y = Math.PI / 4 + t * 0.08;
    }
    if (satellites.current) {
      satellites.current.rotation.y = t * 0.5;
      satellites.current.rotation.x = Math.sin(t * 0.24) * 0.35;
    }
    if (glow.current) {
      const s = 7.4 + Math.sin(t * 0.9) * 0.5 + f * 1.2;
      glow.current.scale.setScalar(s);
      glowUniforms.uIntensity.value = 0.32 + f * 0.28;
      glow.current.quaternion.copy(state.camera.quaternion);
    }
    if (group.current) {
      group.current.position.y = Math.sin(t * 0.5) * 0.08;
      group.current.rotation.y = damp(group.current.rotation.y, world.sx * 0.28, 4, delta);
      group.current.rotation.x = damp(group.current.rotation.x, -world.sy * 0.18, 4, delta);
      group.current.scale.setScalar(clamp(0.85 + f * 0.3, 0.6, 1.25));
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.15, world.quality === "high" ? 5 : 3]} />
        <shaderMaterial
          vertexShader={CORE_VERT}
          fragmentShader={CORE_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      <mesh ref={inner}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial wireframe color={palette.accent} transparent opacity={0.16} />
      </mesh>

      <mesh ref={ringA}>
        <torusGeometry args={[2.35, 0.007, 8, 180]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.55} />
      </mesh>
      <mesh ref={ringB}>
        <torusGeometry args={[2.8, 0.005, 8, 180]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.32} />
      </mesh>
      <mesh ref={ringC}>
        <torusGeometry args={[3.3, 0.004, 8, 200]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.2} />
      </mesh>

      {/* Nodes orbiting the core, like data packets on a wire */}
      <group ref={satellites}>
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * 2.35, Math.sin(angle * 2) * 0.7, Math.sin(angle) * 2.35]}>
              <octahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color={theme === "dark" ? "#ccfbf1" : "#0f766e"} />
            </mesh>
          );
        })}
      </group>

      <mesh ref={glow} position={[0, 0, -0.6]}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          vertexShader={GLOW_VERT}
          fragmentShader={GLOW_FRAG}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
