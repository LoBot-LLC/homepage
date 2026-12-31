"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { useApp, type Lang, type ThemePref } from "./Providers";
import { ChevronDown, CloseIcon, GlobeIcon, LoBotLogo, MenuIcon, MonitorIcon, MoonIcon, SunIcon, TecnoLogo } from "./Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { contactAction, contactHref } from "@/lib/navigation";

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

function Dropdown({
  label,
  button,
  children,
  align = "left",
  testId,
  className = "",
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  testId?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useOutsideClose(open, close);
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        data-testid={testId}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-[var(--ink-soft)] transition hover:text-[var(--ink)] ${className}`}
      >
        {button}
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute top-full z-50 mt-3 rounded-2xl border border-[var(--edge)] bg-[var(--surface)] p-2 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.75)] backdrop-blur-2xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "es", short: "ESP", name: "Español" },
  { code: "vi", short: "VI", name: "Tiếng Việt" },
];

export function Navbar() {
  const { t, lang, setLang, theme, setTheme } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("no-scroll", mobileOpen);
    return () => root.classList.remove("no-scroll");
  }, [mobileOpen]);

  useGSAP(() => {
    if (!progress.current) return;
    gsap.fromTo(
      progress.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
      },
    );
  }, [pathname]);

  useGSAP(() => {
    if (!mobileOpen || !menu.current) return;
    const links = menu.current.querySelectorAll("[data-mobile-link]");
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(links, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power4.out" });
    });
    return () => media.revert();
  }, [mobileOpen]);

  const themes: { value: ThemePref; label: string; icon: ReactNode }[] = [
    { value: "light", label: t.nav.light, icon: <SunIcon className="h-4 w-4" /> },
    { value: "dark", label: t.nav.dark, icon: <MoonIcon className="h-4 w-4" /> },
    { value: "system", label: t.nav.system, icon: <MonitorIcon className="h-4 w-4" /> },
  ];
  const currentTheme = themes.find((item) => item.value === theme) ?? themes[2];
  const currentLang = LANGS.find((item) => item.code === lang) ?? LANGS[0];

  const navLinks = [
    { href: "/about", label: t.nav.about },
    { href: "/policy", label: t.nav.policy, testId: "nav-policy" },
    { href: "/blog", label: t.nav.blog },
    { href: "/careers", label: t.nav.careers },
  ];

  /**
   * "Contact us" points at chapter 05 of the home page (`#contact`, the
   * "Ready to make future-ready decisions?" portal). Only `/` owns that anchor:
   * everywhere else the same control is a real navigation back to `/#contact`,
   * which `SmoothScroll` then resolves once the home route has mounted.
   */
  const onContactClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    const action = contactAction(pathname);
    if (action.kind === "navigate") return; // the router takes us to /#contact
    event.preventDefault();
    scrollToTarget(action.hash, -20);
  };

  const productsMenu = (close: () => void) => (
    <div className="w-[21rem] p-1">
      <p className="px-3 pt-2 pb-2 font-mono text-[10px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">{t.nav.productsHint}</p>
      <Link
        href="/products/tecnoindicator"
        onClick={close}
        role="menuitem"
        data-testid="nav-tecnoindicator"
        className="group flex items-start gap-3 rounded-xl border border-transparent p-3 transition hover:border-teal-400/25 hover:bg-teal-400/[0.07]"
      >
        <TecnoLogo className="h-10 w-10 shrink-0 transition group-hover:scale-105" />
        <span>
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
            TecnoIndicator
            <span className="rounded-full bg-teal-400/15 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-teal-300 uppercase">
              {t.nav.flagship}
            </span>
          </span>
          <span className="mt-1 block text-xs leading-snug text-[var(--ink-mute)]">{t.product.tagline}</span>
        </span>
      </Link>
      <p className="mt-1 border-t border-[var(--edge)] px-3 pt-2.5 pb-1 text-[11px] text-[var(--ink-mute)]">{t.nav.moreSoon}</p>
    </div>
  );

  const iconBtn =
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--edge)] bg-[var(--surface-2)] px-3 text-[var(--ink-soft)] transition hover:border-teal-400/40 hover:text-[var(--ink)]";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="h-px w-full origin-left bg-gradient-to-r from-teal-300 via-emerald-400 to-cyan-300 opacity-70" ref={progress} style={{ transform: "scaleX(0)" }} />
        <div
          className={`transition-all duration-500 ${
            scrolled
              ? "border-b border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_78%,transparent)] backdrop-blur-2xl"
              : "border-b border-transparent bg-transparent"
          }`}
        >
          <nav className="mx-auto flex h-[74px] w-full max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
            <Link href="/" aria-label="LoBot LLC home" data-testid="brand" className="shrink-0 transition hover:opacity-85">
              <LoBotLogo />
            </Link>

            <div className="hidden items-center gap-0.5 lg:flex">
              <Dropdown label={t.nav.products} testId="nav-products" button={<>{t.nav.products}<ChevronDown className="h-3.5 w-3.5" /></>} className="uppercase tracking-[0.16em] !text-[10.5px]">
                {productsMenu}
              </Dropdown>
              {navLinks.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    data-testid={link.testId}
                    className={`group relative px-3 py-2 font-mono text-[10.5px] tracking-[0.16em] uppercase transition ${
                      active ? "text-teal-300" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute bottom-0.5 left-3 h-px bg-teal-400 transition-all duration-300 ${
                        active ? "w-[calc(100%-1.5rem)]" : "w-0 group-hover:w-[calc(100%-1.5rem)]"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <Dropdown
                label={t.nav.theme}
                align="right"
                testId="theme-toggle"
                button={currentTheme.icon}
                className={`${iconBtn} !px-0 w-9`}
              >
                {(close) => (
                  <div className="w-44">
                    {themes.map((item) => (
                      <button
                        key={item.value}
                        role="menuitemradio"
                        aria-checked={theme === item.value}
                        onClick={() => {
                          setTheme(item.value);
                          close();
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition hover:bg-teal-400/10 ${
                          theme === item.value ? "font-semibold text-teal-300" : "text-[var(--ink-soft)]"
                        }`}
                      >
                        {item.icon}
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </Dropdown>

              <Dropdown
                label={t.nav.language}
                align="right"
                testId="lang-toggle"
                button={
                  <>
                    <GlobeIcon className="h-3.5 w-3.5" />
                    <span className="font-mono text-[10px] font-bold tracking-[0.14em]">{currentLang.short}</span>
                  </>
                }
                className={iconBtn}
              >
                {(close) => (
                  <div className="w-44">
                    {LANGS.map((item) => (
                      <button
                        key={item.code}
                        role="menuitemradio"
                        aria-checked={lang === item.code}
                        data-testid={`lang-${item.code}`}
                        onClick={() => {
                          setLang(item.code);
                          close();
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] transition hover:bg-teal-400/10 ${
                          lang === item.code ? "font-semibold text-teal-300" : "text-[var(--ink-soft)]"
                        }`}
                      >
                        <span>{item.name}</span>
                        <span className="font-mono text-[10px] text-[var(--ink-mute)]">{item.short}</span>
                      </button>
                    ))}
                  </div>
                )}
              </Dropdown>

              <Link
                href={contactHref(pathname)}
                data-testid="nav-contact"
                onClick={onContactClick}
                className="btn btn-primary !hidden !px-4 !py-2.5 !text-[12px] sm:!inline-flex"
              >
                {t.home.cta.contact}
              </Link>

              <button
                type="button"
                className={`${iconBtn} !px-0 w-9 lg:hidden`}
                aria-label={t.nav.menu}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((value) => !value)}
              >
                {mobileOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {mobileOpen && (
        <div
          ref={menu}
          className="fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-[color-mix(in_oklab,var(--page)_94%,transparent)] px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
        >
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-[var(--ink-mute)] uppercase">{t.nav.products}</p>
            <div className="mt-3">{productsMenu(() => setMobileOpen(false))}</div>
            <div className="mt-8 flex flex-col border-t border-[var(--edge)]">
              {navLinks.map((link, i) => (
                <div key={link.href} className="overflow-hidden border-b border-[var(--edge)]">
                  <Link
                    href={link.href}
                    data-mobile-link="true"
                    data-testid={link.testId}
                    className="flex items-baseline justify-between py-5 font-display text-3xl text-[var(--ink)]"
                  >
                    {link.label}
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)]">0{i + 1}</span>
                  </Link>
                </div>
              ))}
            </div>
            <Link
              href={contactHref(pathname)}
              data-testid="nav-contact-mobile"
              data-mobile-link="true"
              onClick={onContactClick}
              className="btn btn-primary mt-8 w-full justify-center !py-3.5"
            >
              {t.home.cta.contact}
            </Link>
          </div>
          <div className="mt-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)] uppercase">
            <span>LoBot LLC</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      )}
    </>
  );
}
