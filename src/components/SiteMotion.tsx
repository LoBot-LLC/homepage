"use client";

import { useGSAP } from "@gsap/react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Site-wide GSAP motion layer.
 *
 * Every element marked with `data-reveal` fades and rises into place the first
 * time it is seen, and every `data-reveal-group` container staggers its direct
 * children.
 *
 * Elements that are already on screen when the page loads animate straight away
 * (no scroll trigger needed), so nothing can ever be left hidden – even when
 * the visitor reloads the page half-way down or jumps with an anchor.
 */
export function SiteMotion() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const isOnScreen = (element: HTMLElement) => {
          const rect = element.getBoundingClientRect();
          return rect.top < window.innerHeight * 0.98 && rect.bottom > 0;
        };

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          const from = { autoAlpha: 0, y: 34 };
          const to = { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" as const };

          if (isOnScreen(element)) {
            gsap.fromTo(element, from, { ...to, delay: 0.05 });
            return;
          }

          gsap.fromTo(element, from, {
            ...to,
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
          const children = Array.from(group.children).filter(
            (child): child is HTMLElement => child instanceof HTMLElement,
          );
          if (!children.length) return;

          const from = { autoAlpha: 0, y: 26 };
          const to = { autoAlpha: 1, y: 0, duration: 0.62, ease: "power2.out" as const, stagger: 0.08 };

          if (isOnScreen(group)) {
            gsap.fromTo(children, from, { ...to, delay: 0.12 });
            return;
          }

          gsap.fromTo(children, from, {
            ...to,
            scrollTrigger: { trigger: group, start: "top 92%", once: true },
          });
        });
      });

      // Layout can still settle after fonts / images load: re-measure the triggers.
      const refresh = () => ScrollTrigger.refresh();
      const timer = window.setTimeout(refresh, 400);
      window.addEventListener("load", refresh);

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("load", refresh);
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
