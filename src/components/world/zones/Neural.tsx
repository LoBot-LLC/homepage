"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTES } from "../layout";
import type { ThemeName } from "../theme";
import { damp, focusOn, world } from "@/lib/world";

type Edge = [number, number];

/** Chapter 4 — the AI core: a reasoning graph with signals firing along the wires. */
export function Neural({ index, theme }: { index: number; theme: ThemeName }) {
  const palette = PALETTES[theme];
  const high = world.quality === "high";
  const nodeCount = high ? 90 : 36;
  const signalCount = high ? 14 : 6;

  const group = useRef<THREE.Group>(null);
  const nodesMesh = useRef<THREE.InstancedMesh>(null);
  const signalsMesh = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const focus = useRef(0);
  const flow = useRef(0);
  /** Paired-section highlight (zone↔section engine), damped — never snaps. */
  const paired = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { positions, edges, linePositions } = useMemo(() => {
    const rand = (seed: number) => {
      const x = Math.sin(seed * 41.3) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      // Fibonacci-ish shell so the graph reads as a sphere, not a cube.
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963 + rand(i) * 0.4;
      const radius = 3.1 + rand(i + 7) * 1.5;
      positions.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius * 0.86, Math.sin(theta) * r * radius));
    }
    const edges: Edge[] = [];
    const maxDist = 2.05;
    for (let a = 0; a < positions.length; a++) {
      for (let b = a + 1; b < positions.length; b++) {
        if (positions[a].distanceTo(positions[b]) < maxDist) edges.push([a, b]);
      }
    }
    const linePositions = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      const pa = positions[a];
      const pb = positions[b];
      linePositions.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
    });
    return { positions, edges, linePositions };
  }, [nodeCount]);

  const lineGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    return g;
  }, [linePositions]);

  const signalState = useMemo(
    () =>
      Array.from({ length: signalCount }, (_, i) => ({
        edge: Math.floor((Math.sin(i * 12.9) * 43758.5453 % 1 + 1) % 1 * Math.max(edges.length, 1)),
        offset: (i / signalCount) % 1,
        speed: 0.25 + ((i * 7) % 5) * 0.08,
      })),
    [edges.length, signalCount],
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
    const energy = world.reduced ? 0 : world.pulse;
    flow.current += delta * (1 + energy * 2.4);

    if (group.current) {
      group.current.rotation.y = t * 0.08 + world.sx * 0.3;
      group.current.rotation.x = world.sy * 0.18 + Math.sin(t * 0.2) * 0.04;
      group.current.scale.setScalar(0.95 + f * 0.12 + energy * 0.03 + p * 0.06);
    }

    if (coreRef.current) {
      coreRef.current.scale.setScalar(1 + hover * 0.22 + energy * 0.5 + p * 0.3);
      coreRef.current.rotation.y = t * (0.4 + energy * 1.6);
    }
    if (shellRef.current) {
      shellRef.current.scale.setScalar(1 + hover * 0.18 + energy * 0.55 + p * 0.2);
      const shellMat = shellRef.current.material as THREE.MeshBasicMaterial;
      shellMat.opacity = 0.08 + hover * 0.12 + energy * 0.2 + p * 0.12;
    }

    const inst = nodesMesh.current;
    if (inst) {
      for (let i = 0; i < positions.length; i++) {
        const node = positions[i];
        const pulse = 0.6 + Math.max(0, Math.sin(t * 1.6 + i * 0.7)) * 0.8;
        dummy.position.copy(node);
        dummy.position.y += Math.sin(t * 0.5 + i) * 0.06;
        dummy.scale.setScalar(0.045 * pulse * (1 + f * 0.35 + hover * 0.25 + energy * 0.45 + p * 0.3));
        dummy.rotation.set(t * (0.5 + energy * 0.8) + i, t * 0.3, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }

    const sig = signalsMesh.current;
    if (sig && edges.length > 0) {
      for (let i = 0; i < signalState.length; i++) {
        const s = signalState[i];
        const edge = edges[s.edge % edges.length];
        const a = positions[edge[0]];
        const b = positions[edge[1]];
        const u = (flow.current * s.speed + s.offset) % 1;
        dummy.position.lerpVectors(a, b, u);
        dummy.scale.setScalar(0.09 * (0.7 + Math.sin(u * Math.PI) * 0.9) * (1 + hover * 0.2 + energy * 0.5));
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        sig.setMatrixAt(i, dummy.matrix);
      }
      sig.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          color={palette.accent}
          transparent
          opacity={theme === "dark" ? 0.24 : 0.35}
          depthWrite={false}
        />
      </lineSegments>

      <instancedMesh ref={nodesMesh} args={[undefined, undefined, positions.length]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={theme === "dark" ? "#d7fff8" : "#0d9488"} />
      </instancedMesh>

      <instancedMesh ref={signalsMesh} args={[undefined, undefined, signalCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color={palette.accent} />
      </instancedMesh>

      <mesh ref={coreRef} userData={{ interactive: true, id: "neural-core", zone: index }}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshBasicMaterial color={theme === "dark" ? "#f0fffd" : "#0f766e"} />
      </mesh>
      <mesh ref={shellRef} userData={{ interactive: true, id: "neural-shell", zone: index }}>
        <sphereGeometry args={[0.9, 24, 24]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.08} />
      </mesh>

      <pointLight color={palette.accent} intensity={theme === "dark" ? 20 : 8} distance={22} decay={2} />
    </group>
  );
}
