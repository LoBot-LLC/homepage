"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CORE_HUB, DEFAULT_YAW, focusYaw, ringPoint } from "@/lib/coremap";
import { world } from "@/lib/world";

/* ------------------------------------------------------------------ *
 *  Palette — the site's teal/emerald family, with the ember accent
 *  that marks the volatility story. Additive glow, no tone mapping:
 *  ACES desaturates additive colour, so this canvas stays linear.
 * ------------------------------------------------------------------ */
const PALETTE = {
  dark: {
    hub: "#5eead4",
    hubCore: "#2dd4bf",
    branches: ["#fb7185", "#fda4af", "#fbbf24", "#f59e0b"],
    dust: "#5eead4",
    nebula: "#0f766e",
    ember: "#9f1239",
  },
  light: {
    hub: "#0d9488",
    hubCore: "#14b8a6",
    branches: ["#e11d48", "#f43f5e", "#d97706", "#b45309"],
    dust: "#0d9488",
    nebula: "#99f6e4",
    ember: "#fecdd3",
  },
} as const;

export type OrbitState = { offset: number; pitch: number; dragging: boolean };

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

/** A soft radial sprite: the cheap, linear-space answer to a bloom pass. */
function useGlowTexture(color: string, softness = 0.42) {
  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, hexToRgba(color, 1));
      gradient.addColorStop(softness, hexToRgba(color, 0.36));
      gradient.addColorStop(1, hexToRgba(color, 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    return next;
  }, [color, softness]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function hexToRgba(hex: string, alpha: number) {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function Glow({
  color,
  scale,
  position = [0, 0, 0],
  opacity = 0.9,
  softness = 0.42,
}: {
  color: string;
  scale: number;
  position?: [number, number, number];
  opacity?: number;
  softness?: number;
}) {
  const texture = useGlowTexture(color, softness);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}

/** Two drifting nebulae behind everything: depth without a post pass. */
function Nebula({ dark }: { dark: boolean }) {
  const group = useRef<THREE.Group>(null);
  const palette = dark ? PALETTE.dark : PALETTE.light;

  useFrame((state) => {
    if (world.reduced || !group.current) return;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.05) * 0.12;
  });

  return (
    <group ref={group} position={[0, 0, -3.4]}>
      <Glow color={palette.nebula} scale={11} opacity={dark ? 0.34 : 0.22} softness={0.55} />
      <Glow
        color={palette.ember}
        scale={7}
        position={[1.9, -1.5, -0.6]}
        opacity={dark ? 0.26 : 0.18}
        softness={0.6}
      />
    </group>
  );
}

/** Three rings of stars at different depths and speeds. */
function Starfield({ color, count, radius, size, speed, seed }: {
  color: string;
  count: number;
  radius: number;
  size: number;
  speed: number;
  seed: number;
}) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    // Seeded hashing, never ad-hoc randomness: the same sky on every reload,
    // and a render that stays pure enough for the react-compiler rules.
    const rand = (n: number) => {
      const x = Math.sin(n * 12.9898 + seed) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = radius * (0.55 + rand(i * 3 + 1) * 0.6);
      const theta = rand(i * 3 + 2) * Math.PI * 2;
      const phi = Math.acos(2 * rand(i * 3 + 3) - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.62;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.2;
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return buffer;
  }, [count, radius, seed]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const object = points.current;
    if (!object) return;
    if (!world.reduced) object.rotation.y += delta * speed;
    const material = object.material as THREE.PointsMaterial;
    material.opacity = 0.42 + Math.sin(state.clock.elapsedTime * 0.7 + seed) * 0.12;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** The core: a wireframe icosahedron, an inner glow and two orbit rings. */
function Hub({ color, core, dim }: { color: string; core: string; dim: boolean }) {
  const shell = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (shell.current && !world.reduced) {
      shell.current.rotation.y += delta * 0.24;
      shell.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    }
    if (rings.current) {
      if (!world.reduced) rings.current.rotation.y -= delta * 0.3;
      rings.current.scale.setScalar(1 + Math.sin(t * 1.1) * 0.05);
    }
  });

  return (
    <group>
      <Glow color={core} scale={4.6} opacity={0.5} softness={0.5} />
      <mesh ref={shell}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={dim ? 0.3 : 0.62} />
      </mesh>
      <mesh scale={0.34}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color={core} transparent opacity={dim ? 0.2 : 0.38} depthWrite={false} />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[Math.PI / 2.3, 0, 0]}>
          <torusGeometry args={[1.45, 0.005, 8, 160]} />
          <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} />
        </mesh>
        <mesh rotation={[Math.PI / 1.7, 0.65, 0]}>
          <torusGeometry args={[1.72, 0.004, 8, 160]} />
          <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

