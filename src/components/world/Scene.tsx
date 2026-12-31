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
import { damp, interactPulse, MAX_ORBIT_PITCH, world } from "@/lib/world";
import {
  WORLD_ZONE_COUNT,
  clearWorldZoneFocus,
  focusWorldZone,
  resetWorldZoneAnchors,
  writeWorldZoneAnchor,
} from "@/lib/world-anchors";
import { navigateToZoneSection } from "@/lib/zone-pairing";

const ZONES = [Origin, Fracture, Lattice, Monolith, Neural, Portal];

const UI_SELECTOR = "a,button,input,select,textarea,[role='button'],[data-no-world-drag]";

/** Drag distance (px²) below which a pointer sequence is a click, not a drag. */
const CLICK_SLOP_SQ = 36;
/** Radians of yaw per dragged pixel. */
const ORBIT_SENS = 0.0032;

/**
 * Live object interaction for the WebGL world.
 *
 * Raycasts the tracked pointer against meshes tagged `userData.interactive`
 * in the active zone only (so the cost stays a handful of meshes per frame),
 * charges a damped hover value, and turns clicks/taps into a shared decaying
 * pulse. Window-level listeners, so interaction works even though the stage
 * sits under `main`: pointerdown + drag anywhere outside UI controls steers
 * the camera (`world.orbitX/orbitY`, consumed by the CameraRig with inertia),
 * and a click (drag < 6px) pulses the hovered zone and focuses it.
 * Everything lives in refs + the mutable `world` store: zero React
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
  const hoveredZone = useRef<number | null>(null);
  const pulseTween = useRef<gsap.core.Tween | null>(null);
  const down = useRef({ x: 0, y: 0, active: false, dragging: false, lastX: 0, lastY: 0, lastTime: 0 });
  const frame = useRef(0);
  const hoverFlag = useRef(false);

  // Reflect "the raycast is over an interactive zone mesh" on <html> so CSS
  // can hint that the world is live. Writes only on state transitions.
  const syncWorldHover = (active: boolean) => {
    if (hoverFlag.current === active) return;
    hoverFlag.current = active;
    const root = document.documentElement;
    if (active) root.dataset.worldHover = "1";
    else delete root.dataset.worldHover;
  };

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
      if (event.button !== 0) return;
      if (isUiTarget(event.target)) return;
      // Reduced motion keeps clicks working (they snap the zone focus); only
      // the drag-to-orbit is gated below — the rig ignores orbit values there.
      down.current = {
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        active: true,
        dragging: false,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!down.current.active) return;
      const totalDx = event.clientX - down.current.x;
      const totalDy = event.clientY - down.current.y;
      if (!down.current.dragging) {
        // Below the click slop this is still a press, not a drag.
        if (totalDx * totalDx + totalDy * totalDy <= CLICK_SLOP_SQ) return;
        // Reduced motion: no drag-to-orbit, and no half-started drag state —
        // the press stays a candidate click until pointerup.
        if (world.reduced) return;
        down.current.dragging = true;
        world.orbitHold = true;
        // Take the drag away from text selection while the world is steered.
        document.documentElement.classList.add("world-dragging");
        gsap.killTweensOf(world, "orbitX,orbitY,orbitVX,orbitVY");
      }
      // Mouse only: the browser already manages touch via touch-action pan-y,
      // and preventDefault there would fight the scroll gesture.
      if (event.pointerType === "mouse" && event.cancelable) event.preventDefault();
      const dt = Math.max((event.timeStamp - down.current.lastTime) / 1000, 0.001);
      const dx = event.clientX - down.current.lastX;
      const dy = event.clientY - down.current.lastY;
      down.current.lastX = event.clientX;
      down.current.lastY = event.clientY;
      down.current.lastTime = event.timeStamp;
      const dyaw = dx * ORBIT_SENS;
      const dpitch = dy * ORBIT_SENS;
      world.orbitX = THREE.MathUtils.clamp(world.orbitX + dyaw, -Math.PI, Math.PI);
      world.orbitY = THREE.MathUtils.clamp(world.orbitY + dpitch, -MAX_ORBIT_PITCH, MAX_ORBIT_PITCH);
      // Smoothed release velocity (rad/s), capped so a fling cannot fling far.
      const vx = THREE.MathUtils.clamp(dyaw / dt, -3, 3);
      const vy = THREE.MathUtils.clamp(dpitch / dt, -3, 3);
      world.orbitVX = world.orbitVX * 0.6 + vx * 0.4;
      world.orbitVY = world.orbitVY * 0.6 + vy * 0.4;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!down.current.active) return;
      const wasDragging = down.current.dragging;
      down.current.active = false;
      down.current.dragging = false;
      world.orbitHold = false;
      document.documentElement.classList.remove("world-dragging");
      if (wasDragging) return; // a drag steers the camera; it never clicks
      if (event.button !== 0) return;
      if (isUiTarget(event.target)) return;
      const dx = event.clientX - down.current.x;
      const dy = event.clientY - down.current.y;
      // Treat a drag as scrolling/gesture, not a click on the world.
      if (dx * dx + dy * dy > CLICK_SLOP_SQ) return;
      if (world.reduced) {
        // Hover raycasting is off under reduced motion, so resolve the zone
        // with a one-off ray at the click point; the camera rig snaps the
        // focus (lambda → ∞) — the same click contract, just without motion.
        pointer.current.set(
          (event.clientX / window.innerWidth) * 2 - 1,
          -((event.clientY / window.innerHeight) * 2 - 1),
        );
        raycaster.current.setFromCamera(pointer.current, camera);
        const clicked: THREE.Object3D[] = [];
        scene.traverse((object) => {
          if (object.userData?.interactive) clicked.push(object);
        });
        const hits = raycaster.current.intersectObjects(clicked, false);
        const zone = hits.length > 0 ? hits[0].object.userData.zone : null;
        if (typeof zone === "number") {
          focusWorldZone(zone);
          // Same click contract as the markers: the click travels the page
          // to the paired chapter section. Focus is already set above.
          navigateToZoneSection(zone, { focus: false });
        } else clearWorldZoneFocus();
        return;
      }
      if (hoveredZone.current !== null && hoveredZone.current >= 0) {
        // Clicking a zone mesh focuses it (camera dolly + look-at lean),
        // fires the existing pulse and travels the page to the paired
        // section (the zone↔chapter pairing engine). Reduced motion snaps
        // without the pulse and scrolls natively.
        focusWorldZone(hoveredZone.current);
        navigateToZoneSection(hoveredZone.current, { focus: false });
        firePulse();
      } else {
        // Clicking empty space releases the focus (never scrolls).
        clearWorldZoneFocus();
      }
    };

    const onPointerCancel = () => {
      if (!down.current.active) return;
      down.current.active = false;
      down.current.dragging = false;
      world.orbitHold = false;
      document.documentElement.classList.remove("world-dragging");
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") clearWorldZoneFocus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove, { passive: false });
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerCancel);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("world-dragging");
      world.orbitHold = false;
      pulseTween.current?.kill();
      pulseTween.current = null;
      world.pulse = 0;
      world.hover = 0;
      world.interactTarget = null;
      clearWorldZoneFocus();
      hoverFlag.current = false;
      delete document.documentElement.dataset.worldHover;
    };
  }, [scene, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    if (world.reduced) {
      world.hover = 0;
      world.interactTarget = null;
      world.pulse = 0;
      hovered.current = null;
      hoveredZone.current = null;
      syncWorldHover(false);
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
        const zone = hits[0].object.userData.zone;
        hoveredZone.current = typeof zone === "number" ? zone : null;
      } else {
        hovered.current = null;
        hoveredZone.current = null;
      }
    }

    world.interactTarget = hovered.current;
    world.hover = damp(world.hover, hovered.current ? 1 : 0, hovered.current ? 7 : 4, dt);
    syncWorldHover(hovered.current !== null);
  });

  return null;
}

/**
 * Projects each zone's world position into the shared `world-anchors` store
 * every frame (same math as LiveObjectScene's hotspot projection), so DOM
 * instruments can sit exactly on their 3D zones. Allocation-free; skipped
 * while the tab is hidden or the page has not mounted its input loops yet.
 */
