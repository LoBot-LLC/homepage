"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { liveObject, setHover, stepLiveObject, type LiveVariant } from "@/lib/live-object";
import { world } from "@/lib/world";

/* ------------------------------------------------------------------ *
 *  Palette — same teal/cyan family as the rest of the site, with a
 *  slightly different centre of gravity per variant. These values must
 *  stay in lockstep with the `--lo-*` custom properties in globals.css
 *  ("space UI — live object") so the WebGL scene and the CSS-3D
 *  fallback share one visual language.
 * ------------------------------------------------------------------ */
const PALETTES: Record<
  LiveVariant,
  { primary: string; glow: string; accent: string; dark: string }
> = {
  core: { primary: "#2dd4bf", glow: "#99f6e4", accent: "#5eead4", dark: "#0f766e" },
  portal: { primary: "#22d3ee", glow: "#a5f3fc", accent: "#67e8f9", dark: "#0e7490" },
  nebula: { primary: "#34d399", glow: "#a7f3d0", accent: "#6ee7b7", dark: "#047857" },
};

const SAT_ORBITS = [
  { a: 0, r: 1.62, s: 0.52, y: 0.28, p: 0.0 },
  { a: 1.15, r: 1.9, s: -0.4, y: -0.34, p: 1.1 },
  { a: 2.35, r: 1.74, s: 0.46, y: 0.16, p: 2.2 },
  { a: 3.5, r: 2.02, s: -0.34, y: 0.4, p: 0.7 },
  { a: 4.7, r: 1.58, s: 0.58, y: -0.24, p: 1.8 },
  { a: 5.6, r: 1.84, s: -0.48, y: 0.32, p: 2.9 },
];

const RING_RADII = [1.5, 1.86, 2.22];
const RING_ROTATIONS: [number, number, number][] = [
  [Math.PI / 2.4, 0.2, 0],
  [0.35, 0.9, 0.4],
  [1.2, 0.1, 1.3],
];
const RING_SPEEDS = [0.18, -0.13, 0.09];

function satelliteCount(variant: LiveVariant) {
  if (variant === "nebula") return 6;
  if (variant === "portal") return 4;
  return 5;
}

/**
 * Track the page theme (html.dark) so the object stays legible on a light
 * background too: additive glow particles and faint wireframes vanish on
 * white, so light mode swaps them for darker, normal-blended equivalents.
 */
function useLightTheme() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setLight(!root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return light;
}

function makeParticleGeometry(count: number) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  let seed = 0x9e3779b1;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    const radius = 1.7 + rnd() * 1.6;
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.cos(phi) * radius * 0.72;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