/** One branch: hub → outward, with its satellite riding the curve and beads flowing. */
function Branch({
  index,
  color,
  active,
  dim,
  reduced,
}: {
  index: number;
  color: string;
  active: boolean;
  dim: boolean;
  reduced: boolean;
}) {
  const satellite = useRef<THREE.Group>(null);
  const beadA = useRef<THREE.Mesh>(null);
  const beadB = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);

  const { curve, points, tail, node } = useMemo(() => {
    // Two segments per branch: the glowing curve the satellite rides, and a
    // faint tail that runs outward until it disappears under its own card.
    const satellite = ringPoint(index, 4, 1.9);
    const outer = ringPoint(index, 4, 4.4);
    const path = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...CORE_HUB),
      new THREE.Vector3(satellite[0] * 0.46, satellite[1] * 0.4 + 0.42, satellite[2] * 0.46),
      new THREE.Vector3(...satellite),
    );
    const sampled = path.getPoints(40).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    return {
      curve: path,
      points: sampled,
      tail: [sampled[sampled.length - 1], [outer[0], outer[1], outer[2]] as [number, number, number]],
      node: satellite as [number, number, number],
    };
  }, [index]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speed = reduced ? 0 : 0.16;
    if (beadA.current) {
      const at = (t * speed + index * 0.21) % 1;
      beadA.current.position.copy(curve.getPointAt(at));
      beadA.current.scale.setScalar(active ? 1.5 : 1);
    }
    if (beadB.current) {
      const at = (t * speed + index * 0.21 + 0.5) % 1;
      beadB.current.position.copy(curve.getPointAt(at));
    }
    if (satellite.current) {
      const target = active ? 1.5 : dim ? 0.74 : 1;
      const next = satellite.current.scale.x + (target - satellite.current.scale.x) * Math.min(1, delta * 8);
      satellite.current.scale.setScalar(next);
      if (!reduced) satellite.current.position.y = node[1] + Math.sin(t * 1.3 + index * 1.6) * 0.06;
    }
    if (ring.current && !reduced) ring.current.rotation.z = t * (0.4 + index * 0.12);
  });

  return (
    <group>
      <Line
        points={points}
        color={color}
        lineWidth={active ? 2.2 : 1.1}
        transparent
        opacity={dim ? 0.16 : active ? 0.95 : 0.52}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
      <Line
        points={tail}
        color={color}
        lineWidth={1}
        transparent
        opacity={dim ? 0.06 : active ? 0.34 : 0.16}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />

      <group ref={satellite} position={node}>
        <Glow color={color} scale={active ? 2.5 : 1.7} opacity={dim ? 0.28 : 0.8} softness={0.4} />
        <mesh>
          <icosahedronGeometry args={[0.17, 0]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.006, 8, 72]} />
          <meshBasicMaterial color={color} transparent opacity={dim ? 0.2 : 0.7} depthWrite={false} />
        </mesh>
      </group>

      <mesh ref={beadA}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={beadB}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

/**
 * The rig: turns with the drag (and on its own when idle), eases onto the
 * focused problem, and dollies the camera in a little when something is focused.
 */
