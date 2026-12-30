"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { damp, focusOn, world } from "@/lib/world";

type Shard = {
  dir: THREE.Vector3;
  radius: number;
  scale: THREE.Vector3;
  spin: THREE.Vector3;
  phase: number;
};

/** Chapter 1 — volatility: the monolith of assumptions shattered into shards. */
export function Fracture({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const high = world.quality === "high";
  const count = high ? 150 : 48;

  const shards = useMemo<Shard[]>(() => {
    const rand = (seed: number) => {
      const x = Math.sin(seed * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    return Array.from({ length: count }, (_, i) => {
      const phi = Math.acos(2 * rand(i + 1) - 1);
      const theta = rand(i + 11) * Math.PI * 2;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi) * 0.8,
        Math.sin(phi) * Math.sin(theta),
      );
      return {
        dir,
        radius: 2.1 + rand(i + 21) * 4.6,
        scale: new THREE.Vector3(
          0.18 + rand(i + 31) * 0.55,
          0.18 + rand(i + 41) * 0.55,
          0.1 + rand(i + 51) * 0.32,
        ),
        spin: new THREE.Vector3(
          (rand(i + 61) - 0.5) * 0.9,
          (rand(i + 71) - 0.5) * 0.9,
          (rand(i + 81) - 0.5) * 0.9,
        ),
        phase: rand(i + 91) * Math.PI * 2,
      };
    });
  }, [count]);

  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const floor = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const focus = useRef(0);
  const kick = useRef(0);

  useFrame((state, delta) => {
    const t = world.reduced ? 0 : state.clock.elapsedTime;
    focus.current = damp(focus.current, focusOn(world.ts, index, 1.1), 6, delta);
    kick.current = damp(kick.current, Math.min(Math.abs(world.velocity) * 2.4, 1), 5, delta);
    const f = focus.current;
    const inst = mesh.current;
    if (inst) {
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const drift = 1 + Math.sin(t * 0.42 + s.phase) * 0.06 + f * 0.12 + kick.current * 0.22;
        dummy.position.copy(s.dir).multiplyScalar(s.radius * drift);
        dummy.position.y += Math.sin(t * 0.6 + s.phase) * 0.22;
        dummy.rotation.set(t * s.spin.x + s.phase, t * s.spin.y, t * s.spin.z);
        dummy.scale.copy(s.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
    if (group.current) {
      group.current.rotation.y = t * 0.05 + world.sx * 0.16;
      group.current.rotation.x = world.sy * 0.1;
      group.current.position.y = Math.sin(t * 0.4) * 0.12;
    }
    if (floor.current) {
      floor.current.position.y = -4.2 + Math.sin(t * 0.5) * 0.1;
      floor.current.rotation.y = t * 0.02;
    }
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <tetrahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={theme === "dark" ? "#1b2430" : "#c8d8d6"}
          emissive={palette.ember}
          emissiveIntensity={theme === "dark" ? 0.42 : 0.18}
          metalness={0.92}
          roughness={0.32}
          flatShading
        />
      </instancedMesh>

      <pointLight color={palette.ember} intensity={theme === "dark" ? 26 : 10} distance={22} decay={2} position={[0, 1.5, 4]} />
      <mesh position={[0, 0, -2]}>
        <sphereGeometry args={[1.05, 24, 24]} />
        <meshBasicMaterial color={palette.ember} transparent opacity={0.06} />
      </mesh>

      <group ref={floor}>
        <gridHelper args={[90, 54, palette.grid, palette.grid]} material-transparent material-opacity={theme === "dark" ? 0.22 : 0.35} />
      </group>
    </group>
  );
}
