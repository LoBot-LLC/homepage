import Link from "next/link";
import { MagneticButton } from "@/components/ui";
import { Glyph } from "@/components/Glyphs";

/**
 * 404 — "off the flight path". The world keeps running behind it, so the
 * page gets a small orbital dressing (aria-hidden) and lets the 404 be the
 * one big display moment. Links and behaviour unchanged.
 */
export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center px-5 py-24 text-center">
      {/* lost-signal orbit: decorative rings and a drifting satellite */}
      <div className="orbit-stage relative grid h-24 w-24 place-items-center" aria-hidden="true">
        <span className="orbit-stage__ring orbit-stage__ring--a" />
        <span className="orbit-stage__ring orbit-stage__ring--b" />
        <span className="orbit-arm orbit-arm--a" />
        <Glyph name="horizon" className="relative h-8 w-8 text-teal-300/80" />
      </div>

      <p className="reading-text mt-6 flex items-center gap-2 font-mono text-[10px] tracking-[0.4em] text-teal-300/80 uppercase">
        <span className="hud-dot" aria-hidden="true" />
        Signal lost
      </p>
      <p className="display-xl mt-4 bg-gradient-to-b from-teal-200 to-teal-400/10 bg-clip-text text-transparent">404</p>
      <h1 className="reading-text mt-4 text-2xl font-semibold text-[var(--ink)]">Off the charted route</h1>
      <p className="reading-text mt-3 max-w-md text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
        The page you are looking for doesn&apos;t exist or has drifted out of the map. Let&apos;s get you back to the
        mission.
      </p>
      <div className="mt-9">
        <MagneticButton href="/" className="!px-6 !py-3.5">
          Back to home
        </MagneticButton>
      </div>
      <Link href="/blog" className="link-underline reading-text mt-6 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)] uppercase">
        Or read the blog
      </Link>
    </div>
  );
}
