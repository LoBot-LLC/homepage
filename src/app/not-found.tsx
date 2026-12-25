import type { CSSProperties } from "react";
import Link from "next/link";
import { NotFoundScene } from "@/components/three/NotFoundScene";
import { HoloPanel } from "@/components/spatial/HoloPanel";

export default function NotFound() {
  return (
    <div className="stage-fullbleed relative isolate flex min-h-[calc(100svh-var(--strip-h))] items-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <NotFoundScene className="h-full w-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05070d]/85 via-[#05070d]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#05070d] to-transparent"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="orbital-ring" style={{ "--ring-size": "34rem", left: "22%", top: "52%" } as CSSProperties} />
        <span className="orbital-ring orbital-ring--sky" style={{ "--ring-size": "22rem", left: "22%", top: "52%" } as CSSProperties} />
        <div className="grid-floor absolute inset-x-0 bottom-0 h-52 opacity-40" />
      </div>

      <div className="spatial-container relative z-10 py-16 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="relative lg:col-span-7">
            <span className="kicker kicker--light">404</span>
            <p
              aria-hidden="true"
              className="text-extrude mt-4 text-[clamp(6rem,20vw,15rem)] leading-[0.78] font-black tracking-[-0.07em] text-brand-50 select-none"
            >
              404
            </p>
            <div className="mt-2 flex items-center gap-4">
              <span className="beam-line min-w-12 flex-1" aria-hidden="true" />
              <span
                className="font-mono text-[10px] font-bold tracking-[0.3em] text-brand-200/60 uppercase"
                style={{ writingMode: "vertical-rl" }}
                aria-hidden="true"
              >
                LoBot LLC
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HoloPanel
              variant="prism"
              intensity={5}
              className="rounded-[2rem]"
              innerClassName="p-8 sm:p-10"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-[2rem] bg-gradient-to-r from-brand-500 via-teal-400 to-sky-400"
              />
              <h1 className="display-lg text-slate-900 dark:text-white">Page not found</h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/85">
                The page you are looking for doesn&apos;t exist or has moved.
              </p>
              <Link href="/" className="btn-primary mt-8 min-h-11 px-6">
                Back to home
              </Link>
            </HoloPanel>
          </div>
        </div>
      </div>
    </div>
  );
}