function ZoneAnchorRig() {
  const camera = useThree((state) => state.camera);
  const point = useRef(new THREE.Vector3());
  const toPoint = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());

  // When the scene unmounts (context loss → dom mode, tier switch), hand the
  // anchor store back to its reset state so DOM instruments never keep
  // advertising stale WebGL positions while the CSS world takes over.
  useEffect(() => () => resetWorldZoneAnchors(), []);

  useFrame(() => {
    if (!world.mounted || document.hidden) return;
    camera.getWorldDirection(forward.current);
    for (let i = 0; i < WORLD_ZONE_COUNT; i += 1) {
      const p = ZONE_POSITIONS[i];
      point.current.set(p[0], p[1], p[2]);
      toPoint.current.copy(point.current).sub(camera.position);
      const dist = toPoint.current.length();
      const inFront = toPoint.current.dot(forward.current) > 0;
      point.current.project(camera);
      const nx = point.current.x * 0.5 + 0.5;
      const ny = -point.current.y * 0.5 + 0.5;
      const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
      const opacity = inFront ? Math.min(1, Math.max(0, edge / 0.14)) : 0;
      const cx = Math.min(0.96, Math.max(0.04, nx));
      const cy = Math.min(0.94, Math.max(0.06, ny));
      const scale = Math.min(1.2, Math.max(0.75, 9.2 / Math.max(dist, 1)));
      writeWorldZoneAnchor(i, cx, cy, scale, opacity, inFront && edge > -0.12);
    }
  });

  return null;
}

function Journey({ theme, lite }: { theme: ThemeName; lite: boolean }) {
  const palette = PALETTES[theme];
  return (
    <>
      <CameraRig />
      <InteractionRig lite={lite} />
      <ZoneAnchorRig />
      {/* Transparent canvas: no <color attach="background">. The page shows
          through between/additive over the zones. Fog stays, but pushed back
          so it only softens the far journey without veiling foreground
          objects on either page theme. */}
      <fog attach="fog" args={[palette.fog, lite ? 26 : 20, lite ? 96 : 118]} />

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
          alpha: true,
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
          gl.setClearColor(0x000000, 0);
          // First frame will be drawn on the next rAF; fading in from here
          // avoids a flash of an empty (black) buffer over the CSS world.
          requestAnimationFrame(() => {
            setReady(true);
            onReady?.();
          });
        }}
        style={{ touchAction: "pan-y", pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Journey theme={theme} lite={lite} />
          {!lite && !world.reduced && <Effects theme={theme} />}
        </Suspense>
      </Canvas>
    </div>
  );
}
