"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { useApp } from "@/components/Providers";
import { Glyph } from "@/components/Glyphs";
import { Shell } from "@/components/ui";
import { scrollToTarget } from "@/lib/scroll";
import { useWorld } from "@/lib/use-world";
import {
  UNIVERSE_OBJECTS,
  finishUniverseScan,
  getServerUniverseState,
  getUniverseState,
  nextUniverseId,
  resetUniverse,
  rotateUniverse,
  scanUniverse,
  selectUniverse,
  subscribeUniverse,
  universeObject,
  type UniverseId,
} from "@/lib/universe";

/** Semantic foreground controls for the persistent, pointer-enabled world. */
export function WorldExplorer() {
  const { t } = useApp();
  const u = t.home.universe;
  const { mode } = useWorld();
  const state = useSyncExternalStore(subscribeUniverse, getUniverseState, getServerUniverseState);
  const choiceRefs = useRef<Partial<Record<UniverseId, HTMLButtonElement | null>>>({});
  const scanTimer = useRef<number | null>(null);

  const clearScanTimer = useCallback(() => {
    if (scanTimer.current !== null) {
      window.clearTimeout(scanTimer.current);
      scanTimer.current = null;
    }
  }, []);

  useEffect(() => clearScanTimer, [clearScanTimer]);

  const travelTo = useCallback((id: UniverseId) => {
    selectUniverse(id);
    scrollToTarget(`#${universeObject(id).chapterId}`, -80);
  }, []);

  const runScan = useCallback(() => {
    if (state.scanning) return;
    clearScanTimer();
    scanUniverse();
    scanTimer.current = window.setTimeout(() => {
      scanTimer.current = null;
      finishUniverseScan();
    }, 1200);
  }, [clearScanTimer, state.scanning]);

  const onChoiceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: UniverseId) => {
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
    if (!direction) return;
    event.preventDefault();
    const next = nextUniverseId(id, direction as 1 | -1);
    travelTo(next);
    choiceRefs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <section
      id="universe-explorer"
      className="universe-explorer-section"
      aria-labelledby="universe-explorer-title"
    >
      <Shell>
        <div
          className="universe-explorer"
          data-testid="universe-explorer"
          data-universe-selected={state.selected}
          data-universe-scanning={state.scanning ? "true" : "false"}
          data-universe-dragging={state.dragging ? "true" : "false"}
          data-universe-rotation-x={state.rotations[state.selected].x.toFixed(4)}
          data-universe-rotation-y={state.rotations[state.selected].y.toFixed(4)}
          data-universe-orbit-x={state.orbit.x.toFixed(4)}
          data-universe-orbit-y={state.orbit.y.toFixed(4)}
          data-world-mode={mode}
        >
          <header className="universe-explorer__header">
            <div>
              <span className="eyebrow">{u.eyebrow}</span>
              <h2 id="universe-explorer-title">{u.title}</h2>
              <p>{u.description}</p>
            </div>
            <span className="universe-explorer__mode" aria-hidden="true">
              {mode === "dom" ? "CSS 3D" : mode === "lite" ? "WebGL lite" : "WebGL live"}
            </span>
          </header>

          <div className="universe-explorer__body">
            <nav className="universe-explorer__chapters" aria-label={u.label}>
              {UNIVERSE_OBJECTS.map((object, index) => (
                <button
                  key={object.id}
                  ref={(node) => { choiceRefs.current[object.id] = node; }}
                  type="button"
                  className={state.selected === object.id ? "is-selected" : undefined}
                  data-universe-object={object.id}
                  data-chapter-target={object.chapterId}
                  aria-pressed={state.selected === object.id}
                  onClick={() => travelTo(object.id)}
                  onKeyDown={(event) => onChoiceKeyDown(event, object.id)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{u.chapters[object.id]}</span>
                  <small>{u.objectLabels[object.id]}</small>
                </button>
              ))}
            </nav>

            <aside className="universe-explorer__controls" aria-label={u.controlsLabel}>
              <p className="universe-explorer__selected" aria-live="polite">
                <span>{u.selected}</span>
                <strong>{u.objectLabels[state.selected]}</strong>
              </p>
              <div className="universe-explorer__rotate" role="group" aria-label={u.rotateLabel}>
                <button type="button" data-testid="universe-rotate-left" aria-label={u.rotateLeft} onClick={() => rotateUniverse(state.selected, -36, 0)}>←</button>
                <button type="button" data-testid="universe-rotate-right" aria-label={u.rotateRight} onClick={() => rotateUniverse(state.selected, 36, 0)}>→</button>
                <button type="button" data-testid="universe-rotate-up" aria-label={u.rotateUp} onClick={() => rotateUniverse(state.selected, 0, -36)}>↑</button>
                <button type="button" data-testid="universe-rotate-down" aria-label={u.rotateDown} onClick={() => rotateUniverse(state.selected, 0, 36)}>↓</button>
              </div>
              <div className="universe-explorer__actions">
                <button type="button" data-testid="universe-scan" onClick={runScan} disabled={state.scanning}>
                  <Glyph name="search" className="h-4 w-4" />
                  {state.scanning ? u.scanning : u.scan}
                </button>
                <button type="button" data-testid="universe-reset" onClick={resetUniverse}>
                  <Glyph name="target" className="h-4 w-4" />
                  {u.reset}
                </button>
              </div>
              <p className="universe-explorer__instructions">{u.instructions}</p>
            </aside>
          </div>
        </div>
      </Shell>
    </section>
  );
}
