"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { subscribeZonePairing } from "@/lib/zone-pairing";

type Item = { label: string; index: number; target: string };

/** Fixed chapter rail: a quiet index of the journey + page progress. */
export function ScrollRail() {
  const pathname = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(0);
  /** Zone whose paired section is current (chapter index == zone index). */
  const [paired, setPaired] = useState<number | null>(null);
  const line = useRef<HTMLDivElement>(null);

  // Zone↔section pairing: when the current chapter's zone is the one the
  // pairing engine highlights, the rail item carries a small tether dot.
  // Transition-only notifications, and subscribing keeps the engine's
  // section observation running even on pages without instruments.
  // Re-subscribing per route re-arms the observer after a page's unmount
  // teardown (`clearZonePairings`) dismantled it — the zero-registration
  // home fallback keeps working across navigations.
  useEffect(() => {
    const unsubscribe = subscribeZonePairing((snapshot) => {
      setPaired(snapshot.activeZone >= 0 ? snapshot.activeZone : null);
    });
    return unsubscribe;
  }, [pathname]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(
      sections.map((section, i) => ({
        index: Number(section.dataset.chapter ?? i),
        label: section.dataset.chapterLabel ?? String(i).padStart(2, "0"),
        target: section.id ? `#${section.id}` : "",
      })),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.chapter ?? 0));
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useGSAP(() => {
    if (!line.current) return;
    gsap.fromTo(
      line.current,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.4 },
      },
    );
  }, [pathname]);

  if (items.length < 2) return null;

  return (
    <div className="pointer-events-none fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex">
      <div className="relative mb-1 h-24 w-px bg-[var(--edge)]">
        <div ref={line} className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-teal-300 to-emerald-400" />
      </div>
      {items.map((item) => (
        <button
          key={item.index}
          type="button"
          onClick={() => item.target && scrollToTarget(item.target, -80)}
          className="pointer-events-auto group flex items-center gap-2.5 py-0.5"
          aria-label={`Go to chapter ${item.index + 1}: ${item.label}`}
          aria-current={active === item.index ? "true" : undefined}
        >
          <span
            className={`reading-text font-mono text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${
              active === item.index
                ? "text-teal-300 opacity-100"
                : "translate-x-1 text-[var(--ink-mute)] opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
            }`}
          >
            {item.label}
          </span>
          <span
            className={`block h-px transition-all duration-500 ${
              active === item.index ? "w-8 bg-teal-300" : "w-4 bg-[var(--edge-strong)] group-hover:w-6"
            }`}
          />
          {paired === item.index && active === item.index ? (
            <span
              aria-hidden="true"
              className="ml-1.5 h-1 w-1 rounded-full bg-teal-300 shadow-[0_0_8px_rgba(45,212,191,0.9)]"
            />
          ) : null}
        </button>
      ))}
    </div>
  );
}
