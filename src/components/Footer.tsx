"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LOCALES, useApp } from "./Providers";
import { FacebookIcon, GithubIcon, LinkedinIcon, LoBotLogo } from "./Icons";
import { GITHUB_ORG, LINKEDIN_URL } from "@/lib/site";
import lobotLogo from "../../images/lobotlogoonly.svg";
import { Shell } from "./ui";
import { Reveal } from "./fx/motion";
import { WorldToggle } from "./fx/WorldToggle";

export function Footer() {
  const { t, lang } = useApp();
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(new Date()), []);

  const year = (now ?? new Date()).getFullYear();
  const updated = now
    ? now.toLocaleDateString(LOCALES[lang], { month: "long", day: "numeric", year: "numeric" })
    : "";

  const linkCls =
    "group flex items-center justify-between gap-4 border-b border-[var(--edge)] py-3 text-sm text-[var(--ink-soft)] transition hover:border-teal-400/40 hover:text-[var(--ink)]";
  const socialCls =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface-2)] text-[var(--ink-soft)] transition hover:-translate-y-0.5 hover:border-teal-400/40 hover:text-teal-300";

  return (
    <footer className="relative z-10 mt-10 border-t border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_82%,transparent)] backdrop-blur-xl">
      <Shell className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-md">
            <Link href="/" aria-label="LoBot LLC home" className="inline-flex items-center">
              <LoBotLogo />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-[var(--ink-soft)]">{t.footer.description}</p>
            <div className="mt-7 flex gap-2.5">
              <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" aria-label="LoBot LLC on GitHub" data-testid="footer-github" className={socialCls}>
                <GithubIcon />
              </a>
              <a href={LINKEDIN_URL} rel="noopener noreferrer" aria-label="LoBot LLC on LinkedIn" data-testid="footer-linkedin" className={socialCls}>
                <LinkedinIcon />
              </a>
              <a href="https://lobotllc.vercel.app/" rel="noopener noreferrer" aria-label="LoBot LLC main website" data-testid="footer-website" className={socialCls}>
                <Image src={lobotLogo} alt="LoBot LLC logo" width={32} height={32} className="h-6 w-6" />
              </a>
              <a href="https://www.facebook.com/lobotllc" aria-label="Facebook" data-testid="footer-facebook" className={socialCls}>
                <FacebookIcon />
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase">{t.footer.resources}</h2>
            <ul className="mt-4">
              <li>
                <Link href="/blog" className={linkCls}>
                  {t.footer.blogs}
                  <span aria-hidden="true" className="text-teal-400 opacity-0 transition group-hover:opacity-100">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/products/tecnoindicator" className={linkCls}>
                  TecnoIndicator
                  <span aria-hidden="true" className="text-teal-400 opacity-0 transition group-hover:opacity-100">↗</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase">{t.footer.company}</h2>
            <ul className="mt-4">
              <li>
                <Link href="/about" className={linkCls}>
                  {t.footer.about}
                  <span aria-hidden="true" className="text-teal-400 opacity-0 transition group-hover:opacity-100">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/policy" className={linkCls}>
                  {t.footer.policy}
                  <span aria-hidden="true" className="text-teal-400 opacity-0 transition group-hover:opacity-100">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/careers" className={linkCls}>
                  {t.footer.careers}
                  <span aria-hidden="true" className="text-teal-400 opacity-0 transition group-hover:opacity-100">↗</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="hud-frame mt-16 overflow-hidden" aria-hidden="true">
          <Reveal y={40}>
            <p className="pointer-events-none bg-gradient-to-b from-teal-300/35 via-teal-400/10 to-transparent bg-clip-text text-center font-display text-[22vw] leading-[0.78] tracking-[-0.06em] text-transparent select-none">
              LoBot
            </p>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--edge)] pt-6 font-mono text-[10.5px] tracking-[0.12em] text-[var(--ink-mute)] uppercase sm:flex-row sm:items-center sm:justify-between">
          <p data-testid="copyright">© {year} {t.footer.rights}</p>
          <WorldToggle />
          <p data-testid="last-updated" suppressHydrationWarning>
            {t.footer.updated} {updated}
          </p>
        </div>
      </Shell>
    </footer>
  );
}
