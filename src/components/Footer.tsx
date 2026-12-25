/**
 * `<Footer>` — 3D horizon footer: oversized extruded wordmark, orbital rings, beam lines and
 * bento link columns. Preserves every link, social anchor, aria-label, test id (`footer-github`,
 * `footer-linkedin`, `footer-website`, `footer-facebook`, `copyright`, `last-updated`) and the
 * hydration-safe last-updated date.
 */
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LOCALES, useApp } from "./Providers";
import { ArrowRight, FacebookIcon, GithubIcon, LinkedinIcon, LoBotMark } from "./Icons";
import { Reveal } from "./motion/Reveal";
import { HoloPanel } from "./spatial/HoloPanel";
import { GITHUB_ORG, LINKEDIN_URL } from "@/lib/site";
import lobotLogo from "../../images/lobotlogoonly.svg";

export function Footer() {
  const { t, lang } = useApp();
  const [now, setNow] = useState<Date | null>(null);
  // Use the client's date only after hydration so the initial HTML matches.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(new Date()), []);

  const year = (now ?? new Date()).getFullYear();
  const updated = now
    ? now.toLocaleDateString(LOCALES[lang], { month: "long", day: "numeric", year: "numeric" })
    : "";

  const linkCls =
    "group inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:text-brand-700 dark:text-slate-300/85 dark:hover:text-brand-300";
  const socialCls =
    "inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/90 bg-white/80 text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_5px_0_-2px_rgba(15,118,110,0.22),0_14px_24px_-14px_rgba(15,23,42,0.5)] backdrop-blur transition-[transform,border-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-brand-400/45 dark:hover:text-brand-300";

  return (
    <footer className="relative overflow-hidden border-t border-slate-200/70 bg-gradient-to-b from-white/65 via-brand-50/45 to-brand-100/40 backdrop-blur-sm dark:border-white/10 dark:from-[#05070d]/80 dark:via-[#05070d]/88 dark:to-[#061017]">
      {/* 3D horizon backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{ perspective: "1100px" }}>
          <span className="orbital-ring" style={{ ["--ring-size" as string]: "34rem", left: "84%", top: "46%" }} />
          <span className="orbital-ring orbital-ring--sky" style={{ ["--ring-size" as string]: "22rem", left: "84%", top: "46%" }} />
          <span className="orbital-ring orbital-ring--soft" style={{ ["--ring-size" as string]: "46rem", left: "84%", top: "46%" }} />
        </div>
        <div className="grid-floor absolute inset-x-0 bottom-0 h-48 opacity-40" />
        <div className="absolute -top-28 -left-24 h-72 w-72 rounded-full bg-brand-300/15 blur-3xl dark:bg-brand-500/10" />
        <span className="beam-line absolute inset-x-0 top-0" />
      </div>

      <Reveal
        className="spatial-container relative py-14 sm:py-16"
        selector="[data-footer-block]"
        stagger={0.08}
        y={20}
        rotateX={4}
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          {/* Brand + wordmark + socials */}
          <div data-footer-block className="lg:col-span-6">
            <Link href="/" aria-label="LoBot LLC home" className="inline-flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-200/80 bg-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_0_-2px_rgba(15,118,110,0.25)] dark:border-brand-400/25 dark:bg-white/[0.05]">
                <LoBotMark className="h-8 w-8 text-slate-700 dark:text-white" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">LoBot</span>
            </Link>

            <p className="display-xl text-extrude mt-5 bg-gradient-to-br from-brand-700 via-brand-500 to-sky-500 bg-clip-text text-transparent select-none sm:text-[clamp(4rem,9vw,8.5rem)] dark:from-brand-200 dark:via-brand-300 dark:to-sky-300">
              LoBot
            </p>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300/80">
              {t.footer.description}
            </p>

            <div className="mt-6 flex gap-2.5">
              <a
                href={GITHUB_ORG}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LoBot LLC on GitHub"
                data-testid="footer-github"
                className={socialCls}
              >
                <GithubIcon />
              </a>
              <a
                href={LINKEDIN_URL}
                rel="noopener noreferrer"
                aria-label="LoBot LLC on LinkedIn"
                data-testid="footer-linkedin"
                className={socialCls}
              >
                <LinkedinIcon />
              </a>
              <a
                href="https://lobotllc.vercel.app/"
                rel="noopener noreferrer"
                aria-label="LoBot LLC main website"
                data-testid="footer-website"
                className={socialCls}
              >
                <Image src={lobotLogo} alt="LoBot LLC logo" width={32} height={32} className="h-7 w-7" />
              </a>
              <a
                href="https://www.facebook.com/lobotllc"
                aria-label="Facebook"
                data-testid="footer-facebook"
                className={socialCls}
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          {/* Bento link columns */}
          <div data-footer-block className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <HoloPanel variant="glass" className="h-full">
              <div className="flex h-full flex-col p-6">
                <h3 className="kicker kicker--bare text-[0.65rem] text-slate-900 dark:text-white">
                  {t.footer.resources}
                </h3>
                <span className="beam-line mt-4 mb-4 w-full opacity-70" aria-hidden="true" />
                <ul className="space-y-3.5">
                  <li>
                    <Link href="/blog" className={linkCls}>
                      {t.footer.blogs}
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                </ul>
              </div>
            </HoloPanel>
            <HoloPanel variant="glass" className="h-full">
              <div className="flex h-full flex-col p-6">
                <h3 className="kicker kicker--bare text-[0.65rem] text-slate-900 dark:text-white">
                  {t.footer.company}
                </h3>
                <span className="beam-line mt-4 mb-4 w-full opacity-70" aria-hidden="true" />
                <ul className="space-y-3.5">
                  <li>
                    <Link href="/about" className={linkCls}>
                      {t.footer.about}
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/policy" className={linkCls}>
                      {t.footer.policy}
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/careers" className={linkCls}>
                      {t.footer.careers}
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                </ul>
              </div>
            </HoloPanel>
          </div>
        </div>

        <div
          data-footer-block
          className="mt-12 flex flex-col gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-400"
        >
          <p data-testid="copyright">© {year} {t.footer.rights}</p>
          <p data-testid="last-updated" suppressHydrationWarning>
            {t.footer.updated} {updated}
          </p>
        </div>
      </Reveal>
    </footer>
  );
}
