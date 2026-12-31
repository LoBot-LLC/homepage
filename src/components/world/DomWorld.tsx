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
    const onMove = (event: PointerEvent) => {
      if (!rig.current) return;
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      rig.current.style.setProperty("--dom-px", `${x * 12}px`);
      rig.current.style.setProperty("--dom-py", `${y * 9}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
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

      <div className="dom-world__layer" data-dom-layer="near">
        <div className="dom-world__grid" />
      </div>

      <div className="dom-world__scan" />
    </div>
  );
}
