"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { CameraRig } from "./CameraRig";
import { Dust } from "./Dust";
import { Starfield } from "./Starfield";
import { PALETTES, ZONE_POSITIONS } from "./layout";
import type { ThemeName } from "./theme";
import { Origin } from "./zones/Origin";
import { Fracture } from "./zones/Fracture";
import { Lattice } from "./zones/Lattice";
import { Monolith } from "./zones/Monolith";
import { Neural } from "./zones/Neural";
import { Portal } from "./zones/Portal";
import { damp, interactPulse, world } from "@/lib/world";

const ZONES = [Origin, Fracture, Lattice, Monolith, Neural, Portal];

const UI_SELECTOR = "a,button,input,select,textarea,[role='button']";

/**
 * Live object interaction for the WebGL world.
 *
 * Raycasts the tracked pointer against meshes tagged `userData.interactive`
 * in the active zone only (so the cost stays a handful of meshes per frame),
 * charges a damped hover value, and turns clicks/taps into a shared decaying
 * pulse. Everything lives in refs + the mutable `world` store: zero React
 * renders per frame, no per-frame allocations beyond three's hit array.
 */
function InteractionRig({ lite }: { lite: boolean }) {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);

  const raycaster = useRef(new THREE.Raycaster());
  const pointer = useRef(new THREE.Vector2());
  const candidates = useRef<THREE.Object3D[]>([]);
  const activeCandidates = useRef<THREE.Object3D[]>([]);
  const hovered = useRef<string | null>(null);
  const pulseTween = useRef<gsap.core.Tween | null>(null);
  const down = useRef({ x: 0, y: 0, active: false });
  const frame = useRef(0);

  useEffect(() => {
    const collect = () => {
      const list: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (object.userData?.interactive) list.push(object);
      });
      candidates.current = list;
    };
    collect();

    const isUiTarget = (target: EventTarget | null) =>
      target instanceof Element && target.closest(UI_SELECTOR) !== null;

    const firePulse = () => {
      if (world.reduced) return;
      interactPulse(1);
      world.pulse = 1;
      pulseTween.current?.kill();
      pulseTween.current = gsap.to(world, {
        pulse: 0,
        duration: 1.25,
        ease: "power2.out",
        overwrite: true,
      });
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || world.reduced) return;
      if (isUiTarget(event.target)) return;
      down.current = { x: event.clientX, y: event.clientY, active: true };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!down.current.active) return;
      down.current.active = false;
      if (event.button !== 0 || world.reduced) return;
      if (isUiTarget(event.target)) return;
      const dx = event.clientX - down.current.x;
      const dy = event.clientY - down.current.y;
      // Treat a drag as scrolling/gesture, not a click on the world.
      if (dx * dx + dy * dy > 36) return;
      if (hovered.current) firePulse();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      pulseTween.current?.kill();
      pulseTween.current = null;
      world.pulse = 0;
      world.hover = 0;
      world.interactTarget = null;
    };
  }, [scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    if (world.reduced) {
      world.hover = 0;
      world.interactTarget = null;
      world.pulse = 0;
      hovered.current = null;
      return;
    }

    // Re-collect if the scene mounted after our first effect pass.
    if (candidates.current.length === 0) {
      const list: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (object.userData?.interactive) list.push(object);
      });
      candidates.current = list;
    }

    // Lite tier raycasts every other frame; hover damping still runs each frame.
    frame.current += 1;
    const shouldCast = !lite || frame.current % 2 === 0;
    if (shouldCast) {
      const activeZone = Math.round(world.ts);
      const active = activeCandidates.current;
      active.length = 0;
      for (const object of candidates.current) {
        const zone = object.userData.zone;
        if (typeof zone === "number" && zone !== activeZone) continue;
        object.updateWorldMatrix(true, false);
        active.push(object);
      }

      pointer.current.set(world.px, -world.py);
      raycaster.current.setFromCamera(pointer.current, camera);
      const hits = raycaster.current.intersectObjects(active, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.id;
        hovered.current = typeof id === "string" ? id : null;
      } else {
        hovered.current = null;
      }
    }

    world.interactTarget = hovered.current;
    world.hover = damp(world.hover, hovered.current ? 1 : 0, hovered.current ? 7 : 4, dt);
  });

  return null;
}

