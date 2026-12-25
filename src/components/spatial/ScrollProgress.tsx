/**
 * `<ScrollProgress>` — scroll progress rail driven by GSAP ScrollTrigger + quickSetter.
 *
 * Import: `import { ScrollProgress } from "@/components/spatial/ScrollProgress";`
 *
 * Props:
 *  - `orientation?` `"horizontal"` (default) scales on X; `"vertical"` scales on Y.
 *  - `className?`   Sizing classes (e.g. `"h-[2px] w-full"` or `"h-full w-1.5"`).
 *  - `label?`       Optional accessible label; omitted → decorative (`aria-hidden`).
 *
 * Reduced motion: renders a static rail without scroll-linked transforms.
 */
"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger, gsap, prefersReducedMotion, registerGsap } from "@/lib/motion";

export type ScrollProgressProps = {
  orientation?: "horizontal" | "vertical";
  className?: string;
  label?: string;
};

export function ScrollProgress({ orientation = "horizontal", className = "", label }: ScrollProgressProps) {
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fill = fillRef.current;
    if (!fill) return;
    registerGsap();
    const setter =
      orientation === "vertical" ? gsap.quickSetter(fill, "scaleY") : gsap.quickSetter(fill, "scaleX");

    const update = (progress: number) => setter(Math.min(1, Math.max(0, progress)));

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    update(st.progress);

    return () => {
      st.kill();
    };
  }, [orientation]);

  return (
    <div
      className={`scroll-progress scroll-progress--${orientation} ${className}`}
      role={label ? "progressbar" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span className="progress-rail block h-full w-full">
        <span ref={fillRef} className="progress-rail-fill" />
      </span>
    </div>
  );
}

export default ScrollProgress;