function OrbitalCore({
  variant,
  lite,
  light,
}: {
  variant: LiveVariant;
  lite: boolean;
  light: boolean;
}) {
  const palette = PALETTES[variant];
  const satCount = satelliteCount(variant);

  const root = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const portal = useRef<THREE.Mesh>(null);
  const portalMat = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const ringMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const sats = useRef<(THREE.Mesh | null)[]>([]);
  const satMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const points = useRef<THREE.Points>(null);
  const pointsMat = useRef<THREE.PointsMaterial>(null);
  const time = useRef(0);

  const coreGeo = useMemo(
    () => new THREE.IcosahedronGeometry(variant === "portal" ? 0.8 : 0.94, lite ? 0 : 1),
    [variant, lite],
  );
  const ringGeo = useMemo(() => new THREE.TorusGeometry(1, 0.012, 6, lite ? 36 : 72), [lite]);
  const satGeo = useMemo(() => new THREE.OctahedronGeometry(0.2, 0), []);
  const particleCount = lite ? 90 : variant === "nebula" ? 320 : 230;
  const particleGeo = useMemo(() => makeParticleGeometry(particleCount), [particleCount]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      ringGeo.dispose();
      satGeo.dispose();
      particleGeo.dispose();
    };
  }, [coreGeo, ringGeo, satGeo, particleGeo]);

  // Entrance reveal — GSAP owns the intro so the scene arrives composed.
  useEffect(() => {
    const group = root.current;
    if (!group || world.reduced) return;
    const scaleTween = gsap.fromTo(
      group.scale,
      { x: 0.7, y: 0.7, z: 0.7 },
      { x: 1, y: 1, z: 1, duration: 1.1, ease: "power3.out" },
    );
    const tiltTween = gsap.fromTo(
      group.rotation,
      { z: -0.45 },
      { z: 0, duration: 1.25, ease: "power3.out" },
    );
    return () => {
      scaleTween.kill();
      tiltTween.kill();
    };
  }, [variant]);

  useFrame((_, delta) => {
    const dt = delta > 0.05 ? 0.05 : delta;
    const reduced = world.reduced;
    stepLiveObject(delta, reduced);
    const s = liveObject;
    const t = (time.current += reduced ? 0 : dt);

    if (root.current) {
      root.current.rotation.x = s.rotX * 0.72;
      root.current.rotation.y = s.rotY;
    }
    if (orbit.current) {
      orbit.current.rotation.y = t * 0.16;
      orbit.current.rotation.x = reduced ? 0 : Math.sin(t * 0.22) * 0.1;
    }

    // Core: hover charge + pulse flash.
    const coreHover = s.hovered === 1 ? s.hover : 0;
    if (core.current) {
      const base = variant === "portal" ? 0.92 : 1;
      core.current.scale.setScalar(base * (1 + coreHover * 0.14 + s.pulse * 0.16));
    }
    if (coreMat.current) {
      coreMat.current.emissiveIntensity =
        0.85 + coreHover * 1.5 + s.pulse * 2.4 + (reduced ? 0 : Math.sin(t * 1.4) * 0.08);
    }
    if (portal.current) {
      portal.current.scale.setScalar(1 + s.pulse * 0.28 + (variant === "portal" ? 0 : -0.02));
      portal.current.rotation.z = t * 0.12;
      if (portalMat.current) portalMat.current.emissiveIntensity = 1.1 + s.pulse * 2.2;
    }

    // Concentric rings expand on pulse and turn slowly.
    for (let i = 0; i < RING_RADII.length; i += 1) {
      const ring = rings.current[i];
      if (!ring) continue;
      const base = RING_RADII[i] * (variant === "portal" ? 1.04 : 1);
      ring.scale.setScalar(base * (1 + s.pulse * (0.16 + i * 0.06)));
      ring.rotation.z = RING_ROTATIONS[i][2] + t * RING_SPEEDS[i];
      const mat = ringMats.current[i];
      if (mat) mat.opacity = 0.42 + s.pulse * 0.3 + (s.hovered > 1 ? s.hover * 0.1 : 0);
    }

    // Satellites orbit, burst outward on pulse and scale-charge when hovered.
    for (let i = 0; i < satCount; i += 1) {
      const mesh = sats.current[i];
      if (!mesh) continue;
      const cfg = SAT_ORBITS[i];
      const angle = cfg.a + t * cfg.s;
      const radius = cfg.r * (1 + s.pulse * (0.46 + i * 0.03));
      mesh.position.set(
        Math.cos(angle) * radius,
        cfg.y + (reduced ? 0 : Math.sin(t * 0.8 + cfg.p) * 0.18) + s.pulse * cfg.y * 0.8,
        Math.sin(angle) * radius,
      );
      mesh.rotation.x = t * 0.7 + cfg.p;
      mesh.rotation.y = t * 0.5 + cfg.a;
      const id = i + 2;
      const hovered = s.hovered === id ? s.hover : 0;
      mesh.scale.setScalar(1 + hovered * 0.55 + s.pulse * 0.28);
      const mat = satMats.current[i];
      if (mat) mat.emissiveIntensity = 0.9 + hovered * 2.4 + s.pulse * 1.8;
    }

    // Burst particle field.
    if (points.current) {
      points.current.rotation.y = -t * 0.045;
      points.current.scale.setScalar(1 + s.pulse * 0.42);
    }
    if (pointsMat.current) {
      const dustBase = light ? 0.4 : 0.5;
      pointsMat.current.opacity = dustBase + s.pulse * 0.35 + (s.hovered !== 0 ? s.hover * 0.12 : 0);
    }
  });

  const onOver = (id: number) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (liveObject.dragging) return;
    setHover(id);
  };
  const onOut = (id: number) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (liveObject.hovered === id) setHover(0);
  };

  return (
    <group ref={root}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 6]} intensity={1.25} color="#e6fffb" />
      <pointLight position={[0, 0, 2.4]} intensity={2.4} distance={9} color={palette.glow} />
      <pointLight position={[-3.4, -2, -2.6]} intensity={1.8} distance={9} color={palette.accent} />

      {/* Core — glassy emissive icosahedron with a wireframe shell. */}
      <mesh
        ref={core}
        geometry={coreGeo}
        userData={{ interactive: true, pieceId: 1 }}
        onPointerOver={onOver(1)}
        onPointerOut={onOut(1)}
      >
        <meshStandardMaterial
          ref={coreMat}
          color={palette.dark}
          emissive={palette.primary}
          emissiveIntensity={0.9}
          roughness={0.18}
          metalness={0.55}
          flatShading
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh geometry={coreGeo} scale={1.08}>
        {/* on a light page the faint glow wireframe disappears — darken it */}
        <meshBasicMaterial
          wireframe
          transparent
          opacity={light ? 0.5 : 0.32}
          color={light ? palette.dark : palette.glow}
          toneMapped={false}
        />
      </mesh>

      {/* Portal variant gets a broad torus frame around the core. */}
      {variant === "portal" ? (
        <mesh ref={portal} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.22, 0.07, 8, lite ? 36 : 56]} />
          <meshStandardMaterial
            ref={portalMat}
            color={palette.dark}
            emissive={palette.primary}
            emissiveIntensity={1.1}
            roughness={0.25}
            metalness={0.6}
            transparent
            opacity={0.85}
          />
        </mesh>
      ) : null}

      <group ref={orbit}>
        {RING_RADII.map((_, i) => (
          <mesh
            key={i}
            ref={(mesh) => {
              rings.current[i] = mesh;
            }}
            geometry={ringGeo}
            rotation={RING_ROTATIONS[i]}
            scale={RING_RADII[i]}
          >
            <meshStandardMaterial
              ref={(mat) => {
                ringMats.current[i] = mat;
              }}
              color={palette.primary}
              emissive={palette.primary}
              emissiveIntensity={1.4}
              roughness={0.3}
              metalness={0.5}
              transparent
              opacity={0.5}
              toneMapped={false}
            />
          </mesh>
        ))}

        {SAT_ORBITS.slice(0, satCount).map((cfg, i) => (
          <mesh
            key={i}
            ref={(mesh) => {
              sats.current[i] = mesh;
            }}
            geometry={satGeo}
            position={[Math.cos(cfg.a) * cfg.r, cfg.y, Math.sin(cfg.a) * cfg.r]}
            userData={{ interactive: true, pieceId: i + 2 }}
            onPointerOver={onOver(i + 2)}
            onPointerOut={onOut(i + 2)}
          >
            <meshStandardMaterial
              ref={(mat) => {
                satMats.current[i] = mat;
              }}
              color={palette.dark}
              emissive={i % 2 === 0 ? palette.glow : palette.primary}
              emissiveIntensity={1}
              roughness={0.2}
              metalness={0.5}
              flatShading
            />
          </mesh>
        ))}
      </group>

      <points ref={points} geometry={particleGeo}>
        <pointsMaterial
          ref={pointsMat}
          color={light ? palette.dark : palette.glow}
          size={lite ? 0.055 : 0.045}
          sizeAttenuation
          transparent
          opacity={light ? 0.4 : 0.55}
          depthWrite={false}
          /* additive dust is invisible on white — use normal blending there */
          blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

export default function LiveObjectScene({
  variant = "core",
  lite = false,
}: {
  variant?: LiveVariant;
  lite?: boolean;
}) {
  const light = useLightTheme();
  return (
    <Canvas
      aria-hidden="true"
      dpr={lite ? 0.6 : [1, 1.6]}
      frameloop="always"
      camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: 50 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: lite ? "low-power" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        touchAction: "none",
        background: "transparent",
      }}
    >
      <OrbitalCore variant={variant} lite={lite} light={light} />
    </Canvas>
  );
}
