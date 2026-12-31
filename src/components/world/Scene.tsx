"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { Dust } from "./Dust";
import { PALETTES, ZONE_POSITIONS } from "./layout";
import type { ThemeName } from "./theme";
import { Origin } from "./zones/Origin";
import { Fracture } from "./zones/Fracture";
import { Lattice } from "./zones/Lattice";
import { Monolith } from "./zones/Monolith";
import { Neural } from "./zones/Neural";
import { Portal } from "./zones/Portal";
import { prefersReducedMotion, world } from "@/lib/world";
import { renderLoopMode } from "@/lib/render-lifecycle";
import { UNIVERSE_OBJECTS } from "@/lib/universe";
import { UniverseObject, WorldInteractionController } from "./WorldInteraction";

const ZONES = [Origin, Fracture, Lattice, Monolith, Neural, Portal];

function Journey({ theme, lite, reduced }: { theme: ThemeName; lite: boolean; reduced: boolean }) {
  const palette = PALETTES[theme];
  return (
    <>
      <CameraRig />
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.fog, lite ? 20 : 14, lite ? 60 : 72]} />

      <ambientLight intensity={theme === "dark" ? 0.55 : 1.15} />
      <directionalLight position={[6, 9, 8]} intensity={theme === "dark" ? 1.1 : 1.8} color="#d8fff8" />
      <directionalLight position={[-8, -5, -6]} intensity={theme === "dark" ? 0.5 : 0.9} color={palette.accentAlt} />

      <Dust theme={theme} reduced={reduced} />

      <group name="universe-objects">
        {ZONES.map((Zone, index) => {
          const object = UNIVERSE_OBJECTS[index];
          return (
            <UniverseObject
              key={object.id}
              id={object.id}
              index={object.index}
              radius={object.radius}
              color={object.color}
              position={ZONE_POSITIONS[index]}
            >
              <Zone index={index} theme={theme} />
            </UniverseObject>
          );
        })}
      </group>
    </>
  );
}

function Effects({ theme }: { theme: ThemeName }) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={theme === "dark" ? 0.95 : 0.55}
        luminanceThreshold={0.16}
        luminanceSmoothing={0.42}
        mipmapBlur
        radius={0.72}
      />
      <Vignette offset={0.26} darkness={theme === "dark" ? 0.72 : 0.32} />
    </EffectComposer>
  );
}

/** Invalidate once when visibility, motion preference, or theme changes. */
function FrameController({ active, theme }: { active: boolean; theme: ThemeName }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [active, theme, invalidate]);
  return null;
}

export type SceneMode = "webgl" | "lite";

/**
 * The WebGL stage.
 *
 * `mode === "lite"` is the software-raster path (hardware acceleration off,
 * SwiftShader / llvmpipe / WARP): the same world, but a fraction of the
 * particles, a low device-pixel-ratio, no post-processing and no shader
 * pre-warm, so the CPU can keep up with the rest of the page.
 *
 * The loop is deliberately not `always`: off-screen canvases, hidden tabs, and
 * reduced-motion visitors use R3F's demand mode. The semantic DOM and the
 * CSS-3D fallback remain usable throughout those states.
 */
export default function Scene({
  mode = "webgl",
  onReady,
}: {
  mode?: SceneMode;
  onReady?: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());
  const lite = mode === "lite";
  const loop = renderLoopMode({ inView, pageVisible, reducedMotion: reduced });

  useEffect(() => {
    world.reduced = reduced;
  }, [reduced]);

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

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReduced(media.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    media.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={stage}
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-mode={mode}
      data-render-loop={loop}
    >
      <Canvas
        className="h-full w-full"
        dpr={lite ? 0.6 : [1, 1.75]}
        frameloop={loop}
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
            world.firstFrame = true;
            setReady(true);
            onReady?.();
          });
        }}
        style={{ touchAction: "auto" }}
      >
        <Suspense fallback={null}>
          <FrameController active={loop === "always"} theme={theme} />
          <Journey theme={theme} lite={lite} reduced={reduced} />
          {!lite && !reduced && <Effects theme={theme} />}
        </Suspense>
        <WorldInteractionController />
      </Canvas>
    </div>
  );
}
