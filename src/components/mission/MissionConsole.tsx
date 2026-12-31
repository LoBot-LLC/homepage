"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useApp } from "@/components/Providers";
import { Glyph } from "@/components/Glyphs";
import { Reveal, SplitText } from "@/components/fx/motion";
import { useWorld } from "@/lib/use-world";
import type { WorldMode } from "@/lib/world-mode";
import {
  INITIAL_MISSION_ORBIT,
  INITIAL_MISSION_ROTATIONS,
  MISSION_IDS,
  missionIndex,
  missionReading,
  nextMissionId,
  rotationFromDrag,
  type MissionId,
  type MissionRotation,
  type MissionScan,
} from "@/lib/mission";
import { MissionCssStage } from "./MissionCssStage";

const Scene = dynamic(() => import("./MissionScene"), { ssr: false });

type MissionStatus = "ready" | "scanning" | "complete";

function freshRotations(): Record<MissionId, MissionRotation> {
  return Object.fromEntries(
    MISSION_IDS.map((id) => [id, { ...INITIAL_MISSION_ROTATIONS[id] }]),
  ) as Record<MissionId, MissionRotation>;
}

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * A company-specific mission console rather than another decorative canvas.
 * Every visible object has a stable ID, a DOM button, a description, and the
 * same rotation/scan state in WebGL and CSS-3D modes.
 */
