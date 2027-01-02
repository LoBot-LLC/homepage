"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { useApp, type Lang, type ThemePref } from "./Providers";
import {
  CheckIcon,
  ChevronDown,
  CloseIcon,
  GlobeIcon,
  LoBotLogo,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  TecnoLogo,
} from "./Icons";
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
  panelClassName = "",
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  testId?: string;
  className?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useOutsideClose(open, close);
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!open || !panel.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        panel.current,
        { opacity: 0, y: -8, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power3.out" },
      );
    },
    { dependencies: [open], scope: ref },
  );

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
          ref={panel}
          role="menu"
          aria-label={label}
          className={`absolute top-full z-50 mt-3 rounded-2xl border border-[var(--edge)] bg-[var(--surface)] p-2 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.75)] backdrop-blur-2xl ${
            align === "right" ? "right-0" : "left-0"
          } ${panelClassName}`}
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

/** Swatches preview each theme's palette inside the unified Settings panel. */
const THEME_SWATCH: Record<ThemePref, string> = {
  light: "linear-gradient(135deg, #f4faf9 50%, #2dd4bf 50%)",
  dark: "linear-gradient(135deg, #04060b 50%, #2dd4bf 50%)",
  system: "linear-gradient(135deg, #f4faf9 50%, #04060b 50%)",
  cny: "linear-gradient(135deg, #7c0d16 0%, #e6392e 55%, #ffd166 100%)",
  christmas: "linear-gradient(135deg, #0a3b2e 0%, #17734f 55%, #f2e8cf 100%)",
  halloween: "linear-gradient(135deg, #2b1045 0%, #ff8c2b 60%, #a3e635 100%)",
  reunion: "linear-gradient(135deg, #b7151c 0%, #e6392e 50%, #ffd54a 100%)",
};

const THEME_ICON: Record<ThemePref, ReactNode> = {
  light: <SunIcon className="h-4 w-4" />,
  dark: <MoonIcon className="h-4 w-4" />,
  system: <MonitorIcon className="h-4 w-4" />,
  cny: <span className="h-3.5 w-3.5 rounded-full" style={{ background: THEME_SWATCH.cny }} />,
  christmas: <span className="h-3.5 w-3.5 rounded-full" style={{ background: THEME_SWATCH.christmas }} />,
  halloween: <span className="h-3.5 w-3.5 rounded-full" style={{ background: THEME_SWATCH.halloween }} />,
  reunion: <span className="h-3.5 w-3.5 rounded-full" style={{ background: THEME_SWATCH.reunion }} />,
};

const THEME_ORDER: ThemePref[] = ["light", "dark", "system", "cny", "christmas", "halloween", "reunion"];

export function Navbar() {
  const { t, lang, setLang, theme, setTheme, festive } = useApp();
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
    gsap.fromTo(links, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power4.out" });
  }, [mobileOpen]);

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

  /** One unified Settings control replaces the separate theme and language toggles. */
  const settingsMenu = (close: () => void) => (
    <div className="p-1" data-testid="settings-panel">
      <div className="border-b border-[var(--edge)] px-3 pt-2 pb-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
          <SettingsIcon className="h-4 w-4 text-teal-300" />
          {t.settings.title}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--ink-mute)]">{t.settings.hint}</p>
      </div>

      <div className="border-b border-[var(--edge)] py-2.5">
        <div className="px-3 pb-1.5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">{t.settings.language}</p>
          <p className="mt-0.5 text-[10.5px] text-[var(--ink-mute)]">{t.settings.languageHint}</p>
        </div>
        {LANGS.map((item) => (
          <button
            key={item.code}
            type="button"
            role="menuitemradio"
            aria-checked={lang === item.code}
            data-testid={`lang-${item.code}`}
            onClick={() => {
              setLang(item.code);
              close();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition hover:bg-teal-400/10 ${
              lang === item.code ? "font-semibold text-teal-300" : "text-[var(--ink-soft)]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <GlobeIcon className="h-3.5 w-3.5 opacity-70" />
              {item.name}
            </span>
            <span className="flex items-center gap-2 font-mono text-[10px] text-[var(--ink-mute)]">
              {item.short}
              {lang === item.code && <CheckIcon className="h-3.5 w-3.5 text-teal-300" />}
            </span>
          </button>
        ))}
      </div>

      <div className="py-2.5">
        <div className="px-3 pb-1.5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--ink-mute)] uppercase">{t.settings.theme}</p>
          <p className="mt-0.5 text-[10.5px] text-[var(--ink-mute)]">{t.settings.themeHint}</p>
        </div>
        <div className="max-h-[min(22rem,52vh)] overflow-y-auto pr-0.5">
          {THEME_ORDER.map((value) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                data-testid={`theme-${value}`}
                onClick={() => {
                  setTheme(value);
                  close();
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-teal-400/10 ${
                  active ? "bg-teal-400/[0.08] font-semibold text-teal-300" : "text-[var(--ink-soft)]"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--edge)] bg-[var(--surface-2)]">
                  {THEME_ICON[value]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] leading-tight">{t.settings.themes[value]}</span>
                  <span className="mt-0.5 block truncate text-[10px] font-normal text-[var(--ink-mute)]">
                    {t.settings.themeDescriptions[value]}
                  </span>
                </span>
                {active && <CheckIcon className="h-3.5 w-3.5 shrink-0 text-teal-300" />}
              </button>
            );
          })}
        </div>
      </div>

      {festive && (
        <p className="flex items-center gap-1.5 border-t border-[var(--edge)] px-3 pt-2 pb-1 font-mono text-[9.5px] tracking-[0.06em] text-[var(--ink-mute)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-300" />
          {t.settings.interactiveHint}
        </p>
      )}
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
                label={t.nav.settings}
                align="right"
                testId="settings-toggle"
                panelClassName="w-[20rem] max-w-[calc(100vw-2rem)]"
                button={<SettingsIcon className={`h-4 w-4 ${festive ? "animate-[settings-spin_9s_linear_infinite]" : ""}`} />}
                className={`${iconBtn} !px-0 w-9`}
              >
                {settingsMenu}
              </Dropdown>

              <Link
                href={contactHref(pathname)}
                data-testid="nav-contact"
                onClick={onContactClick}
                className="btn btn-primary hidden !px-4 !py-2.5 !text-[12px] sm:inline-flex"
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
