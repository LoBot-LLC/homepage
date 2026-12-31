import Link from "next/link";
import { MagneticButton } from "@/components/ui";
import { Glyph } from "@/components/Glyphs";
import { Parallax } from "@/components/fx/motion";
import { FloatPanel } from "@/components/fx/FloatPanel";

/**
 * 404 — "off the flight path". The world keeps running behind it, so the
 * page gets a floating lost-signal composition (aria-hidden) and lets the
 * 404 be the one big display moment. Links and behaviour unchanged.
 */
export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center px-5 py-24 text-center">
      <span
        className="pointer-events-none absolute inset-x-10 top-8 hidden h-px bg-gradient-to-r from-transparent via-teal-400/30 to-transparent md:block"
        aria-hidden="true"
      />

      {/* floating lost-signal instruments drifting around the beacon */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        <span className="absolute top-[22%] left-[12%] -rotate-3 rounded-full border border-teal-300/25 bg-teal-400/[0.05] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">
          signal 404 · lost
        </span>
        <span className="absolute top-[30%] right-[11%] rotate-2 rounded-full border border-teal-300/20 bg-teal-400/[0.04] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">
          route · uncharted
        </span>
        <span className="absolute bottom-[24%] left-[16%] rotate-1 font-mono text-[9px] tracking-[0.24em] text-[var(--ink-mute)] uppercase">
          beacon · searching
        </span>
        <span className="absolute right-[15%] bottom-[26%] -rotate-2 flex items-center gap-2 font-mono text-[9px] tracking-[0.24em] text-[var(--ink-mute)] uppercase">
          <span className="hud-dot" /> retry uplink
        </span>
        <span className="absolute top-1/2 left-[8%] h-px w-20 -translate-y-1/2 bg-gradient-to-r from-transparent to-teal-400/35" />
        <span className="absolute top-1/2 right-[8%] h-px w-20 -translate-y-1/2 bg-gradient-to-l from-transparent to-teal-400/35" />
      </div>

      {/* lost-signal orbit: decorative rings and a drifting satellite */}
      <Parallax distance={30} className="relative">
        <div className="orbit-stage relative grid h-28 w-28 place-items-center" aria-hidden="true">
          <span className="orbit-stage__ring orbit-stage__ring--a" />
          <span className="orbit-stage__ring orbit-stage__ring--b" />
          <span className="orbit-arm orbit-arm--a" />
          <span className="orbit-arm orbit-arm--b" />
          <Glyph name="horizon" className="relative h-8 w-8 text-teal-300/80" />
        </div>
      </Parallax>

      <FloatPanel
        max={5}
        lift={14}
        tether
        wrapperClassName="mt-8 flex flex-col items-center"
        className="mt-8 rounded-[2rem] border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_64%,transparent)] px-6 py-10 shadow-[0_34px_96px_-52px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-12"
      >
        <p className="reading-text relative flex items-center gap-2 font-mono text-[10px] tracking-[0.4em] text-teal-300/80 uppercase">
          <span className="hud-dot" aria-hidden="true" />
          Signal lost
        </p>
        <p className="display-xl relative mt-4 bg-gradient-to-b from-teal-200 to-teal-400/10 bg-clip-text text-transparent">404</p>
        <h1 className="reading-text relative mt-4 text-2xl font-semibold text-[var(--ink)]">Off the charted route</h1>
        <p className="reading-text relative mt-3 max-w-md text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
          The page you are looking for doesn&apos;t exist or has drifted out of the map. Let&apos;s get you back to the
          mission.
        </p>
        <span className="hud-strip pointer-events-none relative mt-8 w-48 opacity-60" aria-hidden="true" />
        <div className="relative mt-9">
          <MagneticButton href="/" className="!px-6 !py-3.5">
            Back to home
          </MagneticButton>
        </div>
        <Link
          href="/blog"
          className="link-underline reading-text relative mt-6 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)] uppercase"
        >
          Or read the blog
        </Link>
      </FloatPanel>
    </div>
  );
}
