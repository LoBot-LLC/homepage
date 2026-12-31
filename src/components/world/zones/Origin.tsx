"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CORE_VERT, CORE_FRAG } from "../shaders";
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
  const satellites = useRef<THREE.Group>(null);
  const focus = useRef(0);
  /** Paired-section highlight (zone↔section engine), damped — never snaps. */
  const paired = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.3 },
      uFocus: { value: 0 },
      uOpacity: { value: 0.46 },
      uAccent: { value: new THREE.Color(palette.accent) },
      uBase: { value: new THREE.Color(palette.base) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useMemo(() => {
    uniforms.uAccent.value.set(palette.accent);
    uniforms.uBase.value.set(palette.base);
  }, [palette, uniforms]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.15), 6, delta);
    uniforms.uFocus.value = focus.current;

    // Scrolling into the paired section softly lights this zone; under
    // reduced motion the highlight applies instantly to the static pose.
    const pairedTarget = world.zoneHighlight === index ? 1 : 0;
    paired.current = world.reduced ? pairedTarget : damp(paired.current, pairedTarget, 6, delta);

    const f = focus.current;
    const p = paired.current;
    const breathe = 1 + Math.sin(t * 0.8) * 0.02;
    const hover = world.reduced ? 0 : world.hover;
    const pulse = world.reduced ? 0 : world.pulse;

    uniforms.uAmp.value = 0.3 + hover * 0.25 + pulse * 0.35 + p * 0.08;
    uniforms.uOpacity.value = 0.46 + hover * 0.22 + pulse * 0.3 + p * 0.16;

    if (core.current) {
      core.current.rotation.y = t * (0.14 + pulse * 0.6) + world.sx * 0.22;
      core.current.rotation.x = Math.sin(t * 0.2) * 0.14 + world.sy * 0.16;
      core.current.scale.setScalar((0.86 - f * 0.16) * (breathe + hover * 0.1 + pulse * 0.2 + p * 0.08));
    }
    if (inner.current) {
      inner.current.rotation.y = -t * (0.3 + pulse * 1.2);
      inner.current.rotation.z = t * 0.1;
      inner.current.scale.setScalar((1.02 - f * 0.14) * (1 + hover * 0.08 + pulse * 0.18));
    }
    if (ringA.current) {
      ringA.current.rotation.z = t * (0.28 + pulse * 1.4);
      ringA.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.3) * 0.16;
      ringA.current.scale.setScalar(1 + hover * 0.03 + pulse * 0.14 + p * 0.05);
    }
    if (ringB.current) {
      ringB.current.rotation.y = -t * (0.34 + pulse * 1.3);
      ringB.current.rotation.x = Math.PI / 3.1;
      ringB.current.scale.setScalar(1 + hover * 0.04 + pulse * 0.17 + p * 0.05);
    }
    if (ringC.current) {
      ringC.current.rotation.x = t * (0.2 + pulse * 1.1);
      ringC.current.rotation.y = Math.PI / 4 + t * 0.08;
      ringC.current.scale.setScalar(1 + hover * 0.05 + pulse * 0.2 + p * 0.05);
    }
    if (satellites.current) {
      satellites.current.rotation.y = t * (0.5 + pulse * 2);
      satellites.current.rotation.x = Math.sin(t * 0.24) * 0.35 + pulse * 0.18;
      satellites.current.scale.setScalar(1 + hover * 0.05 + pulse * 0.12);
    }
    if (group.current) {
      group.current.position.y = Math.sin(t * 0.5) * 0.08;
      group.current.rotation.y = damp(group.current.rotation.y, world.sx * 0.28, 4, delta);
      group.current.rotation.x = damp(group.current.rotation.x, -world.sy * 0.18, 4, delta);
      group.current.scale.setScalar(clamp(0.8 + f * 0.24 + hover * 0.03 + pulse * 0.06 + p * 0.12, 0.58, 1.3));
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core} userData={{ interactive: true, id: "origin-core", zone: index }}>
        <icosahedronGeometry args={[1.15, world.quality === "high" ? 5 : 2]} />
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
        <meshBasicMaterial wireframe color={palette.accent} transparent opacity={0.22} />
      </mesh>

      <mesh ref={ringA} userData={{ interactive: true, id: "origin-ring-a", zone: index }}>
        <torusGeometry args={[1.9, 0.006, 8, 180]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.4} />
      </mesh>
      <mesh ref={ringB} userData={{ interactive: true, id: "origin-ring-b", zone: index }}>
        <torusGeometry args={[2.25, 0.004, 8, 180]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.22} />
      </mesh>
      <mesh ref={ringC} userData={{ interactive: true, id: "origin-ring-c", zone: index }}>
        <torusGeometry args={[2.6, 0.003, 8, 200]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.12} />
      </mesh>

      {/* Nodes orbiting the core, like data packets on a wire */}
      <group ref={satellites}>
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 2.35, Math.sin(angle * 2) * 0.7, Math.sin(angle) * 2.35]}
              userData={{ interactive: true, id: `origin-satellite-${i}`, zone: index }}
            >
              <octahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color={theme === "dark" ? "#ccfbf1" : "#0f766e"} />
            </mesh>
          );
        })}
      </group>

    </group>
  );
}