export function MissionConsole() {
  const { t } = useApp();
  const m = t.home.mission;
  const { mode } = useWorld();
  const root = useRef<HTMLDivElement>(null);
  const choiceRefs = useRef<Partial<Record<MissionId, HTMLButtonElement | null>>>({});
  const scanTimer = useRef<number | null>(null);
  const scanToken = useRef(0);

  const [selected, setSelected] = useState<MissionId>("origin");
  const [hovered, setHovered] = useState<MissionId | null>(null);
  const [rotations, setRotations] = useState<Record<MissionId, MissionRotation>>(freshRotations);
  const [orbit, setOrbit] = useState<MissionRotation>({ ...INITIAL_MISSION_ORBIT });
  const [scan, setScan] = useState<MissionScan | null>(null);
  const [scanCount, setScanCount] = useState(0);
  const [status, setStatus] = useState<MissionStatus>("ready");
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [mounted, setMounted] = useState(false);
  const [running, setRunning] = useState(false);
  const [readyMode, setReadyMode] = useState<WorldMode | null>(null);
  const [brokenMode, setBrokenMode] = useState<WorldMode | null>(null);
  const [reduced, setReduced] = useState(false);

  const clearScanTimer = useCallback(() => {
    if (scanTimer.current !== null) {
      window.clearTimeout(scanTimer.current);
      scanTimer.current = null;
    }
  }, []);

  const cancelScan = useCallback(() => {
    clearScanTimer();
    setScan(null);
    setStatus("ready");
  }, [clearScanTimer]);

  const selectMission = useCallback(
    (id: MissionId) => {
      cancelScan();
      setSelected(id);
      setAnnouncement(m.signals[id].name);
    },
    [cancelScan, m.signals],
  );

  const handleRotate = useCallback((id: MissionId, rotation: MissionRotation) => {
    setRotations((current) => ({ ...current, [id]: rotation }));
  }, []);

  const handleOrbit = useCallback((rotation: MissionRotation) => {
    setOrbit(rotation);
  }, []);

  const rotateSelected = useCallback(
    (dx: number, dy: number) => {
      setRotations((current) => ({
        ...current,
        [selected]: rotationFromDrag(current[selected], dx, dy),
      }));
    },
    [selected],
  );

  const runScan = useCallback(() => {
    if (status === "scanning") return;
    clearScanTimer();
    const token = ++scanToken.current;
    setScan({ id: selected, token });
    setStatus("scanning");
    setAnnouncement(m.scanning);
    scanTimer.current = window.setTimeout(() => {
      scanTimer.current = null;
      setScan(null);
      setScanCount((count) => count + 1);
      setStatus("complete");
      setAnnouncement(m.scanComplete);
    }, 1200);
  }, [clearScanTimer, m.scanComplete, m.scanning, selected, status]);

  const reset = useCallback(() => {
    cancelScan();
    setRotations(freshRotations());
    setOrbit({ ...INITIAL_MISSION_ORBIT });
    setScanCount(0);
    setAnnouncement(m.reset);
  }, [cancelScan, m.reset]);

  useEffect(() => {
    return () => {
      if (scanTimer.current !== null) window.clearTimeout(scanTimer.current);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
        setRunning(entry.isIntersecting);
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const sceneReady = readyMode === mode;
  const broken = brokenMode === mode;
  const webgl = (mode === "webgl" || mode === "lite") && !broken;
  const showScene = webgl && mounted;
  const live = showScene && sceneReady;
  const selectedSignal = m.signals[selected];
  const reading = missionReading(selected, scanCount, m.signals);
  const modeLabel = mode === "dom" ? m.staticMode : mode === "lite" ? m.liteMode : m.webglMode;
  const statusLabel = status === "scanning" ? m.scanning : status === "complete" ? m.scanComplete : m.ready;
  const scanLabel = status === "scanning" ? m.scanning : status === "complete" ? m.rescan : m.scan;

  const onViewportKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Shortcuts belong to the focused viewport, not to every child button.
    if (event.target !== event.currentTarget) return;
    if (event.key === "Escape") {
      event.preventDefault();
      cancelScan();
      return;
    }
    if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      runScan();
      return;
    }
    if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      reset();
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
    rotateSelected(delta[0], delta[1]);
  };

  const onChoiceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: MissionId) => {
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const next = nextMissionId(id, direction as 1 | -1);
    selectMission(next);
    choiceRefs.current[next]?.focus();
  };

  const sceneProps = {
    selected,
    hovered,
    rotations,
    orbit,
    scan,
    lite: mode === "lite",
    running,
    reduced,
    onReady: () => setReadyMode(mode),
    onSelect: selectMission,
    onHover: setHovered,
    onRotate: handleRotate,
    onOrbit: handleOrbit,
    onDragChange: setDragging,
  };

  return (
    <div
      ref={root}
      className="mission-console"
      data-testid="mission-console"
      data-mission-live={live ? "true" : "false"}
      data-mission-selected={selected}
      data-mission-dragging={dragging ? "true" : "false"}
      data-mission-rotation-x={rotations[selected].x.toFixed(4)}
      data-mission-rotation-y={rotations[selected].y.toFixed(4)}
      data-mission-orbit-x={orbit.x.toFixed(4)}
      data-mission-orbit-y={orbit.y.toFixed(4)}
      data-world-mode={mode}
      role="region"
      aria-label={m.title}
    >
      <div className="mission-console__ambient" aria-hidden="true" />
      <header className="mission-console__header">
        <div>
          <Reveal y={12}>
            <span className="eyebrow">{m.eyebrow}</span>
          </Reveal>
          <SplitText as="h2" text={m.title} className="mission-console__title" />
          <Reveal delay={0.08}>
            <p className="mission-console__subtitle">{m.subtitle}</p>
          </Reveal>
        </div>
        <div className="mission-console__status" data-status={status}>
          <span className="mission-console__status-dot" aria-hidden="true" />
          <span>{statusLabel}</span>
        </div>
      </header>

      <div className="mission-console__grid">
        <div
          className="mission-console__viewport"
          tabIndex={0}
          role="group"
          aria-label={m.viewportLabel}
          aria-describedby="mission-console-instructions"
          onKeyDown={onViewportKeyDown}
        >
          <div className="mission-console__hud mission-console__hud--top" aria-hidden="true">
            <span>{m.signal} {String(missionIndex(selected) + 1).padStart(2, "0")} / 05</span>
            <span>{selectedSignal.name}</span>
          </div>

          <div className="mission-console__stage">
            {showScene && (
              <div className={`mission-console__scene${live ? " is-live" : ""}`}>
                <SceneBoundary
                  onFail={() => setBrokenMode(mode)}
                >
                  <Scene key={mode} {...sceneProps} />
                </SceneBoundary>
              </div>
            )}
            {!live && (
              <MissionCssStage
                selected={selected}
                hovered={hovered}
                rotations={rotations}
                orbit={orbit}
                scan={scan}
                signals={m.signals}
                onSelect={selectMission}
                onHover={setHovered}
                onRotate={handleRotate}
                onOrbit={handleOrbit}
                onDragChange={setDragging}
              />
            )}
          </div>

          <div className="mission-console__hud mission-console__hud--bottom">
            <span>{m.viewportHint}</span>
            <span data-mission-mode={mode}>{modeLabel}</span>
          </div>
        </div>

        <aside className="mission-console__panel" aria-label={m.panelLabel}>
          <div className="mission-console__selected" aria-live="polite">
            <span className="mission-console__micro">{m.selectedSignal}</span>
            <h3>{selectedSignal.name}</h3>
            <p>{selectedSignal.description}</p>
          </div>

          <div className="mission-console__readout" aria-label={m.readoutLabel}>
            <div className="mission-console__reading">
              <span>{m.simulatedReading}</span>
              <strong>{reading.value}</strong>
              <small>{reading.unit}</small>
            </div>
            <div className="mission-console__metrics">
              <span><small>{m.horizon}</small><strong>10Y</strong></span>
              <span><small>{m.drivers}</small><strong>8×</strong></span>
            </div>
          </div>

          <button
            type="button"
            className="mission-console__scan"
            data-testid="mission-scan"
            onClick={runScan}
            disabled={status === "scanning"}
          >
            <Glyph name="search" className="h-4 w-4" />
            <span>{scanLabel}</span>
            <span className="mission-console__key" aria-hidden="true">S</span>
          </button>

          <div className="mission-console__choices" role="group" aria-label={m.chooseSignal}>
            {MISSION_IDS.map((id, index) => (
              <button
                key={id}
                ref={(node) => { choiceRefs.current[id] = node; }}
                type="button"
                className={`mission-console__choice${selected === id ? " is-selected" : ""}`}
                data-testid={`mission-select-${id}`}
                data-mission-choice={id}
                aria-pressed={selected === id}
                onClick={() => selectMission(id)}
                onKeyDown={(event) => onChoiceKeyDown(event, id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{m.signals[id].name}</span>
                <i aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="mission-console__rotate" role="group" aria-label={m.rotateLabel}>
            <span>{m.rotateLabel}</span>
            <div>
              <button type="button" data-testid="mission-rotate-left" aria-label={m.rotateLeft} onClick={() => rotateSelected(-36, 0)}>←</button>
              <button type="button" data-testid="mission-rotate-right" aria-label={m.rotateRight} onClick={() => rotateSelected(36, 0)}>→</button>
              <button type="button" data-testid="mission-rotate-up" aria-label={m.rotateUp} onClick={() => rotateSelected(0, -36)}>↑</button>
              <button type="button" data-testid="mission-rotate-down" aria-label={m.rotateDown} onClick={() => rotateSelected(0, 36)}>↓</button>
            </div>
          </div>

          <button type="button" className="mission-console__reset" data-testid="mission-reset" onClick={reset}>
            <Glyph name="target" className="h-4 w-4" />
            {m.reset}
            <span className="mission-console__key" aria-hidden="true">R</span>
          </button>

          <p id="mission-console-instructions" className="mission-console__instructions">
            {m.instructions}
          </p>
          <p className="mission-console__simulation-note">{m.simulationNote}</p>
        </aside>
      </div>

      <div className="mission-console__scenarios" aria-label={m.scenarioTitle}>
        <span className="mission-console__micro">{m.scenarioTitle}</span>
        <div>
          {(["optimistic", "average", "pessimistic"] as const).map((key, index) => (
            <span key={key} data-scenario={key}>
              <i style={{ width: `${42 + index * 24}%` }} aria-hidden="true" />
              <b>{m[key]}</b>
              <small>{m.scenarioValues[index]}</small>
            </span>
          ))}
        </div>
      </div>

      <p className="mission-console__announcement" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}
