"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LOCALES, useApp } from "./Providers";
import { FacebookIcon, GithubIcon, LinkedinIcon, LoBotLogo } from "./Icons";
import { GITHUB_ORG, LINKEDIN_URL } from "@/lib/site";
import lobotLogo from "../../images/lobotlogoonly.svg";

export function Footer() {
  const { t, lang } = useApp();
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(new Date()), []);

  const year = (now ?? new Date()).getFullYear();
  const updated = now
    ? now.toLocaleDateString(LOCALES[lang], { month: "long", day: "numeric", year: "numeric" })
    : "";

  const linkCls = "font-mono text-xs font-semibold tracking-wider text-slate-700 uppercase transition hover:text-teal-600 dark:text-teal-100/75 dark:hover:text-teal-300";
  const socialCls =
    "emblem-3d inline-flex h-11 w-11 items-center justify-center rounded-xl border border-teal-900/15 bg-white/75 text-slate-800 shadow-[0_8px_20px_-6px_rgba(13,148,136,0.28)] backdrop-blur-md transition hover:-translate-y-1 hover:border-teal-400 hover:text-teal-600 dark:border-teal-300/25 dark:bg-teal-400/10 dark:text-teal-100 dark:hover:border-teal-300 dark:hover:text-white";

  return (
    <footer className="relative overflow-hidden border-t border-teal-500/20 bg-white/50 backdrop-blur-2xl dark:border-teal-300/20 dark:bg-[#030a12]/72">
      <div className="horizon-rule" />
      {/* Monumental translucent spatial watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 font-black tracking-[0.25em] whitespace-nowrap text-[clamp(4rem,16vw,14rem)] leading-none text-teal-600/[0.05] select-none dark:text-teal-300/[0.04]"
      >
        LOBOT
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="max-w-md">
            <Link href="/" aria-label="LoBot LLC home" className="inline-flex items-center">
              <LoBotLogo />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-teal-50/70">{t.footer.description}</p>
            <div className="mt-6 flex gap-3">
              <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" aria-label="LoBot LLC on GitHub" data-testid="footer-github" className={socialCls}>
                <GithubIcon />
              </a>
              <a href={LINKEDIN_URL} rel="noopener noreferrer" aria-label="LoBot LLC on LinkedIn" data-testid="footer-linkedin" className={socialCls}>
                <LinkedinIcon />
              </a>
              <a href="https://lobotllc.vercel.app/" rel="noopener noreferrer" aria-label="LoBot LLC main website" data-testid="footer-website" className={socialCls}>
                <Image src={lobotLogo} alt="LoBot LLC logo" width={28} height={28} className="h-6 w-6" />
              </a>
              <a href="https://www.facebook.com/lobotllc" aria-label="Facebook" data-testid="footer-facebook" className={socialCls}>
                <FacebookIcon />
              </a>
            </div>
          </div>
          <div>
            <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-300">{t.footer.resources}</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/blog" className={linkCls}>{t.footer.blogs}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-300">{t.footer.company}</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/about" className={linkCls}>{t.footer.about}</Link></li>
              <li><Link href="/policy" className={linkCls}>{t.footer.policy}</Link></li>
              <li><Link href="/careers" className={linkCls}>{t.footer.careers}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-teal-900/10 pt-6 font-mono text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between dark:border-teal-300/15 dark:text-teal-200/60">
          <p data-testid="copyright">© {year} {t.footer.rights}</p>
          <p data-testid="last-updated" suppressHydrationWarning>
            {t.footer.updated} {updated}
          </p>
        </div>
      </div>
    </footer>
  );
}
