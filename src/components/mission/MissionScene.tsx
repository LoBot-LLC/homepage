"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import {
  MISSION_IDS,
  MISSION_LAYOUT,
  createMissionInteraction,
  dragExceedsThreshold,
  isMissionId,
  orbitFromDrag,
  pointerNdc,
  rotationFromDrag,
  type MissionId,
  type MissionInteraction,
  type MissionRotation,
  type MissionScan,
} from "@/lib/mission";

// The controller below owns picking natively. Disable R3F's default DOM event
// manager so pointermove does not perform a second, unthrottled raycast.
const nativeMissionEvents = () => ({ enabled: false, priority: 1 });

export type MissionSceneProps = {
  selected: MissionId;
  hovered: MissionId | null;
  rotations: Record<MissionId, MissionRotation>;
  orbit: MissionRotation;
  scan: MissionScan | null;
  lite: boolean;
  running: boolean;
  reduced: boolean;
  onReady?: () => void;
  onSelect: (id: MissionId) => void;
  onHover: (id: MissionId | null) => void;
  onRotate: (id: MissionId, rotation: MissionRotation) => void;
  onOrbit: (rotation: MissionRotation) => void;
  onDragChange: (dragging: boolean) => void;
};

function updateMissionHover(
  interaction: RefObject<MissionInteraction>,
  canvas: HTMLCanvasElement,
  onHover: (id: MissionId | null) => void,
  id: MissionId | null,
) {
  if (interaction.current.hovered === id) return;
  interaction.current.hovered = id;
  onHover(id);
  canvas.style.cursor = id ? "grab" : "default";
}

function syncMissionOrbit(interaction: RefObject<MissionInteraction>, orbit: MissionRotation) {
  interaction.current.orbit = { ...orbit };
}

function pickableMissionId(object: THREE.Object3D, root: THREE.Object3D): MissionId | null {
  let current: THREE.Object3D | null = object;
  while (current && current !== root) {
    if (current.userData.pickable === true && isMissionId(current.userData.missionId)) {
      return current.userData.missionId;
    }
    current = current.parent;
  }
  return null;
}

/**
 * Native pointer controller around R3F's renderer.
 *
 * R3F's declarative mesh events are useful for simple hover, but a game-like
 * inspector needs one gesture owner for the whole canvas. This controller does
 * the raycast itself, captures the native pointer, and keeps all mutable drag
 * state in a ref. React only receives selection and committed rotation changes.
 */
