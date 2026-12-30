"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LOCALES, useApp } from "./Providers";
import { FacebookIcon, GithubIcon, LinkedinIcon, LoBotMark, MailIcon } from "./Icons";
import { COMPANY_EMAIL, GITHUB_ORG, LINKEDIN_URL } from "@/lib/site";

export function Footer() {
  const { t, lang } = useApp();
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(new Date()), []);
  const year = (now ?? new Date()).getFullYear();
  const updated = now ? now.toLocaleDateString(LOCALES[lang], { month: "long", day: "numeric", year: "numeric" }) : "";

  return (
    <footer className="site-footer">
      <div className="shell site-footer__top">
        <div className="site-footer__intro" data-space-reveal>
          <Link href="/" aria-label="LoBot LLC home" className="brand brand--footer">
            <span className="brand__mark"><LoBotMark className="h-9 w-9" /></span>
            <span className="brand__wordmark">LoBot<span>LLC</span></span>
          </Link>
          <p>{t.footer.description}</p>
          <a href={`mailto:${COMPANY_EMAIL}`} className="site-footer__email"><MailIcon className="h-4 w-4" />{COMPANY_EMAIL}</a>
          <div className="site-footer__socials">
            <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" aria-label="LoBot LLC on GitHub" data-testid="footer-github"><GithubIcon /></a>
            <a href={LINKEDIN_URL} rel="noopener noreferrer" aria-label="LoBot LLC on LinkedIn" data-testid="footer-linkedin"><LinkedinIcon /></a>
            <a href="https://www.facebook.com/lobotllc" aria-label="Facebook" data-testid="footer-facebook"><FacebookIcon /></a>
          </div>
        </div>
        <div className="site-footer__column">
          <h2>{t.footer.resources}</h2>
          <Link href="/blog">{t.footer.blogs}<span aria-hidden="true">↗</span></Link>
          <Link href="/products/tecnoindicator">TecnoIndicator<span aria-hidden="true">↗</span></Link>
        </div>
        <div className="site-footer__column">
          <h2>{t.footer.company}</h2>
          <Link href="/about">{t.footer.about}<span aria-hidden="true">↗</span></Link>
          <Link href="/policy">{t.footer.policy}<span aria-hidden="true">↗</span></Link>
          <Link href="/careers">{t.footer.careers}<span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="shell site-footer__wordmark" aria-hidden="true">LoBot<span>®</span></div>
      <div className="shell site-footer__bottom">
        <p data-testid="copyright">© {year} {t.footer.rights}</p>
        <p className="site-footer__renderer"><span aria-hidden="true">◈</span> Three.js + CSS space</p>
        <p data-testid="last-updated" suppressHydrationWarning>{t.footer.updated} {updated}</p>
      </div>
    </footer>
  );
}
