"use client";

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  clearFocus,
  focusLivePiece,
  getLiveSnapshot,
  liveObject,
  setHover,
  subscribeLiveObject,
  type LiveSnapshot,
} from "@/lib/live-object";

/**
 * DOM → 3D bridge.
 *
 * Mirrors the shared live-object store into React on discrete transitions
 * only (the store publishes a new snapshot solely when hover / focus / drag /
 * pulse / input mode actually changes). Continuous values (rotation, hover
 * energy, pulse) stay in the store's mutable object and are never mirrored
 * here, so pointer moves never re-render page text.
 */
export function useLiveObject(): LiveSnapshot {
  const [snapshot, setSnapshot] = useState<LiveSnapshot>(getLiveSnapshot);

  useEffect(() => subscribeLiveObject(setSnapshot), []);

  return snapshot;
}

export type LivePieceHandlers = {
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

export type LivePieceState = {
  active: boolean;
  focused: boolean;
  hovered: boolean;
  handlers: LivePieceHandlers;
};

const NON_ACTIVATING = "a,button,input,select,textarea,[role='button']";

/**
 * Bind any DOM text element to a live 3D piece (1 = core, 2–5 = market nodes).
 * Hover previews, click/Enter/Space locks and unlocks through the same shared
 * store slot as the 3D hotspots, so the text box and the object always agree.
 */
export function useLivePiece(piece: number): LivePieceState {
  const snapshot = useLiveObject();
  const hovered = snapshot.hovered === piece;
  const focused = snapshot.focused === piece;
  const active = hovered || focused;

  const toggle = useCallback(() => {
    if (liveObject.focused === piece) {
      clearFocus();
    } else {
      focusLivePiece(piece);
    }
  }, [piece]);

  const handlers = useMemo<LivePieceHandlers>(
    () => ({
      onPointerEnter: (event) => {
        if (event.pointerType === "mouse" && !liveObject.dragging) setHover(piece);
      },
      onPointerLeave: () => {
        if (liveObject.hovered === piece && !liveObject.dragging) setHover(0);
      },
      onFocus: () => {
        if (!liveObject.dragging) setHover(piece);
      },
      onBlur: () => {
        if (liveObject.hovered === piece && !liveObject.dragging) setHover(0);
      },
      onClick: toggle,
      onKeyDown: (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const target = event.target as HTMLElement | null;
        // Native controls already synthesize a click from Enter/Space.
        if (target?.closest?.(NON_ACTIVATING)) return;
        event.preventDefault();
        toggle();
      },
    }),
    [piece, toggle],
  );

  // Never strand a hover preview when the bound element unmounts.
  useEffect(() => {
    return () => {
      if (liveObject.hovered === piece && !liveObject.dragging) setHover(0);
    };
  }, [piece]);

  return { active, focused, hovered, handlers };
}