function MissionController({
  interaction,
  rotations,
  onSelect,
  onHover,
  onRotate,
  onOrbit,
  onDragChange,
}: Pick<
  MissionSceneProps,
  "onSelect" | "onHover" | "onRotate" | "onOrbit" | "onDragChange"
> & {
  interaction: RefObject<MissionInteraction>;
  rotations: Record<MissionId, MissionRotation>;
}) {
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = gl.domElement;
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);
  const rotationsRef = useRef(rotations);
  const lastPointer = useRef({ clientX: 0, clientY: 0 });
  const hoverDirty = useRef(false);

  useEffect(() => {
    rotationsRef.current = rotations;
  }, [rotations]);

  const pick = useCallback(
    (clientX: number, clientY: number): MissionId | null => {
      const rect = canvas.getBoundingClientRect();
      const ndc = pointerNdc(clientX, clientY, rect);
      if (!ndc) return null;
      pointer.set(ndc.x, ndc.y);
      raycaster.setFromCamera(pointer, camera);
      const root = scene.getObjectByName("mission-objects");
      if (!root) return null;
      const hits = raycaster.intersectObject(root, true);
      for (const hit of hits) {
        const id = pickableMissionId(hit.object, root);
        if (id) return id;
      }
      return null;
    },
    [camera, canvas, pointer, raycaster, scene],
  );

  const updateHover = useCallback(
    (id: MissionId | null) => updateMissionHover(interaction, canvas, onHover, id),
    [canvas, interaction, onHover],
  );

  useFrame(() => {
    // Hover raycasts are sampled once per rendered frame, not once per native
    // pointermove event. This keeps dense scenes responsive on software raster.
    if (!hoverDirty.current || interaction.current.drag) return;
    hoverDirty.current = false;
    updateHover(pick(lastPointer.current.clientX, lastPointer.current.clientY));
  });

  useEffect(() => {
    const interactionState = interaction.current;
    const finish = (event: PointerEvent, cancelled = false) => {
      const drag = interaction.current.drag;
      if (!drag || drag.pointerId !== event.pointerId) return;

      if (cancelled) {
        if (drag.moved && drag.mode === "object") onRotate(drag.missionId, drag.startRotation);
        if (drag.moved && drag.mode === "orbit") onOrbit(drag.startOrbit);
      } else if (drag.moved && drag.mode === "object") {
        onRotate(drag.missionId, drag.currentRotation);
      } else if (drag.moved && drag.mode === "orbit") {
        onOrbit(drag.currentOrbit);
      } else if (!drag.moved && drag.mode === "object") {
        onSelect(drag.missionId);
      }

      interaction.current.drag = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      onDragChange(false);
      hoverDirty.current = true;
      canvas.style.cursor = interaction.current.hovered ? "grab" : "default";
      invalidate();
    };

    const cancelActive = () => {
      const drag = interaction.current.drag;
      if (!drag) return;
      if (drag.moved && drag.mode === "object") onRotate(drag.missionId, drag.startRotation);
      if (drag.moved && drag.mode === "orbit") onOrbit(drag.startOrbit);
      interaction.current.drag = null;
      if (canvas.hasPointerCapture(drag.pointerId)) canvas.releasePointerCapture(drag.pointerId);
      onDragChange(false);
      invalidate();
    };

    const moveDrag = (event: PointerEvent) => {
      const drag = interaction.current.drag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      if (!drag.moved && dragExceedsThreshold(drag.startX, drag.startY, event.clientX, event.clientY)) {
        drag.moved = true;
        if (drag.mode === "object") onSelect(drag.missionId);
      }
      if (!drag.moved) return;

      if (drag.mode === "object") {
        const next = rotationFromDrag(drag.startRotation, dx, dy);
        drag.currentRotation = next;
        const object = scene.getObjectByName(`mission-${drag.missionId}`) as THREE.Group | undefined;
        if (object) object.rotation.set(next.x, next.y, object.rotation.z);
      } else {
        const next = orbitFromDrag(drag.startOrbit, dx, dy);
        drag.currentOrbit = next;
        interaction.current.orbit = next;
      }
      invalidate();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (interaction.current.drag || (event.pointerType === "mouse" && event.button !== 0)) return;
      lastPointer.current = { clientX: event.clientX, clientY: event.clientY };
      const id = pick(event.clientX, event.clientY);
      const pointerId = event.pointerId;

      if (id) {
        const object = scene.getObjectByName(`mission-${id}`) as THREE.Group | undefined;
        const startRotation = object
          ? { x: object.rotation.x, y: object.rotation.y }
          : { ...rotationsRef.current[id] };
        interaction.current.drag = {
          pointerId,
          mode: "object",
          missionId: id,
          startX: event.clientX,
          startY: event.clientY,
          startRotation,
          currentRotation: { ...startRotation },
          moved: false,
        };
      } else {
        const startOrbit = { ...interaction.current.orbit };
        interaction.current.drag = {
          pointerId,
          mode: "orbit",
          startX: event.clientX,
          startY: event.clientY,
          startOrbit,
          currentOrbit: { ...startOrbit },
          moved: false,
        };
      }

      try {
        canvas.setPointerCapture(pointerId);
      } catch {
        // Some embedded browsers do not implement capture; window listeners
        // below still provide a complete gesture fallback.
      }
      canvas.style.cursor = "grabbing";
      onDragChange(true);
      event.preventDefault();
      event.stopPropagation();
      invalidate();
    };

    const onPointerMove = (event: PointerEvent) => {
      lastPointer.current = { clientX: event.clientX, clientY: event.clientY };
      if (interaction.current.drag) {
        moveDrag(event);
      } else {
        hoverDirty.current = true;
        invalidate();
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      const drag = interaction.current.drag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.moved) moveDrag(event);
      finish(event);
    };

    const onPointerCancel = (event: PointerEvent) => finish(event, true);
    const onLostCapture = (event: PointerEvent) => {
      if (interaction.current.drag?.pointerId === event.pointerId) cancelActive();
    };
    const onPointerLeave = () => {
      if (!interaction.current.drag) {
        hoverDirty.current = false;
        updateHover(null);
      }
    };
    const onVisibility = () => {
      if (document.hidden) cancelActive();
    };

    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    canvas.addEventListener("pointermove", onPointerMove, { passive: false });
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("lostpointercapture", onLostCapture);
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", cancelActive);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("lostpointercapture", onLostCapture);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", cancelActive);
      document.removeEventListener("visibilitychange", onVisibility);
      const drag = interactionState.drag;
      interactionState.drag = null;
      if (drag && canvas.hasPointerCapture(drag.pointerId)) canvas.releasePointerCapture(drag.pointerId);
    };
  }, [canvas, interaction, invalidate, onDragChange, onOrbit, onRotate, onSelect, pick, scene, updateHover]);

  return null;
}

