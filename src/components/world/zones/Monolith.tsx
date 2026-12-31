"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SLAB_VERT, SLAB_FRAG } from "../shaders";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { damp, focusOn, world } from "@/lib/world";

const BARS = 14;

/** Chapter 3 — the flagship: a holographic forecast monolith with commodity orbs. */
export function Monolith({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const group = useRef<THREE.Group>(null);
  const slab = useRef<THREE.Mesh>(null);
  const bars = useRef<THREE.InstancedMesh>(null);
  const orbs = useRef<THREE.Group>(null);
  const focus = useRef(0);
  /** Paired-section highlight (zone↔section engine), damped — never snaps. */
  const paired = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const slabUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFocus: { value: 0 },
      uAccent: { value: new THREE.Color(palette.accent) },
      uAlert: { value: new THREE.Color(palette.ember) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useMemo(() => {
    slabUniforms.uAccent.value.set(palette.accent);
    slabUniforms.uAlert.value.set(palette.ember);
  }, [slabUniforms, palette]);

  const heights = useMemo(
    () => Array.from({ length: BARS }, (_, i) => 0.12 + Math.abs(Math.sin(i * 1.7)) * 0.55 + (i / BARS) * 0.5),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.1), 6, delta);
    // Scrolling into the paired section softly lights this zone; under
    // reduced motion the highlight applies instantly to the static pose.
    const pairedTarget = world.zoneHighlight === index ? 1 : 0;
    paired.current = world.reduced ? pairedTarget : damp(paired.current, pairedTarget, 6, delta);
    const f = focus.current;
    const p = paired.current;
    const hover = world.reduced ? 0 : world.hover;
    const pulse = world.reduced ? 0 : world.pulse;
    slabUniforms.uTime.value = t;
    slabUniforms.uFocus.value = f;

    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.28) * 0.12 + world.sx * 0.2;
      group.current.rotation.x = -0.02 + world.sy * 0.08;
      group.current.position.y = Math.sin(t * 0.5) * 0.1;
      group.current.scale.setScalar(0.94 + f * 0.1 + pulse * 0.03 + p * 0.05);
    }
    if (slab.current) {
      slab.current.rotation.z = Math.sin(t * 0.3) * 0.015;
    }
    const inst = bars.current;
    if (inst) {
      const barsMat = inst.material as THREE.MeshBasicMaterial;
      barsMat.opacity = 0.75 + p * 0.2;
      for (let i = 0; i < BARS; i++) {
        const local = i / (BARS - 1);
        const flow = Math.sin(t * 0.7 + i * 0.42) * 0.5 + 0.5;
        const h = heights[i] * (0.45 + flow * 0.85) * (0.7 + f * 0.5) * (1 + pulse * 0.18) * (1 + p * 0.15);
        dummy.position.set(-3.2 + local * 6.4, -1.55 + h / 2, 0.42);
        dummy.scale.set(0.11, h, 0.11);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
    if (orbs.current) {
      orbs.current.rotation.y = t * (0.35 + pulse * 0.9);
      orbs.current.children.forEach((child, i) => {
        const phase = t * 1.2 + i * 2.1;
        child.position.y = Math.sin(phase) * 0.9 + pulse * (0.55 + i * 0.14);
        child.scale.setScalar(
          0.85 + Math.sin(phase * 1.4) * 0.12 + f * 0.2 + hover * 0.14 + pulse * 0.38 + p * 0.25,
        );
        const orb = child.children[0] as THREE.Mesh | undefined;
        const mat = orb?.material as THREE.MeshStandardMaterial | undefined;
        if (mat) mat.emissiveIntensity = 1.4 + hover * 0.9 + pulse * 1.5 + p * 0.4;
      });
    }
  });

  return (
    <group ref={group}>
      <mesh ref={slab}>
        <boxGeometry args={[7.4, 4.2, 0.16]} />
        <shaderMaterial
          vertexShader={SLAB_VERT}
          fragmentShader={SLAB_FRAG}
          uniforms={slabUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Structural frame behind the hologram */}
      <mesh position={[0, 0, -0.22]}>
        <boxGeometry args={[7.6, 4.4, 0.1]} />
        <meshStandardMaterial
          color={theme === "dark" ? "#071a1f" : "#cfe6e2"}
          metalness={0.9}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, -2.28, 0]}>
        <boxGeometry args={[7.6, 0.06, 0.3]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.5} />
      </mesh>

      <instancedMesh ref={bars} args={[undefined, undefined, BARS]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.75} />
      </instancedMesh>

      <group ref={orbs}>
        {[palette.accent, palette.ember, theme === "dark" ? "#5eead4" : "#0f766e"].map((color, i) => {
          const angle = (i / 3) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(angle) * 4.6, 0, Math.sin(angle) * 4.6]}>
              <mesh userData={{ interactive: true, id: `monolith-orb-${i}`, zone: index }}>
                <icosahedronGeometry args={[0.22, 1]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} metalness={0.4} roughness={0.2} />
              </mesh>
              <mesh rotation={[Math.PI / 2.3, 0, 0]}>
                <torusGeometry args={[0.46, 0.005, 6, 90]} />
                <meshBasicMaterial color={color} transparent opacity={0.55} />
              </mesh>
            </group>
          );
        })}
      </group>

      <pointLight color={palette.accent} intensity={theme === "dark" ? 30 : 12} distance={26} decay={2} position={[0, 0.5, 5]} />
    </group>
  );
}
