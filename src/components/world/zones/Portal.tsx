"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOW_FRAG, GLOW_VERT } from "../shaders";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { clamp, damp, focusOn, world } from "@/lib/world";

/** Chapter 5 — the portal: where the journey ends and the conversation begins. */
export function Portal({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const spiral = useRef<THREE.InstancedMesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const focus = useRef(0);
  const flow = useRef(0);
  /** Paired-section highlight (zone↔section engine), damped — never snaps. */
  const paired = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const count = world.quality === "high" ? 260 : 72;
  const spiralData = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (seed: number) => {
          const x = Math.sin(seed * 53.7) * 43758.5453;
          return x - Math.floor(x);
        };
        return { offset: r(i + 1), radius: 1.4 + r(i + 9) * 3.4, angle: r(i + 19) * Math.PI * 2, speed: 0.3 + r(i + 29) * 0.5 };
      }),
    [count],
  );

  const glowUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(palette.accent) }, uIntensity: { value: 0.75 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useMemo(() => {
    glowUniforms.uColor.value.set(palette.accent);
  }, [glowUniforms, palette]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.2), 5, delta);
    // Scrolling into the paired section softly lights this zone; under
    // reduced motion the highlight applies instantly to the static pose.
    const pairedTarget = world.zoneHighlight === index ? 1 : 0;
    paired.current = world.reduced ? pairedTarget : damp(paired.current, pairedTarget, 6, delta);
    const f = focus.current;
    const p = paired.current;
    const hover = world.reduced ? 0 : world.hover;
    const energy = world.reduced ? 0 : world.pulse;
    flow.current += delta * (1 + energy * 1.8);

    if (group.current) {
      group.current.rotation.z = t * (0.05 + energy * 0.2) + world.sx * 0.08;
      group.current.scale.setScalar(0.9 + f * 0.28 + hover * 0.02 + energy * 0.05 + p * 0.08);
    }
    if (rings.current) {
      rings.current.children.forEach((child, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        child.rotation.z = t * (0.2 + energy * 1.1) * dir + i;
        child.rotation.x = Math.PI / 3 + Math.sin(t * 0.3 + i) * 0.18 + energy * 0.08;
        child.rotation.y = Math.sin(t * 0.22 + i) * 0.3;
        child.scale.setScalar(1 + hover * 0.04 + energy * (0.14 + i * 0.035) + p * 0.06);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = clamp(0.65 - i * 0.11 + hover * 0.2 + energy * 0.25 + p * 0.2, 0, 1);
      });
    }
    if (spiral.current) {
      for (let i = 0; i < spiralData.length; i++) {
        const s = spiralData[i];
        const u = (flow.current * s.speed + s.offset) % 1;
        const radius = s.radius * (1 - u * 0.55) * (1 + energy * 0.12);
        const angle = s.angle + u * 5.5;
        dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.72, -u * 7.5);
        dummy.scale.setScalar((0.02 + (1 - u) * 0.045) * (1 + hover * 0.25 + energy * 0.5));
        dummy.rotation.set(t, t, 0);
        dummy.updateMatrix();
        spiral.current.setMatrixAt(i, dummy.matrix);
      }
      spiral.current.instanceMatrix.needsUpdate = true;
    }
    if (glow.current) {
      glow.current.quaternion.copy(state.camera.quaternion);
      glow.current.scale.setScalar(6.5 + Math.sin(t * 1.2) * 0.35 + f * 1.5 + energy * 0.8);
      glowUniforms.uIntensity.value = 0.3 + f * 0.45 + hover * 0.22 + energy * 0.4 + p * 0.2;
    }
  });

  return (
    <group ref={group}>
      <group ref={rings}>
        {[2.2, 2.75, 3.3, 3.9].map((r, i) => (
          <mesh key={r} userData={{ interactive: true, id: `portal-ring-${i}`, zone: index }}>
            <torusGeometry args={[r, 0.018 - i * 0.002, 10, 220]} />
            <meshBasicMaterial
              color={i === 1 ? palette.ember : palette.accent}
              transparent
              opacity={0.65 - i * 0.11}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      <mesh ref={glow} position={[0, 0, -3]}>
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

      <mesh position={[0, 0, -2.9]}>
        <circleGeometry args={[2.05, 64]} />
        <meshBasicMaterial color={theme === "dark" ? "#04181c" : "#ecfeff"} transparent opacity={0.85} />
      </mesh>

      <instancedMesh ref={spiral} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color={theme === "dark" ? "#a7f3ea" : "#0d9488"} transparent opacity={0.8} />
      </instancedMesh>

      <pointLight color={palette.accent} intensity={theme === "dark" ? 34 : 12} distance={26} decay={2} position={[0, 0, 2]} />
    </group>
  );
}
