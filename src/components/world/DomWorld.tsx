"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MAX_ORBIT_PITCH, resetOrbit, world } from "@/lib/world";
import {
  WORLD_ZONE_COUNT,
  clearWorldZoneFocus,
  focusWorldZone,
  resetWorldZoneAnchors,
  worldZoneFocus,
  writeWorldZoneAnchor,
} from "@/lib/world-anchors";
import { navigateToZoneSection } from "@/lib/zone-pairing";

/**
 * The CSS-3D world: a server-rendered, GPU-cheap backdrop made of real 3D
 * transforms (perspective + preserve-3d, no WebGL).
 *
 * Two jobs:
 *  1. it is the first paint, so the page never looks empty while the WebGL
 *     scene compiles its shaders;
 *  2. it is the permanent fallback when WebGL cannot be created at all
 *     (hardware acceleration off, blocklisted driver, WebGL1-only browser).
 *
 * When it is the *active* tier it is not a mural: the drag-orbit is routed
 * through the same `world.orbitX/orbitY` store the WebGL InteractionRig uses
 * (same clamps, same inertia decay, same `html.world-dragging` selection
 * lockout), the six `.dom-node` markers publish viewport anchors into the
 * shared `world-anchors` store every frame, and a tap focuses/pulses zones
 * exactly like a click on a WebGL zone mesh — so the no-GPU experience is
 * the same universe, not a poster of it.
 */

const DEG = 180 / Math.PI;
/** Radians of orbit per dragged pixel — the WebGL InteractionRig constant. */
const ORBIT_SENS = 0.0032;
/** Release-velocity cap in rad/s — the WebGL InteractionRig constant. */
const VEL_CAP = 3;
/** Drag distance (px²) below which a pointer sequence is a tap, not a drag. */
const CLICK_SLOP_SQ = 36;
/** A tap within this radius of a zone node focuses that zone. */
const ZONE_HIT_RADIUS_SQ = 26 * 26;

const clampOrbitX = (value: number) => Math.max(-Math.PI, Math.min(Math.PI, value));
const clampOrbitY = (value: number) =>
  Math.max(-MAX_ORBIT_PITCH, Math.min(MAX_ORBIT_PITCH, value));