function ScanRing({
  active,
  token,
  radius,
  color,
  reduced,
}: {
  active: boolean;
  token: number;
  radius: number;
  color: string;
  reduced: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const object = mesh.current;
    if (!object || !active) return;
    const material = object.material as THREE.MeshBasicMaterial;
    if (reduced) {
      object.scale.setScalar(2.4);
      material.opacity = 0;
      return;
    }

    object.scale.setScalar(1);
    material.opacity = 0.85;
    const scale = gsap.to(object.scale, {
      x: 2.8,
      y: 2.8,
      z: 2.8,
      duration: 1.15,
      ease: "power2.out",
      onUpdate: () => invalidate(),
    });
    const fade = gsap.to(material, {
      opacity: 0,
      duration: 1.15,
      ease: "power2.in",
      onUpdate: () => invalidate(),
    });
    return () => {
      scale.kill();
      fade.kill();
    };
  }, [active, reduced, token, invalidate]);

  return (
    <mesh ref={mesh} visible={active} rotation={[Math.PI / 2.4, 0, 0]}>
      <torusGeometry args={[radius * 1.45, 0.014, 8, 72]} />
      <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function MissionGeometry({ id, radius, color, selected }: { id: MissionId; radius: number; color: string; selected: boolean }) {
  const standard = (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={selected ? 0.85 : 0.28}
      metalness={0.62}
      roughness={0.26}
    />
  );

  return (
    <>
      {/* The transparent sphere is a deliberate, generous pick target. It is
          not a visual mesh and does not rely on a shader matching its bounds. */}
      <mesh userData={{ missionId: id, pickable: true }}>
        <sphereGeometry args={[radius * 1.35, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {id === "origin" && (
        <>
          <mesh userData={{ missionId: id, pickable: true }}>
            <icosahedronGeometry args={[radius, 1]} />
            {standard}
          </mesh>
          <mesh scale={0.42}>
            <sphereGeometry args={[radius, 24, 24]} />
            <meshBasicMaterial color="#d9fffb" transparent opacity={0.72} />
          </mesh>
          <mesh scale={1.18}>
            <icosahedronGeometry args={[radius, 1]} />
            <meshBasicMaterial color={color} wireframe transparent opacity={0.32} />
          </mesh>
        </>
      )}

      {id === "oil" && (
        <>
          <mesh userData={{ missionId: id, pickable: true }} rotation={[0.2, 0.1, 0.15]}>
            <dodecahedronGeometry args={[radius, 0]} />
            {standard}
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
            <torusGeometry args={[radius * 1.25, 0.018, 8, 64]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.72} />
          </mesh>
        </>
      )}

      {id === "power" && (
        <>
          <mesh userData={{ missionId: id, pickable: true }}>
            <octahedronGeometry args={[radius, 0]} />
            {standard}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0.3, 0]}>
            <torusGeometry args={[radius * 1.2, 0.016, 8, 64]} />
            <meshBasicMaterial color="#a5f3fc" transparent opacity={0.8} />
          </mesh>
          <mesh rotation={[0.2, Math.PI / 2, 0.4]}>
            <torusGeometry args={[radius * 1.42, 0.01, 8, 64]} />
            <meshBasicMaterial color="#c4b5fd" transparent opacity={0.5} />
          </mesh>
        </>
      )}

      {id === "water" && (
        <>
          <mesh userData={{ missionId: id, pickable: true }}>
            <sphereGeometry args={[radius, 28, 28]} />
            {standard}
          </mesh>
          <mesh scale={1.04}>
            <sphereGeometry args={[radius, 16, 16]} />
            <meshBasicMaterial color="#bfdbfe" wireframe transparent opacity={0.26} />
          </mesh>
          <mesh rotation={[Math.PI / 2.5, 0.2, 0]}>
            <torusGeometry args={[radius * 1.25, 0.014, 8, 64]} />
            <meshBasicMaterial color="#93c5fd" transparent opacity={0.72} />
          </mesh>
        </>
      )}

      {id === "ai" && (
        <>
          <mesh userData={{ missionId: id, pickable: true }} rotation={[0.35, 0.2, 0]}>
            <torusKnotGeometry args={[radius * 0.72, radius * 0.2, 72, 8, 2, 3]} />
            {standard}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 1.25, 0.012, 8, 64]} />
            <meshBasicMaterial color="#ddd6fe" transparent opacity={0.65} />
          </mesh>
        </>
      )}
    </>
  );
}

