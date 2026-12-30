"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** One orchestrated reveal per route; all animation is reverted on cleanup. */
export function SpaceMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const elements = gsap.utils.toArray<HTMLElement>("main [data-space-reveal]");
      const tweens = elements.map((element) =>
        gsap.fromTo(
          element,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            delay: Number(element.style.getPropertyValue("--reveal-delay")) || 0,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          },
        ),
      );
      return () => {
        tweens.forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
      };
    });
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const progressTween = progress
      ? gsap.to(progress, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.25 },
        })
      : null;
    ScrollTrigger.refresh();
    return () => {
      progressTween?.scrollTrigger?.kill();
      progressTween?.kill();
      media.revert();
    };
  }, [pathname]);

  return null;
}
