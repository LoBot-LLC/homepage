"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { world } from "@/lib/world";

/**
 * The CSS-3D world: a server-rendered, GPU-cheap backdrop made of real 3D
 * transforms (perspective + preserve-3d, no WebGL).
 *
 * Two jobs:
 *  1. it is the first paint, so the page never looks empty while the WebGL
 *     scene compiles its shaders;
 *  2. it is the permanent fallback when WebGL cannot be created at all
 *     (hardware acceleration off, blocklisted driver, WebGL1-only browser).
 */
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
    const uiSelector = "a,button,input,select,textarea,[role='button']";
    const isUiTarget = (target: EventTarget | null) =>
      target instanceof Element && target.closest(uiSelector) !== null;

    let dragging = false;
    let activePointer = -1;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    let moved = 0;
    let rotX = 0;
    let rotY = 0;
    let hovered = false;
    // Release inertia: while dragging we track the smoothed angular velocity
    // (deg/s) and let a decaying ticker keep the rig spinning after the
    // pointer lifts — the same feel as the WebGL live object's `liveObject`
    // inertia (stepLiveObject), so both tiers read as the same world.
    let velX = 0;
    let velY = 0;
    let lastT = 0;
    let inertiaActive = false;

    const rotXTo = gsap.quickTo(dragEl, "rotationX", { duration: 0.55, ease: "power3.out" });
    const rotYTo = gsap.quickTo(dragEl, "rotationY", { duration: 0.55, ease: "power3.out" });
    const scaleTo = gsap.quickTo(dragEl, "scale", { duration: 0.6, ease: "power2.out" });

    const inertiaStep = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      rotY += velX * dt;
      rotX = Math.max(-40, Math.min(40, rotX + velY * dt));
      world.dragSpinX = rotY;
      world.dragSpinY = rotX;
      rotYTo(rotY);
      rotXTo(rotX);
      // Exponential decay matches stepLiveObject's post-release damping.
      const decay = Math.exp(-2.6 * dt);
      velX *= decay;
      velY *= decay;
      if (Math.abs(velX) < 4 && Math.abs(velY) < 4) stopInertia();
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
      velX = 0;
      velY = 0;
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
        lastX = event.clientX;
        lastY = event.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        rotY += dx * 0.35;
        rotX = Math.max(-40, Math.min(40, rotX - dy * 0.25));
        world.dragSpinX = rotY;
        world.dragSpinY = rotX;
        rotYTo(rotY);
        rotXTo(rotX);
        // Track angular velocity for release inertia (smoothed so a single
        // stuttering move event cannot throw the rig).
        const now = event.timeStamp;
        const dt = lastT > 0 ? Math.min(Math.max((now - lastT) / 1000, 0.008), 0.05) : 0.016;
        lastT = now;
        const instVx = Math.max(-260, Math.min(260, (dx * 0.35) / dt));
        const instVy = Math.max(-200, Math.min(200, (-dy * 0.25) / dt));
        velX += (instVx - velX) * 0.5;
        velY += (instVy - velY) * 0.5;
        return;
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
      activePointer = event.pointerId;
      lastX = downX = event.clientX;
      lastY = downY = event.clientY;
      moved = 0;
    };

    const endDrag = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      dragging = false;
      activePointer = -1;
      // Hand the last drag velocity to the decaying inertia ticker so the rig
      // coasts to a stop instead of freezing mid-rotation.
      if (Math.abs(velX) > 12 || Math.abs(velY) > 12) startInertia();
    };

    const onUp = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      endDrag(event);
      if (world.reduced || !motionQuery.matches) return;
      if (isUiTarget(event.target)) return;
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      // A drag rotates the rig; only a deliberate tap fires the pulse.
      if (moved > 8 || dx * dx + dy * dy > 64) return;
      firePulse();
    };

    const onCancel = (event: PointerEvent) => endDrag(event);

    const resetInteraction = () => {
      dragging = false;
      activePointer = -1;
      hovered = false;
      stopInertia();
      rotX = 0;
      rotY = 0;
      world.dragSpinX = 0;
      world.dragSpinY = 0;
      world.hover = 0;
      world.interactTarget = null;
      world.pulse = 0;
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

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      reducedQuery.removeEventListener("change", onReducedChange);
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
      world.hover = 0;
      world.pulse = 0;
      world.interactTarget = null;
      world.dragSpinX = 0;
      world.dragSpinY = 0;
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