function Journey({ theme, lite }: { theme: ThemeName; lite: boolean }) {
  const palette = PALETTES[theme];
  return (
    <>
      <CameraRig />
      <InteractionRig lite={lite} />
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.fog, lite ? 20 : 14, lite ? 60 : 72]} />

      <ambientLight intensity={theme === "dark" ? 0.55 : 1.15} />
      <directionalLight position={[6, 9, 8]} intensity={theme === "dark" ? 1.1 : 1.8} color="#d8fff8" />
      <directionalLight position={[-8, -5, -6]} intensity={theme === "dark" ? 0.5 : 0.9} color={palette.accentDim} />

      <Starfield theme={theme} lite={lite} />
      <Dust theme={theme} />

      {ZONES.map((Zone, index) => (
        <group key={index} position={ZONE_POSITIONS[index]}>
          <Zone index={index} theme={theme} />
        </group>
      ))}

      {/* Warm the shader cache once; skipped on software raster to keep the
          first seconds responsive. */}
      {!lite && <Preload all />}
    </>
  );
}

function Effects({ theme }: { theme: ThemeName }) {
  return (
    <EffectComposer multisampling={0}>
      {/* Restrained HDR bloom: only the brightest additive/emissive hotspots
          pass the threshold. Materials are ACES-mapped, so their white points
          sit near 0.85–1.0; a 1.0 threshold would render the pass effectively
          dead, hence 0.9 with a low strength and narrow radius. */}
      <Bloom
        intensity={theme === "dark" ? 0.28 : 0.18}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.25}
        mipmapBlur
        radius={0.55}
      />
      <Vignette offset={0.26} darkness={theme === "dark" ? 0.72 : 0.32} />
    </EffectComposer>
  );
}

export type SceneMode = "webgl" | "lite";

/**
 * The WebGL stage.
 *
 * `mode === "lite"` is the software-raster path (hardware acceleration off,
 * SwiftShader / llvmpipe / WARP): the same world, but a fraction of the
 * particles, a low device-pixel-ratio, no post-processing and no shader
 * pre-warm, so the CPU can keep up with the rest of the page.
 */
export default function Scene({
  mode = "webgl",
  onReady,
}: {
  mode?: SceneMode;
  onReady?: () => void;
}) {
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [ready, setReady] = useState(false);
  const lite = mode === "lite";

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const next: ThemeName = root.classList.contains("dark") ? "dark" : "light";
      world.theme = next;
      setTheme(next);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-mode={mode}
    >
      <Canvas
        className="h-full w-full"
        dpr={lite ? 0.6 : [1, 1.75]}
        frameloop="always"
        performance={{ min: 0.4 }}
        gl={{
          antialias: false,
          alpha: false,
          stencil: false,
          depth: true,
          powerPreference: lite ? "low-power" : "high-performance",
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: false,
        }}
        camera={{ position: [0, 0.45, 9.2], fov: 44, near: 0.1, far: 240 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.setClearColor(new THREE.Color(PALETTES[theme].background), 1);
          // First frame will be drawn on the next rAF; fading in from here
          // avoids a flash of an empty (black) buffer over the CSS world.
          requestAnimationFrame(() => {
            setReady(true);
            onReady?.();
          });
        }}
        style={{ touchAction: "auto" }}
      >
        <Suspense fallback={null}>
          <Journey theme={theme} lite={lite} />
          {!lite && !world.reduced && <Effects theme={theme} />}
        </Suspense>
      </Canvas>
    </div>
  );
}
