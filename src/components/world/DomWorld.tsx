"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { world } from "@/lib/world";
import { useReducedMotion } from "@/lib/use-reduced-motion";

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
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (!active || reduced || !root.current) return;
      const scope = root.current;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const far = scope.querySelector("[data-dom-layer='far']");
        const near = scope.querySelector("[data-dom-layer='near']");
        const travel = scope.querySelector("[data-dom-travel]");
        if (!far || !near || !travel) return;

        // Depth drift: the three layers move at different rates while scrolling.
        gsap.to(far, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.2 },
        });
        gsap.to(near, {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
        });
        gsap.to(travel, {
          rotateX: -8,
          rotateY: 14,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.5 },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [active, reduced] },
  );

  useEffect(() => {
    const element = rig.current;
    if (!element) return;
    const reset = () => {
      element.style.setProperty("--dom-px", "0px");
      element.style.setProperty("--dom-py", "0px");
    };
    if (!active || reduced || world.reduced) {
      reset();
      return;
    }

    const onMove = (event: PointerEvent) => {
      if (world.reduced) return;
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      element.style.setProperty("--dom-px", `${x * 12}px`);
      element.style.setProperty("--dom-py", `${y * 9}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      reset();
    };
  }, [active, reduced]);

  return (
    <div
      ref={root}
      className="dom-world"
      data-active={active ? "true" : "false"}
      data-reduced={reduced ? "true" : "false"}
      style={{ "--dom-zone": zone } as CSSProperties}
      aria-hidden="true"
    >
      <div className="dom-world__sky" />

      <div className="dom-world__layer" data-dom-layer="far">
        <div className="dom-world__orb dom-world__orb--a" />
        <div className="dom-world__orb dom-world__orb--b" />
        <div className="dom-world__beam" />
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