function Rig({
  dark,
  lite,
  active,
  focus,
  orbit,
}: {
  dark: boolean;
  lite: boolean;
  active: number | null;
  focus: number | null;
  orbit: React.RefObject<OrbitState>;
}) {
  const rig = useRef<THREE.Group>(null);
  const spin = useRef(DEFAULT_YAW);
  const palette = dark ? PALETTE.dark : PALETTE.light;
  const reduced = world.reduced;
  const colors = palette.branches;

  useFrame((state, delta) => {
    const group = rig.current;
    if (!group) return;
    const state_ = orbit.current ?? { offset: 0, pitch: 0, dragging: false };

    if (!reduced && !state_.dragging && focus === null) spin.current += delta * 0.12;

    const targetYaw =
      (focus !== null ? focusYaw(focus, focus % 2 === 0 ? "left" : "right") : spin.current) +
      state_.offset;
    const targetPitch = state_.pitch;

    // shortest-path damping so a focus never spins the long way round
    let deltaYaw = targetYaw - group.rotation.y;
    deltaYaw = Math.atan2(Math.sin(deltaYaw), Math.cos(deltaYaw));
    group.rotation.y += deltaYaw * Math.min(1, delta * 3.4);
    group.rotation.x += (targetPitch - group.rotation.x) * Math.min(1, delta * 3);

    // The camera comes from the frame state, not from a hook: mutating a
    // `useThree()` value is exactly what the react-compiler rules forbid.
    const { camera } = state;
    const targetZ = focus !== null ? 6.4 : 7.2;
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, delta * 2.6);
    camera.position.y = reduced ? 0.05 : 0.05 + Math.sin(state.clock.elapsedTime * 0.5) * 0.04;
  });

  return (
    <group ref={rig} rotation={[0, DEFAULT_YAW, 0]}>
      <Nebula dark={dark} />
      <Starfield color={palette.dust} count={lite ? 120 : 340} radius={4.6} size={0.03} speed={0.02} seed={3} />
      <Starfield color={palette.dust} count={lite ? 60 : 160} radius={2.8} size={0.045} speed={-0.035} seed={11} />
      <Hub color={palette.hub} core={palette.hubCore} dim={active !== null && focus === null} />
      {[0, 1, 2, 3].map((index) => (
        <Branch
          key={index}
          index={index}
          color={colors[index]}
          active={active === index}
          dim={active !== null && active !== index}
          reduced={reduced}
        />
      ))}
    </group>
  );
}

/**
 * The three.js half of the core-problem mind map.
 *
 * A full-stage constellation: an icosahedral core, four branches with their
 * satellites, travelling beads, a two-layer starfield and two drifting nebulae.
 * Interaction lives in `CoreProblemMap` (it owns the pointer) and arrives here
 * as two plain refs/props — `orbit` for the drag and `focus` for the easing — so
 * the scene never re-renders per pointer move.
 *
 * Cheap by construction: no post-processing (the glow is additive sprites, which
 * the research says is ~90 % of bloom's look at a fraction of the fill cost), a
 * third of the stars on the software-raster tier, and `frameloop="never"` when
 * the section is off screen.
 */
export default function CoreProblemScene({
  active = null,
  focus = null,
  lite = false,
  running = true,
  orbit,
}: {
  active?: number | null;
  focus?: number | null;
  lite?: boolean;
  running?: boolean;
  orbit: React.RefObject<OrbitState>;
}) {
  const dark = useDarkTheme();

  return (
    <div className="coremap__scene" data-coremap-scene data-scene-mode={lite ? "lite" : "webgl"} aria-hidden="true">
      <Canvas
        frameloop={running ? "always" : "never"}
        dpr={lite ? 0.7 : [1, 1.6]}
        camera={{ position: [0, 0.05, 7.2], fov: 46, near: 0.1, far: 48 }}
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
          // ACES desaturates additive colour; a constellation wants linear space.
          gl.toneMapping = THREE.NoToneMapping;
          gl.setClearAlpha(0);
        }}
      >
        <Rig dark={dark} lite={lite} active={active} focus={focus} orbit={orbit} />
      </Canvas>
    </div>
  );
}
