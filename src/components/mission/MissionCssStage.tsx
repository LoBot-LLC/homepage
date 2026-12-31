"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  MISSION_IDS,
  MISSION_LAYOUT,
  dragExceedsThreshold,
  orbitFromDrag,
  rotationFromDrag,
  type MissionDrag,
  type MissionId,
  type MissionRotation,
  type MissionScan,
} from "@/lib/mission";

export type MissionSignalCopy = {
  name: string;
  description: string;
};

type MissionCssStageProps = {
  selected: MissionId;
  hovered: MissionId | null;
  rotations: Record<MissionId, MissionRotation>;
  orbit: MissionRotation;
  scan: MissionScan | null;
  signals: Record<MissionId, MissionSignalCopy>;
  onSelect: (id: MissionId) => void;
  onHover: (id: MissionId | null) => void;
  onRotate: (id: MissionId, rotation: MissionRotation) => void;
  onOrbit: (rotation: MissionRotation) => void;
  onDragChange: (dragging: boolean) => void;
};

/**
 * No-WebGL mission stage.
 *
 * These are real buttons, not a picture of buttons. Pointer capture rotates the
 * selected object, background drag orbits the rig, and arrow keys provide a
 * precise non-pointer alternative. The same stable IDs drive the WebGL scene.
 */
export function MissionCssStage({
  selected,
  hovered,
  rotations,
  orbit,
  scan,
  signals,
  onSelect,
  onHover,
  onRotate,
  onOrbit,
  onDragChange,
}: MissionCssStageProps) {
  const drag = useRef<MissionDrag>(null);
  const suppressClick = useRef<MissionId | null>(null);

  const beginObject = (event: PointerEvent<HTMLButtonElement>, id: MissionId) => {
    if (drag.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.stopPropagation();
    suppressClick.current = null;
    const startRotation = { ...rotations[id] };
    drag.current = {
      pointerId: event.pointerId,
      mode: "object",
      missionId: id,
      startX: event.clientX,
      startY: event.clientY,
      startRotation,
      currentRotation: { ...startRotation },
      moved: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The button still works without capture in older embedded browsers.
    }
    onDragChange(true);
  };

  const moveObject = (event: PointerEvent<HTMLButtonElement>, id: MissionId) => {
    const current = drag.current;
    if (!current || current.mode !== "object" || current.missionId !== id || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved && dragExceedsThreshold(current.startX, current.startY, event.clientX, event.clientY)) {
      current.moved = true;
      onSelect(id);
    }
    if (!current.moved) return;
    const next = rotationFromDrag(current.startRotation, dx, dy);
    current.currentRotation = next;
    onRotate(id, next);
  };

  const endObject = (event: PointerEvent<HTMLButtonElement>, id: MissionId, cancelled = false) => {
    const current = drag.current;
    if (!current || current.mode !== "object" || current.missionId !== id || current.pointerId !== event.pointerId) return;
    if (current.moved && !cancelled) moveObject(event, id);
    if (cancelled && current.moved) onRotate(id, current.startRotation);
    if (current.moved) suppressClick.current = id;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    onDragChange(false);
  };

  const beginOrbit = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current || (event.target as HTMLElement).closest("[data-mission-css-object]")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const startOrbit = { ...orbit };
    drag.current = {
      pointerId: event.pointerId,
      mode: "orbit",
      startX: event.clientX,
      startY: event.clientY,
      startOrbit,
      currentOrbit: { ...startOrbit },
      moved: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // See the object capture fallback above.
    }
    onDragChange(true);
  };

  const moveOrbit = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.mode !== "orbit" || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved && dragExceedsThreshold(current.startX, current.startY, event.clientX, event.clientY)) {
      current.moved = true;
    }
    if (!current.moved) return;
    const next = orbitFromDrag(current.startOrbit, dx, dy);
    current.currentOrbit = next;
    onOrbit(next);
  };

  const endOrbit = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const current = drag.current;
    if (!current || current.mode !== "orbit" || current.pointerId !== event.pointerId) return;
    if (current.moved && !cancelled) moveOrbit(event);
    if (cancelled && current.moved) onOrbit(current.startOrbit);
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    onDragChange(false);
  };

  const onObjectKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: MissionId) => {
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-36, 0],
      ArrowRight: [36, 0],
      ArrowUp: [0, -36],
      ArrowDown: [0, 36],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    onRotate(id, rotationFromDrag(rotations[id], delta[0], delta[1]));
  };

  return (
    <div
      className="mission-css-stage"
      data-mission-css-stage="true"
      onPointerDown={beginOrbit}
      onPointerMove={moveOrbit}
      onPointerUp={(event) => endOrbit(event)}
      onPointerCancel={(event) => endOrbit(event, true)}
      onLostPointerCapture={(event) => endOrbit(event, true)}
    >
      <div
        className="mission-css-rig"
        style={{ transform: `rotateX(${orbit.x}rad) rotateY(${orbit.y}rad)` }}
      >
        <span className="mission-css-stage__halo" aria-hidden="true" />
        <span className="mission-css-stage__ring mission-css-stage__ring--one" aria-hidden="true" />
        <span className="mission-css-stage__ring mission-css-stage__ring--two" aria-hidden="true" />
        <svg className="mission-css-stage__links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 50 L19 27 M50 50 L81 27 M50 50 L27 77 M50 50 L73 77" />
        </svg>

        {MISSION_IDS.map((id, index) => {
          const layout = MISSION_LAYOUT[id];
          const rotation = rotations[id];
          const isSelected = selected === id;
          const isHovered = hovered === id;
          const isScanning = scan?.id === id;
          const style = {
            left: layout.css.left,
            top: layout.css.top,
            "--mission-depth": `${layout.css.depth}px`,
            "--mission-rotation-x": `${rotation.x}rad`,
            "--mission-rotation-y": `${rotation.y}rad`,
            "--mission-color": layout.color,
          } as CSSProperties;
          return (
            <button
              key={id}
              type="button"
              className={`mission-css-object mission-css-object--${id}${isSelected ? " is-selected" : ""}${isHovered ? " is-hovered" : ""}${isScanning ? " is-scanning" : ""}`}
              style={style}
              data-mission-css-object={id}
              data-mission-object={id}
              data-testid={`mission-css-object-${id}`}
              aria-pressed={isSelected}
              aria-label={signals[id].name}
              onClick={(event) => {
                if (suppressClick.current === id) {
                  suppressClick.current = null;
                  event.preventDefault();
                  return;
                }
                onSelect(id);
              }}
              onPointerDown={(event) => beginObject(event, id)}
              onPointerMove={(event) => moveObject(event, id)}
              onPointerUp={(event) => endObject(event, id)}
              onPointerCancel={(event) => endObject(event, id, true)}
              onLostPointerCapture={(event) => endObject(event, id, true)}
              onPointerEnter={() => onHover(id)}
              onPointerLeave={() => {
                if (!drag.current) onHover(null);
              }}
              onKeyDown={(event) => onObjectKeyDown(event, id)}
            >
              <span className="mission-css-object__shape" aria-hidden="true">
                <span className="mission-css-object__core" />
                <span className="mission-css-object__ring" />
              </span>
              <span className="mission-css-object__copy">
                <span className="mission-css-object__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="mission-css-object__name">{signals[id].name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
