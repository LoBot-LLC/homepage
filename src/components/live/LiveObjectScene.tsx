"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { writeLiveAnchor } from "@/lib/live-anchors";
import {
  focusLivePiece,
  liveObject,
  setHover,
  stepLiveObject,
  type LiveVariant,
} from "@/lib/live-object";
import { damp, world } from "@/lib/world";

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
  horizon: { primary: "#2dd4bf", glow: "#ccfbf1", accent: "#5eead4", dark: "#115e59" },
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

/* ------------------------------------------------------------------ *
 *  Anchor projection — writes world-space node positions into the
 *  shared `liveAnchors` store for the floating hotspot layer.
 * ------------------------------------------------------------------ */
const _anchorWorld = new THREE.Vector3();
const _anchorForward = new THREE.Vector3();
const _anchorRel = new THREE.Vector3();

function projectAnchors(
  camera: THREE.Camera,
  root: THREE.Object3D,
  meshes: (THREE.Mesh | null)[],
  count: number,
) {
  root.updateMatrixWorld(true);
  camera.updateMatrixWorld();
  camera.getWorldDirection(_anchorForward);
  for (let i = 0; i < count; i += 1) {
    const piece = i + 2;
    const mesh = meshes[i];
    if (!mesh) {
      writeLiveAnchor(piece, 0.5, 0.5, 1, 0, false);
      continue;
    }
    mesh.getWorldPosition(_anchorWorld);
    _anchorRel.subVectors(_anchorWorld, camera.position);
    const inFront = _anchorRel.dot(_anchorForward) > 0.08;
    _anchorWorld.project(camera);
    const nx = _anchorWorld.x * 0.5 + 0.5;
    const ny = -_anchorWorld.y * 0.5 + 0.5;
    const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
    const opacity = inFront ? Math.min(1, Math.max(0, edge / 0.14)) : 0;
    const cx = Math.min(0.945, Math.max(0.055, nx));
    const cy = Math.min(0.92, Math.max(0.08, ny));
    const scale = Math.min(1.18, Math.max(0.78, 1.05 - _anchorWorld.z * 0.25));
    writeLiveAnchor(piece, cx, cy, scale, opacity, inFront && edge > -0.12);
  }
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

/* ------------------------------------------------------------------ *
 *  Legacy orbital composition (core / portal) — kept API-compatible.
 * ------------------------------------------------------------------ */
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

  useFrame((state, delta) => {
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
    const coreFocus = s.focused === 1 ? 1 : 0;
    if (core.current) {
      const base = variant === "portal" ? 0.92 : 1;
      core.current.scale.setScalar(base * (1 + coreHover * 0.14 + coreFocus * 0.1 + s.pulse * 0.16));
    }
    if (coreMat.current) {
      coreMat.current.emissiveIntensity =
        0.85 +
        coreHover * 1.5 +
        coreFocus * 0.9 +
        s.pulse * 2.4 +
        (reduced ? 0 : Math.sin(t * 1.4) * 0.08);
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
      const focused = s.focused === id ? 1 : 0;
      const dim = s.focused !== 0 && s.focused !== id ? 0.45 : 1;
      mesh.scale.setScalar(dim * (1 + hovered * 0.55 + focused * 0.35 + s.pulse * 0.28));
      const mat = satMats.current[i];
      if (mat) {
        mat.emissiveIntensity = (0.9 + hovered * 2.4 + focused * 1.6 + s.pulse * 1.8) * dim;
      }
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

    if (root.current) {
      projectAnchors(state.camera, root.current, sats.current, satCount);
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
  const onClick = (id: number) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (liveObject.dragging) return;
    focusLivePiece(id);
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
        onClick={onClick(1)}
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
            onClick={onClick(i + 2)}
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

/* ------------------------------------------------------------------ *
 *  Signal Horizon — LoBot's subject-derived composition.
 *
 *  Form/motion: layered forecast ribbons rising across the horizon (min /
 *  base / max scenario bands) carry four market-signal nodes (Brent Oil,
 *  Electricity, Water, AI Core) on vertical stems + tethers. Each node
 *  drifts on its own phase and fires its own sharp event pulse; data
 *  packets flow along the curves. Rotation only comes from the user.
 * ------------------------------------------------------------------ */
const SIGNAL_BANDS = 3;
const SIGNAL_X_HALF = 2.8;

type SignalNode = {
  piece: number;
  x: number;
  band: number;
  lift: number;
  phase: number;
  speed: number;
  event: number;
};

const SIGNAL_NODES: SignalNode[] = [
  // piece 2 = Brent Oil
  { piece: 2, x: -1.9, band: 0, lift: 0.42, phase: 0.0, speed: 0.52, event: 0.4 },
  // piece 3 = Electricity
  { piece: 3, x: -0.66, band: 1, lift: 0.56, phase: 1.6, speed: 0.41, event: 2.7 },
  // piece 4 = Water
  { piece: 4, x: 0.66, band: 2, lift: 0.7, phase: 3.0, speed: 0.47, event: 5.2 },
  // piece 5 = AI Core
  { piece: 5, x: 1.9, band: 1, lift: 0.88, phase: 4.3, speed: 0.37, event: 7.5 },
];

/** Forecast horizon elevation at normalized u ∈ [-1, 1] for scenario band b. */
function signalCurveY(u: number, band: number, t: number) {
  const rise = -0.58 + (u + 1) * 0.42;
  const spread = band * 0.26;
  const wave =
    Math.sin(u * 2.7 + t * 0.42 + band * 1.3) * 0.11 +
    Math.sin(u * 5.4 - t * 0.29 + band * 2.1) * 0.04;
  return rise + spread + wave;
}

function signalCurveZ(u: number, band: number) {
  return (band - 1) * 0.62 + Math.sin(u * 1.9 + band * 0.8) * 0.12 - u * 0.18;
}

/** Sharp attack, exponential decay, long rest — a market event pulse. */
function signalEvent(t: number, offset: number) {
  const period = 9.5;
  const local = (((t + offset) % period) + period) % period;
  const dur = 0.55;
  if (local > dur) return 0;
  const k = local / dur;
  const attack = k < 0.08 ? k / 0.08 : 1;
  return attack * Math.exp(-k * 4.2);
}

/* Module-level buffer writers keep the per-frame GPU buffer mutations out of
   the render closure (allocation-free; no React state involved). */
function writeCurveBuffer(
  geo: THREE.BufferGeometry,
  count: number,
  band: number,
  t: number,
) {
  const attr = geo.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < count; i += 1) {
    const u = -1 + (i / (count - 1)) * 2;
    arr[i * 3] = u * SIGNAL_X_HALF;
    arr[i * 3 + 1] = signalCurveY(u, band, t);
    arr[i * 3 + 2] = signalCurveZ(u, band);
  }
  attr.needsUpdate = true;
}

function writeRibbonBuffer(
  geo: THREE.BufferGeometry,
  curvePoints: number,
  ribbonCols: number,
  ribbonStep: number,
  t: number,
) {
  const attr = geo.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  let o = 0;
  for (let b = 0; b < SIGNAL_BANDS - 1; b += 1) {
    for (let c = 0; c < ribbonCols; c += 1) {
      const idx = Math.min(curvePoints - 1, c * ribbonStep);
      const u = -1 + (idx / (curvePoints - 1)) * 2;
      const x = u * SIGNAL_X_HALF;
      arr[o] = x;
      arr[o + 1] = signalCurveY(u, b, t);
      arr[o + 2] = signalCurveZ(u, b);
      o += 3;
      arr[o] = x;
      arr[o + 1] = signalCurveY(u, b + 1, t);
      arr[o + 2] = signalCurveZ(u, b + 1);
      o += 3;
    }
  }
  attr.needsUpdate = true;
}

function writePacketBuffer(
  geo: THREE.BufferGeometry,
  meta: { band: number; offset: number; speed: number; jitter: number }[],
  t: number,
) {
  const attr = geo.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < meta.length; i += 1) {
    const m = meta[i];
    const phase = (((m.offset + t * m.speed) % 1) + 1) % 1;
    const u = phase * 2 - 1;
    arr[i * 3] = u * SIGNAL_X_HALF;
    arr[i * 3 + 1] = signalCurveY(u, m.band, t) + 0.035;
    arr[i * 3 + 2] = signalCurveZ(u, m.band) + 0.05 + m.jitter;
  }
  attr.needsUpdate = true;
}

function writeTetherPair(
  geo: THREE.BufferGeometry,
  index: number,
  x: number,
  top: number,
  bottom: number,
  z: number,
) {
  const attr = geo.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  const o = index * 6;
  arr[o] = x;
  arr[o + 1] = top;
  arr[o + 2] = z;
  arr[o + 3] = x;
  arr[o + 4] = bottom;
  arr[o + 5] = z;
  attr.needsUpdate = true;
}

function setLineLook(line: THREE.Line, color: string, opacity: number) {
  const mat = line.material as THREE.LineBasicMaterial;
  mat.color.set(color);
  mat.opacity = opacity;
}

function SignalHorizon({
  variant,
  lite,
  light,
}: {
  variant: LiveVariant;
  lite: boolean;
  light: boolean;
}) {
  const palette = PALETTES[variant];

  const root = useRef<THREE.Group>(null);
  const ribbon = useRef<THREE.LineSegments>(null);
  const packets = useRef<THREE.Points>(null);
  const packetsMat = useRef<THREE.PointsMaterial>(null);
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const nodeMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const stems = useRef<(THREE.Mesh | null)[]>([]);
  const stemMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const tether = useRef<THREE.LineSegments>(null);
  const tetherMat = useRef<THREE.LineBasicMaterial>(null);
  const time = useRef(0);

  const curvePoints = lite ? 24 : 52;
  const ribbonStep = lite ? 6 : 3;
  const ribbonCols = Math.floor((curvePoints - 1) / ribbonStep) + 1;
  const packetCount = lite ? 32 : 72;

  const curveGeos = useMemo(
    () =>
      Array.from({ length: SIGNAL_BANDS }, () => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute(
          "position",
          new THREE.BufferAttribute(new Float32Array(curvePoints * 3), 3),
        );
        return geo;
      }),
    [curvePoints],
  );
  const curveLines = useMemo(
    () =>
      curveGeos.map((geo) => {
        const mat = new THREE.LineBasicMaterial({
          color: palette.accent,
          transparent: true,
          opacity: 0.4,
          toneMapped: false,
        });
        const line = new THREE.Line(geo, mat);
        line.frustumCulled = false;
        return line;
      }),
    [curveGeos, palette.accent],
  );
  const ribbonGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const verts = (SIGNAL_BANDS - 1) * ribbonCols * 2;
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    return geo;
  }, [ribbonCols]);
  const packetMeta = useMemo(() => {
    const list: { band: number; offset: number; speed: number; jitter: number }[] = [];
    let seed = 0x2545f491;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < packetCount; i += 1) {
      list.push({
        band: Math.floor(rnd() * SIGNAL_BANDS),
        offset: rnd(),
        speed: 0.06 + rnd() * 0.1,
        jitter: (rnd() - 0.5) * 0.12,
      });
    }
    return list;
  }, [packetCount]);
  const packetGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(packetCount * 3), 3),
    );
    return geo;
  }, [packetCount]);
  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.14, 0), []);
  const stemGeo = useMemo(() => new THREE.BoxGeometry(0.03, 1, 0.03), []);
  const tetherGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(SIGNAL_NODES.length * 2 * 3), 3),
    );
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      for (const geo of curveGeos) geo.dispose();
    };
  }, [curveGeos]);
  useEffect(() => {
    return () => {
      for (const line of curveLines) {
        (line.material as THREE.Material).dispose();
      }
    };
  }, [curveLines]);
  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
      packetGeo.dispose();
      nodeGeo.dispose();
      stemGeo.dispose();
      tetherGeo.dispose();
    };
  }, [ribbonGeo, packetGeo, nodeGeo, stemGeo, tetherGeo]);

  // Entrance reveal — GSAP owns the intro so the horizon arrives composed.
  useEffect(() => {
    const group = root.current;
    if (!group || world.reduced) return;
    const scaleTween = gsap.fromTo(
      group.scale,
      { x: 0.82, y: 0.82, z: 0.82 },
      { x: 1, y: 1, z: 1, duration: 1.05, ease: "power3.out" },
    );
    const tiltTween = gsap.fromTo(
      group.rotation,
      { z: -0.18 },
      { z: 0, duration: 1.15, ease: "power3.out" },
    );
    return () => {
      scaleTween.kill();
      tiltTween.kill();
    };
  }, [variant]);

  const bandColors = [palette.accent, palette.primary, palette.glow];

  useFrame((state, delta) => {
    const dt = delta > 0.05 ? 0.05 : delta;
    const reduced = world.reduced;
    stepLiveObject(delta, reduced);
    const s = liveObject;
    const t = (time.current += reduced ? 0 : dt);

    if (root.current) {
      // Rotation comes only from user input/inertia — no bulk idle spin.
      root.current.rotation.x = s.rotX * 0.72;
      root.current.rotation.y = s.rotY;
    }

    // Layered forecast ribbons undulate across the horizon.
    for (let b = 0; b < SIGNAL_BANDS; b += 1) {
      writeCurveBuffer(curveGeos[b], curvePoints, b, t);
      setLineLook(
        curveLines[b],
        light ? palette.dark : bandColors[b],
        (0.34 + b * 0.12) * (light ? 1.15 : 1) + s.pulse * 0.25,
      );
    }

    // Ribbon connectors between scenario bands read as a terrain mesh.
    writeRibbonBuffer(ribbonGeo, curvePoints, ribbonCols, ribbonStep, t);
    if (ribbon.current) {
      const mat = ribbon.current.material as THREE.LineBasicMaterial;
      mat.opacity = (light ? 0.28 : 0.2) + s.pulse * 0.16;
    }

    // Slow data packets flowing along the horizon curves.
    writePacketBuffer(packetGeo, packetMeta, t);
    if (packetsMat.current) {
      packetsMat.current.opacity = (light ? 0.55 : 0.65) + s.pulse * 0.3;
    }

    // Four market-signal nodes: independent drift, stems, tethers, events.
    for (let i = 0; i < SIGNAL_NODES.length; i += 1) {
      const meta = SIGNAL_NODES[i];
      const piece = meta.piece;
      const u = meta.x / SIGNAL_X_HALF;
      const baseY = signalCurveY(u, meta.band, t);
      const baseZ = signalCurveZ(u, meta.band);
      const drift = reduced ? 0 : Math.sin(t * meta.speed + meta.phase) * 0.07;
      const ev = reduced ? 0 : signalEvent(t, meta.event);
      const stemTop = baseY + meta.lift + drift * 0.35;
      const nodeY = baseY + meta.lift + drift + 0.14 + ev * 0.1 + s.pulse * 0.08;
      const height = Math.max(0.06, stemTop - baseY);
      const hovered = s.hovered === piece ? s.hover : 0;
      const focused = s.focused === piece ? 1 : 0;
      const dim = s.focused !== 0 && s.focused !== piece ? 0.42 : 1;

      const stem = stems.current[i];
      if (stem) {
        stem.position.set(meta.x, baseY + height * 0.5, baseZ);
        stem.scale.y = height;
      }
      const stemMat = stemMats.current[i];
      if (stemMat) {
        stemMat.opacity = (0.55 + focused * 0.25 + ev * 0.25) * dim;
        stemMat.emissiveIntensity = (0.7 + focused * 1.2 + ev * 2) * dim;
      }

      const mesh = nodeMeshes.current[i];
      if (mesh) {
        mesh.position.set(meta.x, nodeY, baseZ);
        mesh.scale.setScalar(
          dim * (1 + hovered * 0.4 + focused * 0.34 + ev * 0.28 + s.pulse * 0.16),
        );
        if (!reduced) {
          mesh.rotation.y = t * (0.32 + i * 0.07) + meta.phase;
          mesh.rotation.x = Math.sin(t * 0.55 + meta.phase) * 0.22;
        }
      }
      const mat = nodeMats.current[i];
      if (mat) {
        mat.emissiveIntensity =
          (0.9 + hovered * 2.2 + focused * 1.8 + ev * 2.6 + s.pulse * 1.5) * dim;
        mat.opacity = 0.9 - (1 - dim) * 0.35;
      }

      writeTetherPair(tetherGeo, i, meta.x, stemTop, nodeY, baseZ);
    }
    if (tetherMat.current) {
      tetherMat.current.opacity = (light ? 0.35 : 0.42) + s.pulse * 0.2;
    }

    // Ease the camera toward the focused node without breaking the frame.
    const cam = state.camera;
    let camX = 0;
    let camY = 0;
    if (s.focused >= 2) {
      const meta = SIGNAL_NODES[s.focused - 2];
      if (meta) {
        const u = meta.x / SIGNAL_X_HALF;
        camX = meta.x * 0.16;
        camY = signalCurveY(u, meta.band, t) * 0.22;
      }
    }
    cam.position.x = damp(cam.position.x, camX, 3.5, dt);
    cam.position.y = damp(cam.position.y, camY, 3.5, dt);
    cam.position.z = damp(cam.position.z, 5.4 - (s.focused !== 0 ? 0.16 : 0), 3.5, dt);
    cam.lookAt(0, 0.08, 0);
    cam.updateMatrixWorld();

    if (root.current) {
      projectAnchors(cam, root.current, nodeMeshes.current, SIGNAL_NODES.length);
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
  const onClick = (id: number) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (liveObject.dragging) return;
    focusLivePiece(id);
  };

  return (
    <group ref={root}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3.5, 5, 6]} intensity={1.2} color="#e6fffb" />
      <pointLight position={[0, 2, 3]} intensity={2.1} distance={10} color={palette.glow} />
      <pointLight position={[-3, -1.6, -2]} intensity={1.5} distance={9} color={palette.accent} />

      {/* Forecast horizon ribbons (scene -1 / base / +1 bands). */}
      {curveLines.map((line, b) => (
        <primitive key={b} object={line} />
      ))}
      <lineSegments ref={ribbon} geometry={ribbonGeo} frustumCulled={false}>
        <lineBasicMaterial
          color={light ? palette.dark : palette.accent}
          transparent
          opacity={0.22}
          toneMapped={false}
        />
      </lineSegments>

      {/* Data packets flowing along the horizon. */}
      <points ref={packets} geometry={packetGeo} frustumCulled={false}>
        <pointsMaterial
          ref={packetsMat}
          color={light ? palette.dark : palette.glow}
          size={lite ? 0.085 : 0.065}
          sizeAttenuation
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      {/* Market-signal nodes: stem + tether + drifting head. */}
      {SIGNAL_NODES.map((meta, i) => (
        <group key={meta.piece}>
          <mesh
            ref={(mesh) => {
              stems.current[i] = mesh;
            }}
            geometry={stemGeo}
            position={[meta.x, 0.1, 0]}
          >
            <meshStandardMaterial
              ref={(mat) => {
                stemMats.current[i] = mat;
              }}
              color={palette.dark}
              emissive={palette.primary}
              emissiveIntensity={0.8}
              roughness={0.35}
              metalness={0.4}
              transparent
              opacity={0.6}
              toneMapped={false}
            />
          </mesh>

          <mesh
            ref={(mesh) => {
              nodeMeshes.current[i] = mesh;
            }}
            geometry={nodeGeo}
            position={[meta.x, 0.4, 0]}
            userData={{ interactive: true, pieceId: meta.piece }}
            onPointerOver={onOver(meta.piece)}
            onPointerOut={onOut(meta.piece)}
            onClick={onClick(meta.piece)}
          >
            <meshStandardMaterial
              ref={(mat) => {
                nodeMats.current[i] = mat;
              }}
              color={palette.dark}
              emissive={i % 2 === 0 ? palette.glow : palette.primary}
              emissiveIntensity={1}
              roughness={0.18}
              metalness={0.55}
              flatShading
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      ))}

      <lineSegments ref={tether} geometry={tetherGeo} frustumCulled={false}>
        <lineBasicMaterial
          ref={tetherMat}
          color={light ? palette.dark : palette.accent}
          transparent
          opacity={0.42}
          toneMapped={false}
        />
      </lineSegments>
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
      {variant === "horizon" || variant === "nebula" ? (
        <SignalHorizon variant={variant} lite={lite} light={light} />
      ) : (
        <OrbitalCore variant={variant} lite={lite} light={light} />
      )}
    </Canvas>
  );
}
