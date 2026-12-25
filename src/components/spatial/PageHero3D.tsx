/**
 * `<PageHero3D>` — full-bleed asymmetric 3D page opener (replaces the old centered PageHero).
 *
 * Import: `import { PageHero3D } from "@/components/spatial/PageHero3D";`
 *
 * Props:
 *  - `eyebrow`     Small plain uppercase kicker.
 *  - `title`       Page heading, rendered as the semantic `<h1>` with display type.
 *  - `subtitle?`   Lead paragraph.
 *  - `scene?`      ThreeStage scene or CSS-3D objects rendered behind the type
 *                  (placed in a `pointer-events-none` absolutely positioned slot).
 *  - `children?`   Extra content (CTAs, badges, stats) under the subtitle.
 *  - `align?`      `"left"` (default, asymmetric editorial) or `"center"`.
 *  - `tone?`       `"auto"` (theme-aware, default) or `"dark"` (always-dark full-bleed stage).
 *  - `index?`      Chapter numeral shown as oversized outline watermark (e.g. `"02"`).
 *  - `meta?`       Short side labels rendered vertically on the right edge (desktop).
 *  - `className?`  Extra classes on the section.
 *  - `id?`         Optional section id.
 *
 * Readable without WebGL (the scene slot is purely decorative). Content is never CSS-hidden;
 * the entrance uses GSAP `from()` at runtime.
 */
import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "../motion/Reveal";

export type PageHero3DProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  scene?: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
  tone?: "dark" | "auto";
  index?: string;
  meta?: string[];
  id?: string;
};

function ringStyle(size: string, left = "50%", top = "50%"): CSSProperties {
  return { "--ring-size": size, left, top } as CSSProperties;
}

export function PageHero3D({
  eyebrow,
  title,
  subtitle,
  scene,
  children,
  align = "left",
  className = "",
  tone = "auto",
  index,
  meta,
  id,
}: PageHero3DProps) {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <section
      id={id}
      className={`relative isolate overflow-hidden ${
        dark ? "stage-fullbleed" : "border-b border-slate-200/70 dark:border-white/10"
      } ${className}`}
    >
      {scene && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {scene}
        </div>
      )}

      {/* Readability veil: kept directional so the 3D scene stays visible on the open side */}
      {!dark ? (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/88 via-white/50 to-transparent dark:from-[#05070d]/85 dark:via-[#05070d]/45 dark:to-transparent"
          aria-hidden="true"
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05070d]/75 via-[#05070d]/30 to-transparent"
          aria-hidden="true"
        />
      )}

      {/* CSS-3D orbital rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0" style={{ perspective: "1000px" }}>
          <span className="orbital-ring" style={ringStyle("34rem", "78%", "52%")} />
          <span className="orbital-ring orbital-ring--sky" style={ringStyle("23rem", "78%", "52%")} />
          <span className="orbital-ring orbital-ring--soft" style={ringStyle("44rem", "78%", "52%")} />
        </div>
        <div className="grid-floor absolute inset-x-0 bottom-0 h-56 opacity-50" />
      </div>

      {index && (
        <div
          className="pointer-events-none absolute -top-6 right-2 hidden select-none opacity-60 lg:block"
          aria-hidden="true"
        >
          <span className="chapter-num text-[10rem] xl:text-[14rem]">{index}</span>
        </div>
      )}

      <div className="spatial-container relative flex min-h-[68svh] items-center py-16 sm:py-20 lg:py-28">
        <div
          className={`grid w-full gap-10 lg:grid-cols-12 lg:items-end ${
            centered ? "justify-items-center text-center" : ""
          }`}
        >
          <Reveal
            y={30}
            rotateX={8}
            duration={0.85}
            className={`relative z-10 lg:col-span-8 ${centered ? "mx-auto max-w-4xl" : "max-w-4xl"}`}
          >
            <span className={`kicker ${dark ? "kicker--light" : ""} ${centered ? "justify-center" : ""}`}>
              {eyebrow}
            </span>
            <h1
              className={`display-xl mt-6 ${
                dark ? "text-brand-50" : "text-slate-900 dark:text-white"
              }`}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className={`mt-6 max-w-2xl text-base leading-relaxed sm:text-lg ${
                  centered ? "mx-auto" : ""
                } ${dark ? "text-brand-100/85" : "text-slate-600 dark:text-slate-300/85"}`}
              >
                {subtitle}
              </p>
            )}
            {children && <div className={`mt-8 flex flex-wrap items-center gap-3.5 ${centered ? "justify-center" : ""}`}>{children}</div>}
          </Reveal>

          <div
            className={`relative z-10 hidden lg:col-span-4 lg:flex lg:flex-col lg:items-end lg:justify-end lg:gap-4 ${
              centered ? "items-center" : ""
            }`}
          >
            {(meta ?? ["LoBot LLC"]).map((item, i) => (
              <span
                key={`${item}-${i}`}
                className={`text-[0.65rem] font-bold tracking-[0.3em] uppercase ${
                  dark ? "text-brand-200/70" : "text-slate-500/80 dark:text-slate-400/70"
                }`}
                style={{ writingMode: "vertical-rl" }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Decorative scroll cue */}
      <div
        className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
        aria-hidden="true"
      >
        <span className={`h-10 w-px ${dark ? "bg-gradient-to-b from-brand-300/80 to-transparent" : "bg-gradient-to-b from-brand-500/70 to-transparent"}`} />
        <span
          className={`block h-2 w-2 rotate-45 border-r border-b ${
            dark ? "border-brand-300/80" : "border-brand-500/70"
          }`}
        />
      </div>
    </section>
  );
}

export default PageHero3D;