export function DomWorld({ active, zone = 1.5 }: { active: boolean; zone?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!active || world.reduced) return;
      // ScrollTrigger already guards reduced motion; this keeps the tweens out
      // of the timeline for visitors who asked for less movement.
      if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

      // Depth drift: the three layers move at different rates while scrolling.
      gsap.to("[data-dom-layer='far']", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.2 },
      });
      gsap.to("[data-dom-layer='near']", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      gsap.to("[data-dom-travel]", {
        rotateX: -8,
        rotateY: 14,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.5 },
      });
      // Starfields sit at their own depths so the sky parallaxes with the rig.
      gsap.to("[data-dom-layer='stars-far']", {
        yPercent: -5,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.6 },
      });
      gsap.to("[data-dom-layer='stars-mid']", {
        yPercent: -11,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.3 },
      });
      gsap.to("[data-dom-layer='stars-near']", {
        yPercent: -19,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 },
      });
    },
    { scope: root, dependencies: [active] },
  );

  /* ------------------------------------------------------------------ *
   *  Zone anchors + focus spotlight (runs on the DOM tier only)
   *
   *  The WebGL ZoneAnchorRig projects ZONE_POSITIONS through the camera;
   *  there is no 3D camera here, so the anchors are read straight off the
   *  real `.dom-node--0..5` elements via getBoundingClientRect() normalized
   *  to the viewport (the DOM-synced surface law: the fallback tracks real
   *  DOM, so it stays live while the ScrollTrigger scrub and the CSS spin
   *  move the rig). The same loop watches `world.zoneFocus` and spotlights
   *  the focused node — eased via GSAP, an instant snap under reduced
   *  motion. Reduced motion skips the per-frame loop: the rig is fully
   *  static there, so a slow interval keeps anchors/focus fresh instead.
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!active) return;
    const nodes = root.current
      ? Array.from(root.current.querySelectorAll<HTMLElement>(".dom-node"))
      : [];
    if (nodes.length < WORLD_ZONE_COUNT) return;

    const dimState = nodes.map(() => ({ value: 1 }));
    let seenFocus = -2;

    const applyDim = (index: number, value: number) => {
      dimState[index].value = value;
      nodes[index].style.filter = value >= 0.99 ? "" : `brightness(${value.toFixed(3)})`;
    };
    const applyScale = (index: number, value: number) => {
      // gsap decomposes the class translate3d and re-writes it, so the node
      // stays parked while it grows — the CSS `scale` property would scale
      // the translation too and fling the node outward.
      gsap.set(nodes[index], { scale: value });
    };

    const applySpotlight = (instant: boolean) => {
      const zf = worldZoneFocus();
      if (zf === seenFocus) return;
      seenFocus = zf;
      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        const focused = i === zf;
        const scale = focused ? 2.3 : 1;
        const dim = zf >= 0 && !focused ? 0.45 : 1;
        // The pulse keyframes own the node's opacity; suspend them only on
        // the focused node so it reads at full strength while spotlighted.
        el.style.animation = focused ? "none" : "";
        el.style.opacity = focused ? "1" : "";
        if (instant) {
          gsap.killTweensOf(el);
          gsap.killTweensOf(dimState[i]);
          applyScale(i, scale);
          applyDim(i, dim);
          continue;
        }
        gsap.to(el, { scale, duration: 0.5, ease: "power2.out", overwrite: true });
        gsap.to(dimState[i], {
          value: dim,
          duration: 0.5,
          ease: "power2.out",
          overwrite: true,
          onUpdate: () => applyDim(i, dimState[i].value),
        });
      }
    };

    const writeAnchors = () => {
      if (document.hidden) return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      for (let i = 0; i < WORLD_ZONE_COUNT; i += 1) {
        const rect = nodes[i].getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          writeWorldZoneAnchor(i, 0.5, 0.5, 1, 0, false);
          continue;
        }
        const nx = Math.min(0.96, Math.max(0.04, (rect.left + rect.right) / 2 / vw));
        const ny = Math.min(0.94, Math.max(0.06, (rect.top + rect.bottom) / 2 / vh));
        const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
        const scale = Math.min(1.2, Math.max(0.75, rect.width / 7));
        writeWorldZoneAnchor(i, nx, ny, scale, Math.min(1, Math.max(0, edge / 0.14)), edge > -0.12);
      }
    };

    if (world.reduced) {
      // Static rig: no rAF loop, just keep the snapshot and the focus snap
      // fresh at a stroll (focus changes arrive from the zone instruments).
      const refresh = () => {
        writeAnchors();
        applySpotlight(true);
      };
      refresh();
      const interval = window.setInterval(refresh, 300);
      return () => {
        window.clearInterval(interval);
        gsap.killTweensOf(nodes);
        gsap.killTweensOf(dimState);
        gsap.set(nodes, { clearProps: "transform,filter,opacity,animation" });
        resetWorldZoneAnchors();
      };
    }

    let raf = 0;
    const tick = () => {
      writeAnchors();
      applySpotlight(false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      gsap.killTweensOf(nodes);
      gsap.killTweensOf(dimState);
      gsap.set(nodes, { clearProps: "transform,filter,opacity,animation" });
      resetWorldZoneAnchors();
    };
  }, [active]);

  /* ------------------------------------------------------------------ *
   *  Interactive foreground: drag-orbit, hover charge, tap pulse/focus
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!active || world.reduced) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const rigEl = rig.current;
    const dragEl = dragRef.current;
    const pulseEl = pulseRef.current;
    if (!rigEl || !dragEl || !pulseEl) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cages = Array.from(dragEl.querySelectorAll(".dom-cage"));
    const beams = Array.from(root.current?.querySelectorAll(".dom-world__beam") ?? []);
    const zoneNodes = Array.from(dragEl.querySelectorAll<HTMLElement>(".dom-node"));
    const uiSelector = "a,button,input,select,textarea,[role='button'],[data-no-world-drag]";
    const isUiTarget = (target: EventTarget | null) =>
      target instanceof Element && target.closest(uiSelector) !== null;

    let dragging = false; // a pointer is held down on the world
    let steering = false; // past the click slop — the orbit is actually moving
    let activePointer = -1;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    let hovered = false;
    let inertiaActive = false;
    let lastT = 0;
    // Orbit values already mirrored onto the rig by `orbitSync`, so external
    // store writes (the reset chip's `resetOrbit()`, a chapter ease-back)
    // reach the CSS-3D rig through the same path as a drag.
    const applied = { x: 0, y: 0 };

    const rotXTo = gsap.quickTo(dragEl, "rotationX", { duration: 0.55, ease: "power3.out" });
    const rotYTo = gsap.quickTo(dragEl, "rotationY", { duration: 0.55, ease: "power3.out" });
    const scaleTo = gsap.quickTo(dragEl, "scale", { duration: 0.6, ease: "power2.out" });

    // Single applier: whatever writes `world.orbitX/orbitY` (drag handler,
    // inertia integrator, resetOrbit) is mirrored onto the rig and the
    // legacy dragSpin signals on the next tick.
    const orbitSync = () => {
      if (Math.abs(world.orbitX - applied.x) < 0.0008 && Math.abs(world.orbitY - applied.y) < 0.0008) {
        return;
      }
      applied.x = world.orbitX;
      applied.y = world.orbitY;
      world.dragSpinX = world.orbitX * DEG;
      world.dragSpinY = world.orbitY * DEG;
      rotYTo(world.orbitX * DEG);
      rotXTo(-world.orbitY * DEG);
    };
    gsap.ticker.add(orbitSync);

    const inertiaStep = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      // Exponential decay matches the WebGL CameraRig's post-release damping
      // exactly, so both tiers coast to a stop with the same feel.
      const decay = Math.exp(-2.6 * dt);
      world.orbitVX *= decay;
      world.orbitVY *= decay;
      if (Math.abs(world.orbitVX) > 0.002) {
        world.orbitX = clampOrbitX(world.orbitX + world.orbitVX * dt);
      }
      if (Math.abs(world.orbitVY) > 0.002) {
        world.orbitY = clampOrbitY(world.orbitY + world.orbitVY * dt);
      }
      if (Math.abs(world.orbitVX) < 0.01 && Math.abs(world.orbitVY) < 0.01) stopInertia();
    };
    const startInertia = () => {
      if (inertiaActive) return;
      inertiaActive = true;
      gsap.ticker.add(inertiaStep);
    };
    const stopInertia = () => {
      if (!inertiaActive) return;
      inertiaActive = false;
      gsap.ticker.remove(inertiaStep);
      world.orbitVX = 0;
      world.orbitVY = 0;
    };

    const chargeState = { value: 0 };
    let chargeTween: gsap.core.Tween | null = null;
    let pulseTween: gsap.core.Tween | null = null;
    let pulseTimeline: gsap.core.Timeline | null = null;

    const applyCharge = (value: number) => {
      dragEl.style.filter = `drop-shadow(0 0 ${(10 + value * 26).toFixed(1)}px rgba(45, 212, 191, ${(
        0.12 +
        value * 0.34
      ).toFixed(3)}))`;
    };
    applyCharge(0);

    // Mirror the WebGL InteractionRig's `html[data-world-hover="1"]` signal so
    // the CSS world (hardware acceleration off) advertises the same live,
    // interactive affordance as the raycast tier.
    const setHoverFlag = (active: boolean) => {
      const rootEl = document.documentElement;
      if (active) rootEl.dataset.worldHover = "1";
      else delete rootEl.dataset.worldHover;
    };

    const setCharge = (target: number) => {
      chargeTween?.kill();
      chargeTween = gsap.to(chargeState, {
        value: target,
        duration: 0.5,
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          applyCharge(chargeState.value);
          world.hover = chargeState.value;
        },
      });
    };

    const firePulse = () => {
      if (world.reduced) return;
      world.pulse = 1;
      pulseTween?.kill();
      pulseTween = gsap.to(world, {
        pulse: 0,
        duration: 1.2,
        ease: "power2.out",
        overwrite: true,
      });
      pulseTimeline?.kill();
      const tl = gsap.timeline();
      tl.fromTo(
        pulseEl,
        { scale: 1 },
        { scale: 1.09, duration: 0.22, ease: "power2.out" },
      ).to(pulseEl, { scale: 1, duration: 0.85, ease: "elastic.out(1, 0.45)" });
      if (cages.length > 0) {
        tl.fromTo(
          cages,
          { scale: 1 },
          { scale: 1.2, duration: 0.24, ease: "power2.out", yoyo: true, repeat: 1 },
          0,
        );
      }
      if (beams.length > 0) {
        tl.fromTo(
          beams,
          { opacity: 0.55 },
          { opacity: 1, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 },
          0,
        );
      }
      pulseTimeline = tl;
    };

    // Which zone node (if any) sits under a tap — the DOM twin of the WebGL
    // zone-mesh raycast. The nodes are 7px dots on a spinning rig, so the
    // slop radius is generous; a miss means "empty world" (release focus).
    const hitZone = (x: number, y: number) => {
      for (let i = 0; i < zoneNodes.length; i += 1) {
        const rect = zoneNodes[i].getBoundingClientRect();
        const dx = x - (rect.left + rect.right) / 2;
        const dy = y - (rect.top + rect.bottom) / 2;
        if (dx * dx + dy * dy <= ZONE_HIT_RADIUS_SQ) return i;
      }
      return -1;
    };

    const onMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      rigEl.style.setProperty("--dom-px", `${x * 12}px`);
      rigEl.style.setProperty("--dom-py", `${y * 9}px`);

      if (world.reduced || !motionQuery.matches) return;

      if (dragging) {
        if (event.pointerId !== activePointer) return;
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (!steering) {
          const totalX = event.clientX - downX;
          const totalY = event.clientY - downY;
          // Same 6px slop as the WebGL rig: below it the press is still a
          // tap, and on touch the vertical scroll gesture wins untouched
          // (listeners never preventDefault a touch — pointercancel ends
          // the candidate drag when the page takes over the gesture).
          if (totalX * totalX + totalY * totalY <= CLICK_SLOP_SQ) return;
          steering = true;
          world.orbitHold = true;
          // Take the drag away from text selection while the world steers.
          document.documentElement.classList.add("world-dragging");
        }
        // Mouse only: touch scrolling is governed by touch-action, and
        // preventDefault there would fight the scroll gesture.
        if (event.pointerType === "mouse" && event.cancelable) event.preventDefault();
        lastX = event.clientX;
        lastY = event.clientY;
        const dt = lastT > 0 ? Math.min(Math.max((event.timeStamp - lastT) / 1000, 0.008), 0.05) : 0.016;
        lastT = event.timeStamp;
        // The store owns the rotation: same clamps (yaw ±π, pitch ±MAX_ORBIT_
        // PITCH rad) and the same smoothed release velocity as WebGL.
        const dyaw = dx * ORBIT_SENS;
        const dpitch = dy * ORBIT_SENS;
        world.orbitX = clampOrbitX(world.orbitX + dyaw);
        world.orbitY = clampOrbitY(world.orbitY + dpitch);
        const vx = Math.max(-VEL_CAP, Math.min(VEL_CAP, dyaw / dt));
        const vy = Math.max(-VEL_CAP, Math.min(VEL_CAP, dpitch / dt));
        world.orbitVX = world.orbitVX * 0.6 + vx * 0.4;
        world.orbitVY = world.orbitVY * 0.6 + vy * 0.4;
        return; // orbitSync mirrors the store onto the rig each tick
      }

      // Hover charge when the pointer rests over the rig (not over page UI).
      const rect = rigEl.getBoundingClientRect();
      const pad = 60;
      const overRig =
        !isUiTarget(event.target) &&
        event.clientX >= rect.left - pad &&
        event.clientX <= rect.right + pad &&
        event.clientY >= rect.top - pad &&
        event.clientY <= rect.bottom + pad;
      if (overRig !== hovered) {
        hovered = overRig;
        // Mirror the WebGL interaction rig: the store records which object is
        // under the pointer so HUD/teal consumers see the same signal.
        world.interactTarget = overRig ? "dom-rig" : null;
        setHoverFlag(overRig);
        setCharge(overRig ? 1 : 0);
        scaleTo(overRig ? 1.045 : 1);
      }
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || world.reduced || !motionQuery.matches) return;
      if (isUiTarget(event.target)) return;
      stopInertia();
      lastT = 0;
      dragging = true;
      steering = false;
      activePointer = event.pointerId;
      lastX = downX = event.clientX;
      lastY = downY = event.clientY;
    };

    const release = (startCoast: boolean) => {
      dragging = false;
      steering = false;
      activePointer = -1;
      world.orbitHold = false;
      document.documentElement.classList.remove("world-dragging");
      if (startCoast && (Math.abs(world.orbitVX) > 0.02 || Math.abs(world.orbitVY) > 0.02)) {
        startInertia();
      }
    };

    const onUp = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      const wasSteering = steering;
      release(true);
      if (world.reduced || !motionQuery.matches) return;
      if (wasSteering) return; // a drag steers the orbit; it never taps
      if (isUiTarget(event.target)) return;
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      // A drag rotates the world; only a deliberate tap focuses/pulses.
      if (dx * dx + dy * dy > CLICK_SLOP_SQ) return;
      // Tap on a zone node focuses it (the anchor loop spotlights the node)
      // and travels the page to the paired section — the same zone↔chapter
      // pairing contract as the WebGL mesh click and the instrument markers.
      // A tap on empty world releases the focus — the WebGL click contract.
      const zone = hitZone(event.clientX, event.clientY);
      if (zone >= 0) {
        focusWorldZone(zone);
        navigateToZoneSection(zone, { focus: false });
      } else clearWorldZoneFocus();
      firePulse();
    };

    const onCancel = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      release(true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") clearWorldZoneFocus();
    };

    const resetInteraction = () => {
      dragging = false;
      steering = false;
      activePointer = -1;
      hovered = false;
      setHoverFlag(false);
      stopInertia();
      resetOrbit();
      world.orbitHold = false;
      world.dragSpinX = 0;
      world.dragSpinY = 0;
      applied.x = 0;
      applied.y = 0;
      world.hover = 0;
      world.interactTarget = null;
      world.pulse = 0;
      clearWorldZoneFocus();
      chargeTween?.kill();
      pulseTween?.kill();
      pulseTimeline?.kill();
      gsap.killTweensOf(dragEl);
      gsap.killTweensOf(pulseEl);
      gsap.killTweensOf(cages);
      gsap.killTweensOf(beams);
      gsap.set(dragEl, { rotationX: 0, rotationY: 0, scale: 1, clearProps: "filter" });
      gsap.set(pulseEl, { scale: 1, clearProps: "transform" });
    };

    const onReducedChange = () => {
      if (reducedQuery.matches) resetInteraction();
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKeyDown);
      reducedQuery.removeEventListener("change", onReducedChange);
      gsap.ticker.remove(orbitSync);
      stopInertia();
      chargeTween?.kill();
      pulseTween?.kill();
      pulseTimeline?.kill();
      gsap.killTweensOf(dragEl);
      gsap.killTweensOf(pulseEl);
      gsap.killTweensOf(cages);
      gsap.killTweensOf(beams);
      gsap.set(dragEl, { clearProps: "transform,filter" });
      gsap.set(pulseEl, { clearProps: "transform" });
      document.documentElement.classList.remove("world-dragging");
      setHoverFlag(false);
      resetOrbit();
      world.orbitHold = false;
      world.dragSpinX = 0;
      world.dragSpinY = 0;
      world.hover = 0;
      world.pulse = 0;
      world.interactTarget = null;
    };
  }, [active]);

  return (
    <div
      ref={root}
      className="dom-world"
      data-active={active ? "true" : "false"}
      style={{ "--dom-zone": zone } as CSSProperties}
      aria-hidden="true"
    >
      <div className="dom-world__sky" />

      <div className="dom-world__stars dom-world__stars--far" data-dom-layer="stars-far" />
      <div className="dom-world__stars dom-world__stars--mid" data-dom-layer="stars-mid" />
      <div className="dom-world__stars dom-world__stars--near" data-dom-layer="stars-near" />

      <div className="dom-world__layer" data-dom-layer="far">
        <div className="dom-world__orb dom-world__orb--a" />
        <div className="dom-world__orb dom-world__orb--b" />
        <div className="dom-world__beam" />
        <div className="dom-world__planet">
          <div className="dom-world__planet-glow" />
          <div className="dom-world__planet-body" />
          <div className="dom-world__planet-ring dom-world__planet-ring--back" />
          <div className="dom-world__planet-ring dom-world__planet-ring--front" />
          <div className="dom-world__planet-moon" />
        </div>
      </div>

      <div className="dom-world__meteors">
        <span className="dom-world__meteor dom-world__meteor--a" />
        <span className="dom-world__meteor dom-world__meteor--b" />
        <span className="dom-world__meteor dom-world__meteor--c" />
      </div>

      <div className="dom-world__scene">
        <div ref={rig} className="dom-rig">
          <div
            ref={pulseRef}
            style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}
          >
            <div
              ref={dragRef}
              style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}
            >
              {/* Drag rotation lives on this wrapper; the ScrollTrigger travel
                  tween keeps its own element below, so the two transforms
                  compose instead of fighting. */}
              <div className="dom-rig__travel" data-dom-travel>
                <div className="dom-rig__spin">
                  <div className="dom-rig__core" />

                  <div className="dom-ring dom-ring--a" />
                  <div className="dom-ring dom-ring--b" />

                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <span key={index} className={`dom-node dom-node--${index}`} />
                  ))}

                  <div className="dom-cage">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <span key={index} className={`dom-cage__face dom-cage__face--${index}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dom-world__layer" data-dom-layer="near">
        <div className="dom-world__grid" />
      </div>

      <div className="dom-world__scan" />
    </div>
  );
}
