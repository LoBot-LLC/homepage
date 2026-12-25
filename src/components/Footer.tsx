"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LOCALES, useApp } from "./Providers";
import { FacebookIcon, GithubIcon, LinkedinIcon, LoBotLogo } from "./Icons";
import { Reveal } from "./motion/Reveal";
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

  const linkCls = "text-sm text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300";
  const socialCls =
    "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-brand-400/40 dark:hover:text-white";

  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-slate-50/70 backdrop-blur-sm dark:border-white/10 dark:bg-[#04060a]/85">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-28 -right-16 h-72 w-72 rounded-full border border-brand-300/25 dark:border-brand-400/15" />
        <div className="absolute -top-10 right-10 h-44 w-44 rounded-full border border-teal-300/20 dark:border-teal-400/10" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-gradient-to-br from-brand-300/10 to-transparent blur-2xl dark:from-brand-500/10" />
        <div className="bg-grid absolute inset-0 opacity-40" />
      </div>
      <Reveal
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        selector="[data-footer-block]"
        stagger={0.08}
        y={18}
      >
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div data-footer-block className="max-w-md">
            <Link href="/" aria-label="LoBot LLC home" className="inline-flex items-center">
              <LoBotLogo />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t.footer.description}</p>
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
          <div data-footer-block>
            <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase dark:text-white">{t.footer.resources}</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/blog" className={linkCls}>{t.footer.blogs}</Link></li>
            </ul>
          </div>
          <div data-footer-block>
            <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase dark:text-white">{t.footer.company}</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/about" className={linkCls}>{t.footer.about}</Link></li>
              <li><Link href="/policy" className={linkCls}>{t.footer.policy}</Link></li>
              <li><Link href="/careers" className={linkCls}>{t.footer.careers}</Link></li>
            </ul>
          </div>
        </div>
        <div data-footer-block className="mt-12 flex flex-col gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-500">
          <p data-testid="copyright">© {year} {t.footer.rights}</p>
          <p data-testid="last-updated" suppressHydrationWarning>
            {t.footer.updated} {updated}
          </p>
        </div>
      </Reveal>
    </footer>
  );
}
