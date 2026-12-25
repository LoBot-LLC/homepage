"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function GsapScrollEffects() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Kill stale ScrollTriggers on every App Router transition to prevent leaks.
    ScrollTrigger.getAll().forEach((st) => st.kill());

    const ctx = gsap.context(() => {
      // Smooth top scroll progress bar
      if (progressRef.current) {
        gsap.set(progressRef.current, { scaleX: 0, transformOrigin: "left center" });
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: 0.25,
          },
        });
      }

      if (prefersReduced) return;

      // Single element reveals
      gsap.utils.toArray<HTMLElement>("[data-gsap='fade-up']").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28, rotateX: 4 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.78,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );
      });

      // Staggered card grids / lists
      gsap.utils.toArray<HTMLElement>("[data-gsap='stagger']").forEach((container) => {
        const children = Array.from(container.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement
        );
        if (children.length === 0) return;

        gsap.fromTo(
          children,
          { opacity: 0, y: 26, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.075,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: container,
              start: "top 90%",
              once: true,
            },
          }
        );
      });

      // Scale-in emphasis blocks (CTAs, visual showcases)
      gsap.utils.toArray<HTMLElement>("[data-gsap='scale-in']").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.94, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );
      });
    });

    // Refresh after layout paints so ScrollTrigger positions stay exact.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] bg-transparent"
    >
      <div
        ref={progressRef}
        className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-brand-500 via-teal-400 to-sky-400 shadow-[0_0_10px_rgba(45,212,191,0.7)]"
      />
    </div>
  );
}
