"use client";

import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { world } from "@/lib/world";
import { useApp } from "@/components/Providers";
import {
  dragExceedsThreshold,
  finishUniverseScan,
  getUniverseState,
  hoverUniverse,
  isUniverseId,
  orbitFromDrag,
  pointerNdc,
  resetUniverse,
  rotateUniverse,
  rotationFromDrag,
  scanUniverse,
  selectUniverse,
  setUniverseDrag,
  subscribeUniverse,
  setUniverseOrbit,
  setUniverseRotation,
  universeObject,
  type UniverseId,
  type UniverseRotation,
} from "@/lib/universe";

type UniverseDrag = {
  pointerId: number;
  mode: "object" | "orbit";
  id: UniverseId | null;
  startX: number;
  startY: number;
  startRotation: UniverseRotation;
  currentRotation: UniverseRotation;
  startOrbit: UniverseRotation;
  currentOrbit: UniverseRotation;
  moved: boolean;
} | null;

function pickableId(object: THREE.Object3D, root: THREE.Object3D): UniverseId | null {
  let current: THREE.Object3D | null = object;
  while (current && current !== root) {
    if (current.userData.pickable === true && isUniverseId(current.userData.universeId)) {
      return current.userData.universeId;
    }
    current = current.parent;
  }
  return null;
}

/**
 * One native gesture owner for the persistent canvas. R3F's default event
 * manager remains available for other scenes, but this controller deliberately
 * owns picking here so hover work is frame-throttled and drag state is atomic.
 */
function WorldInteractionController() {
  const { t } = useApp();
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = gl.domElement;
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);
  const drag = useRef<UniverseDrag>(null);
  const lastPointer = useRef({ clientX: 0, clientY: 0 });
  const hoverDirty = useRef(false);

  const pick = useCallback(
    (clientX: number, clientY: number): UniverseId | null => {
      const rect = canvas.getBoundingClientRect();
      const ndc = pointerNdc(clientX, clientY, rect);
      if (!ndc) return null;
      pointer.set(ndc.x, ndc.y);
      raycaster.setFromCamera(pointer, camera);
      const root = scene.getObjectByName("universe-objects");
      if (!root) return null;
      const hits = raycaster.intersectObject(root, true);
      for (const hit of hits) {
        const id = pickableId(hit.object, root);
        if (!id) continue;
        // Only the composed chapter can capture a pointer. Objects in other
        // chapters remain visible in the distance but cannot steal a gesture.
        if (Math.abs(world.ts - universeObject(id).index) <= 0.8) return id;
      }
      return null;
    },
    [camera, canvas, pointer, raycaster, scene],
  );

  const updateHover = useCallback(
    (id: UniverseId | null) => {
      if (getUniverseState().hovered === id) return;
      hoverUniverse(id);
      canvas.dataset.universeHovered = id ?? "";
      canvas.style.cursor = id ? "grab" : "default";
    },
    [canvas],
  );

  useFrame(() => {
    if (!hoverDirty.current || drag.current) return;
    hoverDirty.current = false;
    updateHover(pick(lastPointer.current.clientX, lastPointer.current.clientY));
  });

  // HTML controls and keyboard actions can change the shared model while
  // R3F is in demand mode. Publish those changes to the render loop too.
  useEffect(() => {
    const unsubscribe = subscribeUniverse(() => invalidate());
    return () => {
      unsubscribe();
    };
  }, [invalidate]);

  useEffect(() => {
    const finish = (event: PointerEvent, cancelled = false) => {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;

      if (!cancelled && current.moved) {
        const dx = event.clientX - current.startX;
        const dy = event.clientY - current.startY;
        if (current.mode === "object" && current.id) {
          const next = rotationFromDrag(current.startRotation, dx, dy);
          current.currentRotation = next;
          setUniverseRotation(current.id, next);
        } else if (current.mode === "orbit") {
          const next = orbitFromDrag(current.startOrbit, dx, dy);
          current.currentOrbit = next;
          setUniverseOrbit(next);
        }
      } else if (cancelled) {
        if (current.mode === "object" && current.id) {
          setUniverseRotation(current.id, current.startRotation);
        } else if (current.mode === "orbit") {
          setUniverseOrbit(current.startOrbit);
        }
      } else if (!current.moved && current.mode === "object" && current.id) {
        selectUniverse(current.id);
      }

      drag.current = null;
      setUniverseDrag(false);
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = getUniverseState().hovered ? "grab" : "default";
      hoverDirty.current = true;
      invalidate();
    };

    const cancelActive = () => {
      const current = drag.current;
      if (!current) return;
      if (current.mode === "object" && current.id) {
        setUniverseRotation(current.id, current.startRotation);
      } else if (current.mode === "orbit") {
        setUniverseOrbit(current.startOrbit);
      }
      drag.current = null;
      setUniverseDrag(false);
      if (canvas.hasPointerCapture(current.pointerId)) canvas.releasePointerCapture(current.pointerId);
      canvas.style.cursor = "default";
      invalidate();
    };

    const moveDrag = (event: PointerEvent) => {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      const dx = event.clientX - current.startX;
      const dy = event.clientY - current.startY;
      if (!current.moved && dragExceedsThreshold(current.startX, current.startY, event.clientX, event.clientY)) {
        current.moved = true;
        if (current.mode === "object" && current.id) selectUniverse(current.id);
      }
      if (!current.moved) return;

      if (current.mode === "object" && current.id) {
        const next = rotationFromDrag(current.startRotation, dx, dy);
        current.currentRotation = next;
        // During the gesture, update the mutable store without notifying React
        // on every pointermove. The committed value is published on pointerup.
        setUniverseRotation(current.id, next, false);
      } else if (current.mode === "orbit") {
        const next = orbitFromDrag(current.startOrbit, dx, dy);
        current.currentOrbit = next;
        setUniverseOrbit(next, false);
      }
      invalidate();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (drag.current || (event.pointerType === "mouse" && event.button !== 0)) return;
      lastPointer.current = { clientX: event.clientX, clientY: event.clientY };
      const id = pick(event.clientX, event.clientY);
      const startRotation = id ? { ...getUniverseState().rotations[id] } : { x: 0, y: 0 };
      const startOrbit = { ...getUniverseState().orbit };
      drag.current = {
        pointerId: event.pointerId,
        mode: id ? "object" : "orbit",
        id,
        startX: event.clientX,
        startY: event.clientY,
        startRotation,
        currentRotation: { ...startRotation },
        startOrbit,
        currentOrbit: { ...startOrbit },
        moved: false,
      };
      setUniverseDrag(true, id);
      canvas.style.cursor = "grabbing";
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Window-level pointerup/cancel below still completes the gesture.
      }
      // Keep keyboard shortcuts available after a mouse gesture without
      // scrolling the page. Touch retains its native pan behavior.
      canvas.focus({ preventScroll: true });
      if (event.pointerType === "mouse") event.preventDefault();
      invalidate();
    };

    const onPointerMove = (event: PointerEvent) => {
      lastPointer.current = { clientX: event.clientX, clientY: event.clientY };
      if (drag.current) moveDrag(event);
      else {
        hoverDirty.current = true;
        invalidate();
      }
    };

    const onPointerUp = (event: PointerEvent) => finish(event);
    const onPointerCancel = (event: PointerEvent) => finish(event, true);
    const onLostCapture = (event: PointerEvent) => {
      if (drag.current?.pointerId === event.pointerId) cancelActive();
    };
    const onPointerLeave = () => {
      if (!drag.current) {
        hoverDirty.current = false;
        updateHover(null);
      }
    };
    const onVisibility = () => {
      if (document.hidden) cancelActive();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancelActive();
        finishUniverseScan();
        return;
      }
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        resetUniverse();
        return;
      }
      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        scanUniverse();
        window.setTimeout(finishUniverseScan, 1200);
        return;
      }
      const deltas: Record<string, [number, number]> = {
        ArrowLeft: [-36, 0],
        ArrowRight: [36, 0],
        ArrowUp: [0, -36],
        ArrowDown: [0, 36],
      };
      const delta = deltas[event.key];
      if (!delta) return;
      event.preventDefault();
      rotateUniverse(getUniverseState().selected, delta[0], delta[1]);
    };

    canvas.tabIndex = 0;
    canvas.style.touchAction = "pan-y";
    canvas.setAttribute("role", "group");
    canvas.setAttribute("aria-label", t.home.universe.viewportLabel);
    canvas.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown S R Escape");
    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    canvas.addEventListener("pointermove", onPointerMove, { passive: false });
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("lostpointercapture", onLostCapture);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("keydown", onKeyDown);
    // Capture is not implemented by every embedded browser. These two listeners
    // are harmless fallbacks; finish() is idempotent after the first call.
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("blur", cancelActive);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("lostpointercapture", onLostCapture);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("blur", cancelActive);
      document.removeEventListener("visibilitychange", onVisibility);
      const current = drag.current;
      drag.current = null;
      if (current && canvas.hasPointerCapture(current.pointerId)) canvas.releasePointerCapture(current.pointerId);
    };
  }, [canvas, invalidate, pick, scene, updateHover, t]);

  return null;
}