function MissionObject({
  id,
  selected,
  hovered,
  rotation,
  scan,
  reduced,
  interaction,
}: {
  id: MissionId;
  selected: boolean;
  hovered: boolean;
  rotation: MissionRotation;
  scan: MissionScan | null;
  reduced: boolean;
  interaction: RefObject<MissionInteraction>;
}) {
  const group = useRef<THREE.Group>(null);
  const selectionRing = useRef<THREE.Mesh>(null);
  const layout = MISSION_LAYOUT[id];
  const scanActive = scan?.id === id;
  const scanToken = scanActive ? scan.token : 0;

  useEffect(() => {
    if (group.current) group.current.rotation.set(rotation.x, rotation.y, 0);
  }, [rotation.x, rotation.y]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    const dragging = interaction.current.drag?.mode === "object" && interaction.current.drag.missionId === id;
    if (!reduced && !dragging) object.rotation.y += delta * layout.speed;
    const target = selected ? 1.12 : hovered ? 1.06 : 1;
    const next = reduced ? target : THREE.MathUtils.damp(object.scale.x, target, 8, delta);
    object.scale.setScalar(next);
    if (selectionRing.current && !reduced) selectionRing.current.rotation.z += delta * 0.35;
  });

  return (
    <group ref={group} name={`mission-${id}`} position={layout.position} userData={{ missionId: id }}>
      <MissionGeometry id={id} radius={layout.radius} color={layout.color} selected={selected} />
      <mesh ref={selectionRing} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[layout.radius * 1.55, selected ? 0.022 : 0.01, 8, 72]} />
        <meshBasicMaterial
          color={layout.color}
          transparent
          opacity={selected ? 0.95 : hovered ? 0.55 : 0.16}
          depthWrite={false}
        />
      </mesh>
      <ScanRing active={scanActive} token={scanToken} radius={layout.radius} color={layout.color} reduced={reduced} />
    </group>
  );
}

