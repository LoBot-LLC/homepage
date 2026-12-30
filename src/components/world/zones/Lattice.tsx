"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOW_FRAG, GLOW_VERT } from "../shaders";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { damp, focusOn, world } from "@/lib/world";

type Node = { dir: THREE.Vector3; size: number; phase: number };

/** Chapter 2 — order: the shards reassembled into a calm, explainable lattice. */
export function Lattice({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const group = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const nodesMesh = useRef<THREE.InstancedMesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const focus = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodes = useMemo<Node[]>(() => {
    const rand = (seed: number) => {
      const x = Math.sin(seed * 91.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const total = world.quality === "high" ? 42 : 20;
    return Array.from({ length: total }, (_, i) => {
      const phi = Math.acos(2 * rand(i + 3) - 1);
      const theta = rand(i + 17) * Math.PI * 2;
      return {
        dir: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(theta),
        ),
        size: 0.05 + rand(i + 29) * 0.09,
        phase: rand(i + 43) * Math.PI * 2,
      };
    });
  }, []);

  const glowUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(palette.accent) }, uIntensity: { value: 0.4 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useMemo(() => {
    glowUniforms.uColor.value.set(palette.accent);
  }, [glowUniforms, palette]);

  useFrame((state, delta) => {
    const t = world.reduced ? 0 : state.clock.elapsedTime;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.1), 6, delta);
    const f = focus.current;

    if (group.current) {
      group.current.rotation.y = t * 0.12 + world.sx * 0.24;
      group.current.rotation.x = world.sy * 0.14 + Math.sin(t * 0.25) * 0.05;
      group.current.scale.setScalar(0.92 + f * 0.18);
      group.current.position.y = Math.sin(t * 0.45) * 0.1;
    }
    if (cage.current) {
      cage.current.rotation.y = -t * 0.18;
      cage.current.rotation.z = t * 0.06;
      const mat = cage.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.22 + f * 0.2;
    }
    if (core.current) {
      const s = 1.32 + Math.sin(t * 1.1) * 0.03;
      core.current.scale.setScalar(s);
      core.current.rotation.y = t * 0.3;
    }
    const inst = nodesMesh.current;
    if (inst) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        dummy.position.copy(n.dir).multiplyScalar(3.05 + Math.sin(t * 0.8 + n.phase) * 0.16);
        const pulse = 0.7 + Math.max(0, Math.sin(t * 1.4 + n.phase)) * 0.9;
        dummy.scale.setScalar(n.size * pulse);
        dummy.rotation.set(t * 0.6 + n.phase, t * 0.4, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
    if (ringA.current) {
      ringA.current.rotation.z = t * 0.4;
      ringA.current.rotation.x = Math.PI / 2.2;
    }
    if (ringB.current) {
      ringB.current.rotation.y = t * 0.35;
      ringB.current.rotation.z = Math.PI / 3;
    }
    if (glow.current) {
      glow.current.quaternion.copy(state.camera.quaternion);
      glow.current.scale.setScalar(8 + Math.sin(t * 0.7) * 0.5);
      glowUniforms.uIntensity.value = 0.18 + f * 0.22;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={cage}>
        <icosahedronGeometry args={[3.05, 2]} />
        <meshBasicMaterial wireframe color={palette.accent} transparent opacity={0.22} depthWrite={false} />
      </mesh>

      <mesh ref={core}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={palette.base}
          emissive={palette.accent}
          emissiveIntensity={theme === "dark" ? 0.55 : 0.25}
          metalness={0.85}
          roughness={0.22}
          flatShading
        />
      </mesh>

      <instancedMesh ref={nodesMesh} args={[undefined, undefined, nodes.length]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={theme === "dark" ? "#ecfeff" : "#0f766e"} />
      </instancedMesh>

      <mesh ref={ringA}>
        <torusGeometry args={[3.55, 0.006, 8, 220]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.45} />
      </mesh>
      <mesh ref={ringB}>
        <torusGeometry args={[4.1, 0.004, 8, 220]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.26} />
      </mesh>

      <mesh ref={glow} position={[0, 0, -1]}>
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

      <pointLight color={palette.accent} intensity={theme === "dark" ? 22 : 8} distance={20} decay={2} />
    </group>
  );
}
