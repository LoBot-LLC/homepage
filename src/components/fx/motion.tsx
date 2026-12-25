"use client";

import {
  Fragment,
  useRef,
  type CSSProperties,
  type ElementType,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { world } from "@/lib/world";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

function recomputeChapters() {
  world.chapterSum = world.chapterProgress.reduce((sum, value) => sum + value, 0);
}

/* ------------------------------------------------------------------ *
 *  Reveal — the workhorse scroll-in. Initial state lives in JS only, so
 *  the page is fully readable with JS off or reduced motion on.
 * ------------------------------------------------------------------ */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  blur = false,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: boolean;
  as?: ElementType;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y, filter: blur ? "blur(10px)" : "blur(0px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.78,
            delay,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ *
 *  SplitText — masked word reveal for display headings.
 * ------------------------------------------------------------------ */
export function SplitText({
  text,
  className = "",
  as: Tag = "h2",
  delay = 0,
  stagger = 0.032,
  trigger = true,
  accentLast = false,
}: {
  text: string;
  className?: string;
  as?: ElementType;
  delay?: number;
  stagger?: number;
  trigger?: boolean;
  /** Set the final word in the italic display serif (`.serif-accent`). */
  accentLast?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const targets = el.querySelectorAll("[data-word]");
      if (!targets.length) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          targets,
          { yPercent: 118, rotate: 2.5 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.82,
            ease: "power4.out",
            stagger,
            delay,
            ...(trigger
              ? { scrollTrigger: { trigger: el, start: "top 88%", once: true } }
              : {}),
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {/* The word boxes are inline-blocks, so the space has to be a real text
          node between them — otherwise every heading reads as one long word. */}
      <span aria-hidden="true">
        {words.map((word, i) => {
          const accent = accentLast && i === words.length - 1;
          return (
            <Fragment key={`${word}-${i}`}>
              <span className={accent ? "mask-inline mask-inline--accent" : "mask-inline"}>
                <span data-word="true" className={accent ? "serif-accent" : undefined}>
                  {word}
                </span>
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}

/* ------------------------------------------------------------------ *
 *  MaskedLine — a single line that slides up out of a mask. Used for the
 *  hero headline so gradient text stays clip-safe (no nested boxes).
 * ------------------------------------------------------------------ */
export function MaskedLine({
  text,
  className = "",
  innerClassName = "",
  delay = 0,
  trigger = false,
  accentLast = false,
}: {
  text: string;
  className?: string;
  innerClassName?: string;
  delay?: number;
  trigger?: boolean;
  /** Set the final word in the italic display serif (`.serif-accent`). */
  accentLast?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const line = ref.current?.querySelector("[data-line]");
      if (!line) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          line,
          { yPercent: 115, rotate: 1.5 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.92,
            ease: "power4.out",
            delay,
            ...(trigger ? { scrollTrigger: { trigger: ref.current, start: "top 88%", once: true } } : {}),
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [delay, trigger] },
  );

  return (
    <span ref={ref} className={`mask ${className}`}>
      <span data-line className={innerClassName}>
        {accentLast ? <AccentLastWord text={text} /> : text}
      </span>
    </span>
  );
}

/** Renders `text` with its final word in the italic display serif. */
function AccentLastWord({ text }: { text: string }) {
  const cut = text.trimEnd();
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace === -1) return <span className="serif-accent">{cut}</span>;
  return (
    <>
      {cut.slice(0, lastSpace + 1)}
      <span className="serif-accent">{cut.slice(lastSpace + 1)}</span>
    </>
  );
}

/* ------------------------------------------------------------------ *
 *  Chapter — a page section that also advances the 3D journey.
 * ------------------------------------------------------------------ */
export function Chapter({
  index,
  id,
  className = "",
  children,
  label,
  start = "top bottom",
  end = "bottom top",
}: {
  index: number;
  id?: string;
  className?: string;
  children: ReactNode;
  label?: string;
  start?: string;
  end?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start,
        end,
        onUpdate: (self) => {
          world.chapterProgress[index] = self.progress;
          recomputeChapters();
        },
        onRefresh: (self) => {
          world.chapterProgress[index] = self.progress;
          recomputeChapters();
        },
      });
      return () => {
        st.kill();
        world.chapterProgress[index] = 0;
        recomputeChapters();
      };
    },
    { dependencies: [index, start, end] },
  );

  return (
    <section ref={ref} id={id} data-chapter={index} data-chapter-label={label} className={`relative scroll-mt-24 ${className}`}>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ *
 *  Parallax
 * ------------------------------------------------------------------ */
export function Parallax({
  children,
  distance = 90,
  className = "",
}: {
  children: ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el,
          { y: distance * 0.5 },
          {
            y: distance * -0.5,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Magnetic — the signature award-site micro-interaction.
 * ------------------------------------------------------------------ */
export function Magnetic({
  children,
  className = "",
  strength = 14,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || world.reduced) return;
    const rect = el.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.5, ease: "power3.out" });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
  };

  return (
    <span ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`inline-flex ${className}`}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 *  TiltCard — CSS-3D tilt with a light sheen that follows the cursor.
 * ------------------------------------------------------------------ */
export function TiltCard({
  children,
  className = "",
  max = 7,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || world.reduced) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`tilt group relative ${className}`}
      style={style}
    >
      <span className="sheen" aria-hidden="true" />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Counter — counts up when it first enters the viewport.
 * ------------------------------------------------------------------ */
export function Counter({
  value,
  suffix = "",
  prefix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const obj = { v: 0 };
        gsap.to(obj, {
          v: value,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(obj.v).toLocaleString()}${suffix}`;
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [value, prefix, suffix] },
  );

  return (
    <span ref={ref} className={className} data-counter={value}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 *  ScrubFade — fades hero copy out as the visitor dives into the world.
 * ------------------------------------------------------------------ */
export function ScrubFade({
  children,
  className = "",
  start = "top top",
  end = "+=65%",
  trigger,
}: {
  children: ReactNode;
  className?: string;
  start?: string;
  end?: string;
  trigger?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to(el, {
          autoAlpha: 0,
          y: -70,
          scale: 0.97,
          ease: "none",
          scrollTrigger: { trigger: trigger ?? el, start, end, scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [start, end, trigger] },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
