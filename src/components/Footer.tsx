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
import { FloatPanel } from "./fx/FloatPanel";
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
    <footer className="relative z-10 mt-10 overflow-hidden border-t border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_82%,transparent)] backdrop-blur-xl">
      <span className="hud-strip pointer-events-none absolute inset-x-8 top-3 opacity-50" aria-hidden="true" />
      <span
        className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-teal-400/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute top-24 right-8 hidden items-center gap-2 font-mono text-[9px] tracking-[0.26em] text-[var(--ink-mute)] uppercase lg:flex" aria-hidden="true">
        <span className="hud-dot" />
        end of transmission
        <span className="h-px w-10 bg-gradient-to-r from-teal-400/40 to-transparent" />
      </div>
      <Shell className="py-16 sm:py-20">
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:items-start lg:gap-10">
          <FloatPanel
            lift={12}
            tether
            wrapperClassName="max-w-md"
            className="flex max-w-md flex-col items-start rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_54%,transparent)] p-6 backdrop-blur-md"
          >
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
          </FloatPanel>

          <FloatPanel
            as="div"
            lift={10}
            wrapperClassName="lg:mt-6"
            className="rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_48%,transparent)] p-6 backdrop-blur-md"
          >
            <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase">
              <span className="hud-dot" aria-hidden="true" />
              {t.footer.resources}
            </h2>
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
          </FloatPanel>

          <FloatPanel
            as="div"
            lift={10}
            wrapperClassName="lg:mt-12"
            className="rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_48%,transparent)] p-6 backdrop-blur-md"
          >
            <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] text-[var(--ink-mute)] uppercase">
              <span className="hud-dot" aria-hidden="true" />
              {t.footer.company}
            </h2>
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
          </FloatPanel>
        </div>

        <div className="relative mt-16 overflow-hidden" aria-hidden="true">
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-teal-400/25 to-transparent" />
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