function MissionLinks({ reduced }: { reduced: boolean }) {
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const links = useMemo(
    () =>
      MISSION_IDS.filter((id) => id !== "origin").map((id, index) => ({
        id,
        index,
        from: new THREE.Vector3(...MISSION_LAYOUT.origin.position),
        to: new THREE.Vector3(...MISSION_LAYOUT[id].position),
        color: MISSION_LAYOUT[id].color,
      })),
    [],
  );

  useFrame((state) => {
    if (reduced) return;
    links.forEach((link) => {
      const pulse = pulses.current[link.index];
      if (!pulse) return;
      const t = (state.clock.elapsedTime * 0.16 + link.index * 0.19) % 1;
      pulse.position.lerpVectors(link.from, link.to, t);
    });
  });

  return (
    <>
      {links.map((link) => (
        <group key={link.id}>
          <Line
            points={[link.from, link.to]}
            color={link.color}
            lineWidth={1}
            transparent
            opacity={0.26}
            depthWrite={false}
          />
          <mesh ref={(node) => { pulses.current[link.index] = node; }}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color={link.color} transparent opacity={0.9} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function MissionStars({ lite, reduced }: { lite: boolean; reduced: boolean }) {
  const points = useRef<THREE.Points>(null);
  const count = lite ? 90 : 220;
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const x = Math.sin(index * 12.9898) * 43758.5453;
      const y = Math.sin(index * 78.233) * 12345.6789;
      const z = Math.sin(index * 39.425) * 24634.6345;
      positions[index * 3] = (x - Math.floor(x) - 0.5) * 18;
      positions[index * 3 + 1] = (y - Math.floor(y) - 0.5) * 12;
      positions[index * 3 + 2] = (z - Math.floor(z) - 0.5) * 12 - 3;
    }
    const next = new THREE.BufferGeometry();
    next.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return next;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (!reduced && points.current) points.current.rotation.y += delta * 0.008;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#a5f3fc" size={lite ? 0.025 : 0.035} transparent opacity={0.58} depthWrite={false} />
    </points>
  );
}

function MissionRig({
  children,
  interaction,
  orbit,
  reduced,
}: {
  children: React.ReactNode;
  interaction: RefObject<MissionInteraction>;
  orbit: MissionRotation;
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    syncMissionOrbit(interaction, orbit);
  }, [interaction, orbit]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const target = interaction.current.orbit;
    const factor = reduced ? 1 : 1 - Math.exp(-8 * Math.min(delta, 0.05));
    group.current.rotation.x += (target.x - group.current.rotation.x) * factor;
    group.current.rotation.y += (target.y - group.current.rotation.y) * factor;
  });

  return <group ref={group}>{children}</group>;
}

/** The bounded, independently owned mission viewport. */
export default function MissionScene(props: MissionSceneProps) {
  const { lite, running, reduced, onReady } = props;
  const interaction = useRef<MissionInteraction>(createMissionInteraction());

  return (
    <Canvas
      className="mission-console__canvas"
      data-mission-canvas="true"
      dpr={lite ? 0.65 : [1, 1.5]}
      frameloop={running ? (reduced ? "demand" : "always") : "never"}
      camera={{ position: [0, 0.25, 9.5], fov: 42, near: 0.1, far: 100 }}
      gl={{
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: lite ? "low-power" : "high-performance",
        failIfMajorPerformanceCaveat: false,
      }}
      style={{ touchAction: "pan-y" }}
      events={nativeMissionEvents}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.setClearColor(new THREE.Color("#050816"), 1);
        requestAnimationFrame(() => onReady?.());
      }}
    >
      <color attach="background" args={["#050816"]} />
      <fog attach="fog" args={["#050816", 10, 24]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 6, 7]} intensity={2.1} color="#d9fffb" />
      <directionalLight position={[-5, -2, 4]} intensity={1.1} color="#c4b5fd" />
      <pointLight position={[0, 0, 4]} intensity={1.4} color="#67e8f9" />

      <group name="mission-objects">
        <MissionRig interaction={interaction} orbit={props.orbit} reduced={reduced}>
          <MissionStars lite={lite} reduced={reduced} />
          <MissionLinks reduced={reduced} />
          {MISSION_IDS.map((id) => (
            <MissionObject
              key={id}
              id={id}
              selected={props.selected === id}
              hovered={props.hovered === id}
              rotation={props.rotations[id]}
              scan={props.scan}
              reduced={reduced}
              interaction={interaction}
            />
          ))}
        </MissionRig>
      </group>
      <MissionController
        interaction={interaction}
        rotations={props.rotations}
        onSelect={props.onSelect}
        onHover={props.onHover}
        onRotate={props.onRotate}
        onOrbit={props.onOrbit}
        onDragChange={props.onDragChange}
      />
    </Canvas>
  );
}
