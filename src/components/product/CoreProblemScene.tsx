"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CORE_HUB, ringPoint } from "@/lib/coremap";
import { world } from "@/lib/world";

/* ------------------------------------------------------------------ *
 *  Palette — the same teal/emerald family as the rest of the site,
 *  with the ember accent that marks the volatility story.
 * ------------------------------------------------------------------ */
const PALETTE = {
  dark: {
    hub: "#5eead4",
    hubCore: "#2dd4bf",
    nodes: ["#fb7185", "#fda4af", "#fbbf24", "#f59e0b"],
    dust: "#5eead4",
  },
  light: {
    hub: "#0d9488",
    hubCore: "#14b8a6",
    nodes: ["#e11d48", "#f43f5e", "#d97706", "#b45309"],
    dust: "#14b8a6",
  },
} as const;

function useDarkTheme(): boolean {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

/**
 * A tether from the hub to one satellite: a quadratic curve drawn declaratively,
 * so the active state is a prop instead of a mutated material.
 */
function Filament({
  to,
  color,
  active,
}: {
  to: readonly [number, number, number];
  color: string;
  active: boolean;
}) {
  const points = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...CORE_HUB),
      new THREE.Vector3(to[0] * 0.52, 0.42, to[2] * 0.52),
      new THREE.Vector3(to[0], to[1], to[2]),
    );
    return curve.getPoints(36).map((point) => [point.x, point.y, point.z] as [number, number, number]);
  }, [to]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={1}
      transparent
      opacity={active ? 0.95 : 0.34}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
    />
  );
}

/** One orbiting problem node: a solid core inside an additive halo. */
function Satellite({
  index,
  position,
  color,
  active,
  reduced,
}: {
  index: number;
  position: readonly [number, number, number];
  color: string;
  active: boolean;
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const base = position[1];

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const bob = reduced ? 0 : Math.sin(t * 0.9 + index * 1.7) * 0.14;
    g.position.y = base + bob;
    const target = active ? 1.5 : 1;
    const next = g.scale.x + (target - g.scale.x) * Math.min(1, delta * 7);
    g.scale.setScalar(next);
  });

  return (
    <group ref={group} position={[position[0], position[1], position[2]]}>
      <mesh>
        <icosahedronGeometry args={[0.15, 0]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh scale={2.6}>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/** The core of the map: a wireframe icosahedron with two slow orbit rings. */
function Hub({ color, core, reduced }: { color: string; core: string; reduced: boolean }) {
  const shell = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reduced) return;
    if (shell.current) shell.current.rotation.y += delta * 0.18;
    if (rings.current) rings.current.rotation.y -= delta * 0.26;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.03;
    if (rings.current) rings.current.scale.setScalar(pulse);
  });

  return (
    <group>
      <mesh ref={shell}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.55} />
      </mesh>
      <mesh scale={0.34}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color={core} transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[Math.PI / 2.35, 0, 0]}>
          <torusGeometry args={[0.92, 0.005, 8, 128]} />
          <meshBasicMaterial color={color} transparent opacity={0.6} depthWrite={false} />
        </mesh>
        <mesh rotation={[Math.PI / 1.75, 0.6, 0]}>
          <torusGeometry args={[1.06, 0.004, 8, 128]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function Dust({ color, count }: { color: string; count: number }) {
  const geometry = useMemo(() => {
    // Seeded, not `Math.random`: the same map every reload, and a pure render.
    const rand = (seed: number) => {
      const x = Math.sin(seed * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 1.5 + rand(i + 1) * 2.1;
      const theta = rand(i + 91) * Math.PI * 2;
      const phi = Math.acos(2 * rand(i + 311) - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.55;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return buffer;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color={color}
        size={0.022}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Graph({ dark, lite, active }: { dark: boolean; lite: boolean; active: number | null }) {
  const rig = useRef<THREE.Group>(null);
  const palette = dark ? PALETTE.dark : PALETTE.light;
  const reduced = world.reduced;
  const nodes = useMemo(() => [0, 1, 2, 3].map((index) => ringPoint(index)), []);

  useFrame((state, delta) => {
    const group = rig.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    if (!reduced) group.rotation.y += delta * 0.12;
    // Pointer parallax: the whole map leans toward the cursor, never spins.
    const targetX = reduced ? 0 : world.py * 0.12;
    const targetZ = reduced ? 0 : -world.px * 0.16;
    group.rotation.x += (0.42 + targetX - group.rotation.x) * Math.min(1, delta * 3);
    group.rotation.z += (targetZ - group.rotation.z) * Math.min(1, delta * 3);
    if (!reduced) group.position.y = Math.sin(t * 0.6) * 0.06;
  });

  return (
    <group ref={rig} rotation={[0.42, 0, 0]}>
      <Hub color={palette.hub} core={palette.hubCore} reduced={reduced} />
      {nodes.map((position, index) => (
        <group key={index}>
          <Filament to={position} color={palette.nodes[index]} active={active === index} />
          <Satellite
            index={index}
            position={position}
            color={palette.nodes[index]}
            active={active === index}
            reduced={reduced}
          />
        </group>
      ))}
      <Dust color={palette.dust} count={lite ? 70 : 220} />
    </group>
  );
}

/**
 * The three.js half of the core-problem mind map.
 *
 * Deliberately small and cheap: no post-processing, additive materials only, a
 * third of the dust on the software-raster tier, and `frameloop="never"` when
 * the section scrolls out of view. It is mounted only when the GPU probe says
 * WebGL is available — otherwise the CSS-3D stage around it stands alone.
 */
export default function CoreProblemScene({
  active = null,
  lite = false,
  running = true,
}: {
  active?: number | null;
  lite?: boolean;
  running?: boolean;
}) {
  const dark = useDarkTheme();

  return (
    <div className="coremap__scene" data-coremap-scene data-scene-mode={lite ? "lite" : "webgl"} aria-hidden="true">
      <Canvas
        frameloop={running ? "always" : "never"}
        dpr={lite ? 0.7 : [1, 1.6]}
        camera={{ position: [0, 1.15, 6.6], fov: 44, near: 0.1, far: 40 }}
        gl={{
          antialias: false,
          alpha: true,
          stencil: false,
          depth: true,
          powerPreference: lite ? "low-power" : "high-performance",
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearAlpha(0);
        }}
      >
        <Graph dark={dark} lite={lite} active={active} />
      </Canvas>
    </div>
  );
}