/** A pick proxy and a visible selection ring around one persistent zone. */
export function UniverseObject({
  id,
  index,
  radius,
  color,
  position,
  children,
}: {
  id: UniverseId;
  index: number;
  radius: number;
  color: string;
  position: readonly [number, number, number];
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const object = group.current;
    if (!object) return;
    const current = getUniverseState();
    const selected = current.selected === id;
    const hovered = current.hovered === id;
    const manipulating = current.dragging && current.active === id;
    const rotation = current.rotations[id];
    const time = state.clock.elapsedTime;
    const ambient = world.reduced ? 0 : time * 0.035 * (index % 2 === 0 ? 1 : -1);

    if (manipulating) {
      object.rotation.x = rotation.x;
      object.rotation.y = rotation.y;
    } else {
      object.rotation.x = THREE.MathUtils.damp(
        object.rotation.x,
        rotation.x + (world.reduced ? 0 : Math.sin(time * 0.25 + index) * 0.025),
        6,
        delta,
      );
      object.rotation.y = THREE.MathUtils.damp(object.rotation.y, rotation.y + ambient, 6, delta);
    }

    const targetScale = selected ? 1.06 : hovered ? 1.03 : 1;
    const nextScale = world.reduced ? targetScale : THREE.MathUtils.damp(object.scale.x, targetScale, 8, delta);
    object.scale.setScalar(nextScale);

    if (ring.current) {
      const material = ring.current.material as THREE.MeshBasicMaterial;
      const visible = Math.abs(world.ts - index) <= 0.85 && (selected || hovered || current.scanning);
      ring.current.visible = visible;
      if (visible) {
        ring.current.rotation.z += delta * (world.reduced ? 0 : 0.35);
        const pulse = current.scanning && !world.reduced ? 1 + Math.sin(time * 8) * 0.12 : 1;
        ring.current.scale.setScalar(pulse);
        material.opacity = current.scanning ? 0.9 : selected ? 0.65 : 0.35;
      }
    }
  });

  return (
    <group ref={group} name={`universe-${id}`} position={position}>
      {children}
      <mesh
        name={`universe-pick-${id}`}
        userData={{ universeId: id, pickable: true }}
        frustumCulled={false}
      >
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring} visible={false} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[radius * 1.08, 0.025, 8, 72]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export { WorldInteractionController };
