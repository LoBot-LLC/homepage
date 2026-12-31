"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { CAMERA_PATH, TARGET_PATH, ZONE_POSITIONS } from "./layout";
import { LAST_CHAPTER, MAX_ORBIT_PITCH, clamp, damp, world } from "@/lib/world";

const UP = new THREE.Vector3(0, 1, 0);

// Scratch objects for the orbit/zone-focus composition — module-level so the
// frame loop stays allocation-free (one canvas, one render loop per page).
const ORBIT_OFFSET = new THREE.Vector3();
const ORBIT_SPHERICAL = new THREE.Spherical();
const ZONE_POINT = new THREE.Vector3();
const ZONE_DIR = new THREE.Vector3();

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
  // Smoothed drag-orbit (the store holds the raw input target).
  const orbitXs = useRef(0);
  const orbitYs = useRef(0);
  const prevChapter = useRef(0);
  const zoneFocusAmt = useRef(0);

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

    // Drag-orbit: damp the input target, integrate release inertia (the same
    // exponential decay curve as the DomWorld/CSS rig). Reduced motion opts
    // out of the orbit entirely — the composed spline pose is the only pose.
    if (world.reduced) {
      orbitXs.current = 0;
      orbitYs.current = 0;
    } else {
      orbitXs.current = damp(orbitXs.current, world.orbitX, 9, dt);
      orbitYs.current = damp(orbitYs.current, world.orbitY, 9, dt);
      if (!world.orbitHold) {
        const decay = Math.exp(-2.6 * dt);
        world.orbitVX *= decay;
        world.orbitVY *= decay;
        if (Math.abs(world.orbitVX) > 0.002) {
          world.orbitX = THREE.MathUtils.clamp(world.orbitX + world.orbitVX * dt, -Math.PI, Math.PI);
        }
        if (Math.abs(world.orbitVY) > 0.002) {
          world.orbitY = THREE.MathUtils.clamp(world.orbitY + world.orbitVY * dt, -MAX_ORBIT_PITCH, MAX_ORBIT_PITCH);
        }
      }
    }

    // A chapter boundary gently hands the view back to the composed spline,
    // unless the visitor is mid-drag (the drag handler kills this tween).
    const chapter = Math.round(world.ts);
    if (chapter !== prevChapter.current) {
      prevChapter.current = chapter;
      if (!world.reduced && !world.orbitHold && (world.orbitX !== 0 || world.orbitY !== 0)) {
        gsap.to(world, {
          orbitX: 0,
          orbitY: 0,
          orbitVX: 0,
          orbitVY: 0,
          duration: 1.2,
          ease: "power2.inOut",
          overwrite: "auto",
        });
      }
    }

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

    // Orbit strength 0..1 — used to hand parallax weight back while dragging.
    const orbitAmount = Math.min(1, (Math.abs(orbitXs.current) + Math.abs(orbitYs.current)) / 0.35);

    // Parallax: the world leans toward the pointer, never the text. While the
    // visitor is steering with a drag, the pointer-parallax steps aside so the
    // two never fight over the same degrees of freedom.
    const parallax = (world.reduced ? 0 : 1) * (1 - orbitAmount * 0.65);
    pos.x += world.sx * 0.85 * parallax;
    pos.y += world.sy * 0.5 * parallax;
    tgt.x += world.sx * 0.55 * parallax;
    tgt.y += world.sy * 0.35 * parallax;

    // Orbit composition: rotate the camera position around the look-at target
    // (yaw around world-up, pitch clamped so the horizon can never flip).
    if (orbitAmount > 0.0005) {
      ORBIT_OFFSET.copy(pos).sub(tgt);
      ORBIT_SPHERICAL.setFromVector3(ORBIT_OFFSET);
      ORBIT_SPHERICAL.theta += orbitXs.current;
      ORBIT_SPHERICAL.phi = THREE.MathUtils.clamp(
        ORBIT_SPHERICAL.phi - orbitYs.current,
        0.3,
        Math.PI - 0.3,
      );
      ORBIT_OFFSET.setFromSpherical(ORBIT_SPHERICAL);
      pos.copy(tgt).add(ORBIT_OFFSET);
    }

    // Focused zone (set by clicking a zone instrument/mesh): a gentle dolly
    // toward the zone and a partial look-at lean. Damped in, damped out; a
    // snap under reduced motion (lambda → ∞), never a tween of the index.
    const zf = Math.round(world.zoneFocus);
    zoneFocusAmt.current = damp(
      zoneFocusAmt.current,
      zf >= 0 && zf <= LAST_CHAPTER ? 1 : 0,
      world.reduced ? 1000 : 3.5,
      dt,
    );
    if (zoneFocusAmt.current > 0.001 && zf >= 0 && zf <= LAST_CHAPTER) {
      const zp = ZONE_POSITIONS[zf];
      ZONE_POINT.set(zp[0], zp[1], zp[2]);
      ZONE_DIR.copy(ZONE_POINT).sub(pos);
      const dist = ZONE_DIR.length();
      if (dist > 0.001) {
        pos.add(ZONE_DIR.multiplyScalar((Math.min(dist * 0.12, 0.7) / dist) * zoneFocusAmt.current));
      }
      tgt.lerp(ZONE_POINT, 0.15 * zoneFocusAmt.current);
    }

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
