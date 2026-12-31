"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAMERA_PATH, TARGET_PATH } from "./layout";
import { LAST_CHAPTER, clamp, damp, world } from "@/lib/world";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * The scroll-scrubbed camera spline.
 *
 * ScrollTrigger writes chapter progress into `world`; this rig converts it into
 * a position on a Catmull-Rom curve and eases the real camera toward it. The
 * camera state is always a pure function of progress, so jumping with the
 * scrollbar or reloading mid-page gives the identical frame.
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const positionCurve = useMemo(
    () => new THREE.CatmullRomCurve3(CAMERA_PATH.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.4),
    [],
  );
  const targetCurve = useMemo(
    () => new THREE.CatmullRomCurve3(TARGET_PATH.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.4),
    [],
  );

  const lookAt = useRef(new THREE.Vector3(...TARGET_PATH[0]));
  const smoothedPos = useRef(new THREE.Vector3(...CAMERA_PATH[0]));
  const prevT = useRef(0);
  const baseFov = useRef(camera.fov);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);

    // Where along the journey should we be?
    const target =
      world.routeZone === null
        ? world.chapterSum
        : world.routeZone + clamp(world.docProgress * 0.45, 0, 0.45);
    world.t = clamp(target, 0, LAST_CHAPTER);

    // Smooth pointer + journey values.
    world.sx = damp(world.sx, world.px, 3.2, dt);
    world.sy = damp(world.sy, world.py, 3.2, dt);
    world.ts = damp(world.ts, world.t, world.reduced ? 10 : 3.4, dt);

    const rawVelocity = (world.ts - prevT.current) / dt;
    prevT.current = world.ts;
    world.velocity = damp(world.velocity, THREE.MathUtils.clamp(rawVelocity, -3, 3), 5, dt);

    const u = clamp(world.ts / LAST_CHAPTER, 0, 1);
    const pos = positionCurve.getPoint(u, smoothedPos.current.clone());
    const tgt = targetCurve.getPoint(u, new THREE.Vector3());

    // Compose the hero for wide screens: bias the framing so the core sits in
    // the right-hand column instead of behind the headline. Fades out as the
    // visitor travels, and never applies on narrow/portrait viewports.
    const wide = THREE.MathUtils.clamp((camera.aspect - 1.05) * 1.1, 0, 1);
    const heroBias = wide * (1 - THREE.MathUtils.clamp(world.ts, 0, 1));
    tgt.x -= heroBias * 2.15;
    tgt.y += heroBias * 0.05;

    // Parallax: the world leans toward the pointer, never the text.
    const parallax = world.reduced ? 0 : 1;
    pos.x += world.sx * 0.85 * parallax;
    pos.y += world.sy * 0.5 * parallax;
    tgt.x += world.sx * 0.55 * parallax;
    tgt.y += world.sy * 0.35 * parallax;

    // Handheld drift keeps the frame alive even when scroll is still.
    const time = state.clock.elapsedTime;
    const kick = world.reduced ? 0 : world.pulse;
    if (!world.reduced) {
      pos.x += Math.sin(time * 0.31) * 0.12;
      pos.y += Math.cos(time * 0.24) * 0.09;
    }
    // Clicking a live object gives the lens a tiny, decaying push-in.
    pos.z += kick * 0.22;
    pos.y += kick * 0.04;
    tgt.z -= kick * 0.06;

    camera.position.lerp(pos, world.reduced ? 1 : 1 - Math.exp(-6 * dt));
    lookAt.current.lerp(tgt, world.reduced ? 1 : 1 - Math.exp(-5 * dt));
    camera.up.copy(UP);
    camera.lookAt(lookAt.current);

    // Scroll velocity widens the lens: the classic speed-kick; the interaction
    // pulse adds a brief, smaller widen that decays back with it.
    const nextFov = baseFov.current + Math.abs(world.velocity) * 2.6 + kick * 1.8;
    if (Math.abs(camera.fov - nextFov) > 0.01) {
      camera.fov = damp(camera.fov, nextFov, 4, dt);
      camera.updateProjectionMatrix();
    }

    world.active = Math.round(world.ts);
  });

  return null;
}
