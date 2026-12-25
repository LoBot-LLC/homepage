"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { detectQuality, prefersReducedMotion, world } from "@/lib/world";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Fixed zone per route so sub-pages each get their own slice of the world. */
const ROUTE_ZONES: Record<string, number> = {
  "/": 0,
  "/about": 4,
  "/blog": 2,
  "/careers": 4.6,
  "/policy": 2.4,
  "/products/tecnoindicator": 3,
};

export function WorldCanvas() {
  const pathname = usePathname();

  useEffect(() => {
    world.quality = detectQuality();
    world.reduced = prefersReducedMotion();
    world.mounted = true;

    const onPointerMove = (event: PointerEvent) => {
      world.px = (event.clientX / window.innerWidth) * 2 - 1;
      world.py = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      world.scrollY = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      world.docProgress = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMedia = () => {
      world.reduced = media.matches;
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    media.addEventListener("change", onMedia);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      media.removeEventListener("change", onMedia);
    };
  }, []);

  useEffect(() => {
    world.route = pathname;
    world.routeZone = pathname.startsWith("/blog/") ? 2.2 : (ROUTE_ZONES[pathname] ?? 1.5);
    if (pathname === "/") world.routeZone = null;
  }, [pathname]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-90 dark:opacity-100">
      <Scene />
    </div>
  );
}
