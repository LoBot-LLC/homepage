"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { world } from "@/lib/world";
import { useWorld } from "@/lib/use-world";
import { WIRES } from "@/lib/coremap";
import { Glyph } from "@/components/Glyphs";
import { Reveal } from "@/components/fx/motion";

const Scene = dynamic(() => import("./CoreProblemScene"), { ssr: false });

/** Depth of each card inside the CSS-3D stage, in px. */
const CARD_DEPTH = [34, 10, 10, 34] as const;

/**
 * The core problem, as a 3D mind map instead of a list.
 *
 * The centre is a hub node; the four faults are satellites tethered to it. Two
 * layers build the depth:
 *
 *  1. `CoreProblemScene` — real three.js: an icosahedral core, four orbiting
 *     nodes on a tilted ring, additive filaments and dust. Mounted only when the
 *     GPU probe allows WebGL, and only once the map approaches the viewport.
 *  2. the CSS-3D stage — `perspective` + `preserve-3d`, cards at different
 *     `translateZ` depths, an SVG tether layer and a pointer-driven tilt. This
 *     is also the whole component when WebGL is unavailable (hardware
 *     acceleration off), so the map never degrades into a plain list.
 *
 * The four statements stay real, selectable, translatable DOM text: a canvas
 * could not carry them without costing translation, search and screen readers.
 */
export function CoreProblemMap({
  items,
  tags,
  hubLabel,
  hint,
  label,
}: {
  items: readonly string[];
  tags: readonly string[];
  hubLabel: string;
  hint: string;
  label: string;
}) {
  const { mode } = useWorld();
  const root = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  const webgl = mode === "webgl" || mode === "lite";
  const lite = mode === "lite";

  // Only pay for the WebGL canvas when the section is about to be seen, and
  // stop its loop as soon as it leaves — one rAF per visible stage, never two.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
        setRunning(entry.isIntersecting);
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pointer tilt: the stage leans a few degrees, the cards keep their depth.
  useEffect(() => {
    const el = root.current;
    const stage = rig.current;
    if (!el || !stage) return;
    if (world.reduced || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const rotateX = gsap.quickTo(stage, "rotateX", { duration: 0.7, ease: "power2.out" });
    const rotateY = gsap.quickTo(stage, "rotateY", { duration: 0.7, ease: "power2.out" });

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rotateX(-ny * 7);
      rotateY(nx * 9);
    };
    const reset = () => {
      rotateX(0);
      rotateY(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <div ref={root} className="coremap" data-coremap role="group" aria-label={label}>
      <div ref={rig} className="coremap__rig">
        <svg className="coremap__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {WIRES.map((d, index) => (
            <path
              key={d}
              d={d}
              data-coremap-wire={index}
              className={`coremap__wire${active === index ? " is-active" : ""}`}
            />
          ))}
        </svg>

        {webgl && mounted ? <Scene active={active} lite={lite} running={running} /> : null}

        <div className="coremap__hub" data-coremap-hub>
          <span className="coremap__hub-glyph" aria-hidden="true">
            <Glyph name="volatility" className="h-4 w-4" />
          </span>
          <span className="coremap__hub-count">{String(items.length).padStart(2, "0")}</span>
          <span className="coremap__hub-label">{hubLabel}</span>
        </div>

        <ol className="coremap__cards">
          {items.map((item, index) => (
            <li
              key={index}
              data-coremap-card={index}
              className={`coremap__card coremap__card--${index}${active === index ? " is-active" : ""}`}
              style={{ ["--depth" as string]: `${CARD_DEPTH[index] ?? 0}px` }}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive((current) => (current === index ? null : current))}
            >
              <Reveal y={18} delay={index * 0.05} className="coremap__card-inner">
                <div className="coremap__card-head">
                  <span className="coremap__index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="coremap__tag">{tags[index]}</span>
                </div>
                <p className="coremap__text">{item}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <p className="coremap__hint">{hint}</p>
    </div>
  );
}
