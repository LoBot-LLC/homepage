"use client";

/**
 * `<Navbar>` — spatial shell navigation.
 *
 * Desktop (lg+): fixed LEFT vertical command rail (88px) containing the brand mark, vertical
 * icon+label links, a 3D active indicator prism, and theme/language dropdowns, plus a slim fixed
 * top status strip (page title + ScrollProgress).
 *
 * Mobile: compact floating top bar (brand + theme + language + menu button) and a full-screen
 * glass overlay menu that reuses the SAME nav DOM nodes (no duplicated test ids).
 *
 * Preserved test ids: `brand`, `nav-products`, `nav-policy`, `nav-tecnoindicator`,
 * `theme-toggle`, `lang-toggle`, `lang-en`, `lang-es`, `lang-vi`.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp, type Lang, type ThemePref } from "./Providers";
import { ChevronDown, CloseIcon, GlobeIcon, LoBotMark, MenuIcon, MonitorIcon, MoonIcon, SunIcon, TecnoLogo } from "./Icons";
import { ScrollProgress } from "./spatial/ScrollProgress";

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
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
  testId,
  buttonClassName = "",
  menuClassName = "",
  buttonDataActive,
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  testId?: string;
  buttonClassName?: string;
  menuClassName?: string;
  buttonDataActive?: boolean;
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
        data-active={buttonDataActive === undefined ? undefined : buttonDataActive ? "true" : "false"}
        onClick={() => setOpen((o) => !o)}
        className={buttonClassName}
      >
        {button}
      </button>
      {open && (
        <div role="menu" className={`absolute z-50 ${menuClassName}`}>
          <div className="animate-fade-up rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95">
            {children(close)}
          </div>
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

/* Local rail glyphs (stroke icons) */
function RailGlyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      {children}
    </svg>
  );
}
const PRODUCT_GLYPH = (
  <RailGlyph>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </RailGlyph>
);
const ABOUT_GLYPH = (
  <RailGlyph>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m15 9-2 4-4 2 2-4z" />
  </RailGlyph>
);
const POLICY_GLYPH = (
  <RailGlyph>
    <path d="M12 3 5 6v5c0 4.5 3 7.7 7 10 4-2.3 7-5.5 7-10V6z" />
    <path d="m9 12 2 2 4-4" />
  </RailGlyph>
);
const BLOG_GLYPH = (
  <RailGlyph>
    <path d="M4 20h4l11-11-4-4L4 16z" />
    <path d="m13 7 4 4M4 20l1-4" />
  </RailGlyph>
);
const CAREERS_GLYPH = (
  <RailGlyph>
    <path d="M14 4c3 0 5 2 5 5 0 4-5 7-5 7l-2-2-2 2s-3-3-3-7c0-3 2-5 5-5Z" />
    <circle cx="14" cy="9" r="1.4" />
    <path d="m10 14-3-1 1-3M14 18l-1 3-3-1M8 18l-2 2" />
  </RailGlyph>
);

export function Navbar() {
  const { t, lang, setLang, theme, setTheme } = useApp();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Close the overlay after any navigation, including browser back/forward.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMobileOpen(false), [pathname]);

  // Lock body scroll while the mobile overlay is open + close on Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  // Slide the 3D active indicator to the active rail link (desktop).
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) {
        nav.style.setProperty("--indicator-y", "0px");
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const offset = activeRect.top - navRect.top + activeRect.height / 2 - 20;
      nav.style.setProperty("--indicator-y", `${Math.max(0, offset)}px`);
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(nav);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pathname, lang]);

  const themes: { value: ThemePref; label: string; icon: ReactNode }[] = [
    { value: "light", label: t.nav.light, icon: <SunIcon className="h-4 w-4" /> },
    { value: "dark", label: t.nav.dark, icon: <MoonIcon className="h-4 w-4" /> },
    { value: "system", label: t.nav.system, icon: <MonitorIcon className="h-4 w-4" /> },
  ];
  const currentTheme = themes.find((x) => x.value === theme) ?? themes[2];
  const currentLang = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  const productsActive = pathname.startsWith("/products");
  const aboutActive = pathname.startsWith("/about");
  const policyActive = pathname.startsWith("/policy");
  const blogActive = pathname.startsWith("/blog");
  const careersActive = pathname.startsWith("/careers");

  const pageTitle = pathname.startsWith("/products/tecnoindicator")
    ? "TecnoIndicator"
    : pathname.startsWith("/products")
      ? t.nav.products
      : aboutActive
        ? t.nav.about
        : policyActive
          ? t.nav.policy
          : blogActive
            ? t.nav.blog
            : careersActive
              ? t.nav.careers
              : "LoBot LLC";

  const iconBtnCls =
    "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 transition-[color,border-color,background-color] duration-200 ease hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-brand-400/40 dark:hover:text-brand-300";

  const productsMenu = (close: () => void) => (
    <div className="w-80 max-w-[calc(100vw-4rem)] p-1">
      <p className="px-3 pt-2 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{t.nav.productsHint}</p>
      <Link
        href="/products/tecnoindicator"
        onClick={close}
        role="menuitem"
        data-testid="nav-tecnoindicator"
        className="flex items-start gap-3 rounded-xl p-3 transition-colors duration-200 hover:bg-brand-50/60 dark:hover:bg-white/5"
      >
        <TecnoLogo className="h-10 w-10 shrink-0" />
        <span>
          <span className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            TecnoIndicator
            <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-700 uppercase dark:bg-teal-400/15 dark:text-teal-300">
              {t.nav.flagship}
            </span>
          </span>
          <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{t.product.tagline}</span>
        </span>
      </Link>
      <p className="border-t border-slate-100 px-3 pt-2 pb-1 text-xs text-slate-400 dark:border-white/5">{t.nav.moreSoon}</p>
    </div>
  );

  return (
    <header className="relative z-50">
      {/* ---------- Desktop backdrop layers ---------- */}
      <div
        aria-hidden="true"
        className="glass-surface fixed inset-y-0 left-0 z-40 hidden w-[88px] border-r lg:block"
      >
        <span className="beam-line-v absolute top-0 right-0 h-full opacity-70" />
      </div>
      <div
        aria-hidden="true"
        className="glass-surface fixed top-0 right-0 left-[88px] z-40 hidden h-12 border-b lg:block"
      />

      {/* ---------- Mobile floating bar backdrop ---------- */}
      <div
        aria-hidden="true"
        className="glass-surface fixed top-3 right-3 left-3 z-40 h-14 rounded-2xl border shadow-lg lg:hidden"
      />

      {/* ---------- Desktop top status strip ---------- */}
      <div className="fixed top-0 right-0 left-[88px] z-50 hidden h-12 items-center gap-5 px-5 lg:flex">
        <span className="flex min-w-0 items-center gap-2 text-[0.65rem] font-bold tracking-[0.22em] text-slate-700 uppercase dark:text-slate-200">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          <span className="shrink-0">LoBot LLC</span>
          <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
            /
          </span>
          <span className="truncate text-brand-700 dark:text-brand-300">{pageTitle}</span>
        </span>
        <span className="beam-line hidden min-w-8 flex-1 opacity-70 xl:block" aria-hidden="true" />
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-2 font-mono text-[0.6rem] font-semibold tracking-[0.25em] text-slate-400 sm:flex dark:text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            MIT
          </span>
          <ScrollProgress className="h-[3px] w-24 xl:w-44" />
        </div>
      </div>

      {/* ---------- Brand (single instance, repositioned per breakpoint) ---------- */}
      <Link
        href="/"
        aria-label="LoBot LLC home"
        data-testid="brand"
        className="fixed top-3 left-3 z-50 inline-flex h-14 w-14 items-center justify-center rounded-2xl transition-opacity duration-200 hover:opacity-85 lg:top-3 lg:left-0 lg:h-[72px] lg:w-[88px] lg:flex-col lg:gap-1 lg:rounded-none"
      >
        <LoBotMark className="h-9 w-9 text-slate-700 dark:text-white" />
        <span className="hidden text-[0.6rem] font-extrabold tracking-tight text-slate-800 lg:block dark:text-slate-100">
          LoBot
        </span>
      </Link>

      {/* ---------- Nav: desktop left rail + mobile full-screen overlay (same DOM) ---------- */}
      <nav
        ref={navRef}
        id="mobile-nav-panel"
        data-mobile-nav
        data-open={mobileOpen ? "true" : "false"}
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-white/95 px-6 py-24 backdrop-blur-2xl transition-[opacity,visibility] duration-200 ease-out lg:visible lg:pointer-events-auto lg:inset-auto lg:top-0 lg:left-0 lg:z-50 lg:h-screen lg:w-[88px] lg:gap-1 lg:overflow-visible lg:bg-transparent lg:px-0 lg:py-0 lg:opacity-100 lg:backdrop-blur-none dark:bg-[#05070d]/95 lg:dark:bg-transparent ${
          mobileOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
      >
        {/* overlay decorative 3D rings (mobile only) */}
        <span
          aria-hidden="true"
          className="orbital-ring pointer-events-none absolute top-[22%] left-1/2 lg:hidden"
          style={{ ["--ring-size" as string]: "26rem" }}
        />
        <span
          aria-hidden="true"
          className="orbital-ring orbital-ring--sky pointer-events-none absolute top-[78%] left-1/2 lg:hidden"
          style={{ ["--ring-size" as string]: "18rem" }}
        />

        {/* 3D active indicator prism (desktop rail) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 hidden h-10 w-1.5 rounded-r-full bg-gradient-to-b from-brand-300 via-brand-500 to-emerald-400 shadow-[0_0_18px_rgba(45,212,191,0.8)] transition-transform duration-300 ease-out lg:block"
          style={{ transform: "translateY(var(--indicator-y, 0px))" }}
        />

        <div className="relative z-10 lg:mt-16 lg:flex lg:flex-col lg:items-center lg:gap-1">
          <Dropdown
            label={t.nav.products}
            testId="nav-products"
            buttonDataActive={productsActive}
            buttonClassName="rail-link"
            button={
              <>
                <span className="rail-link-icon">{PRODUCT_GLYPH}</span>
                <span className="inline-flex items-center gap-1">
                  {t.nav.products}
                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                </span>
              </>
            }
            menuClassName="left-1/2 top-full mt-3 w-[min(21rem,calc(100vw-2rem))] -translate-x-1/2 lg:left-full lg:top-1/2 lg:mt-0 lg:ml-4 lg:w-auto lg:-translate-x-0 lg:-translate-y-1/2"
          >
            {productsMenu}
          </Dropdown>
          <Link
            href="/about"
            aria-current={aboutActive ? "page" : undefined}
            data-active={aboutActive ? "true" : "false"}
            className="rail-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="rail-link-icon">{ABOUT_GLYPH}</span>
            <span>{t.nav.about}</span>
          </Link>
          <Link
            href="/policy"
            aria-current={policyActive ? "page" : undefined}
            data-testid="nav-policy"
            data-active={policyActive ? "true" : "false"}
            className="rail-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="rail-link-icon">{POLICY_GLYPH}</span>
            <span>{t.nav.policy}</span>
          </Link>
          <Link
            href="/blog"
            aria-current={blogActive ? "page" : undefined}
            data-active={blogActive ? "true" : "false"}
            className="rail-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="rail-link-icon">{BLOG_GLYPH}</span>
            <span>{t.nav.blog}</span>
          </Link>
          <Link
            href="/careers"
            aria-current={careersActive ? "page" : undefined}
            data-active={careersActive ? "true" : "false"}
            className="rail-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="rail-link-icon">{CAREERS_GLYPH}</span>
            <span>{t.nav.careers}</span>
          </Link>
        </div>

      </nav>

      {/* ---------- Theme / language / mobile menu controls (single instance) ---------- */}
      <div className="fixed top-3 right-3 z-50 flex h-14 items-center gap-1.5 pr-1.5 lg:fixed lg:top-auto lg:right-auto lg:bottom-5 lg:left-0 lg:h-auto lg:w-[88px] lg:flex-col lg:gap-2 lg:pr-0">
        <Dropdown
          label={t.nav.theme}
          testId="theme-toggle"
          buttonClassName={iconBtnCls}
          menuClassName="right-0 top-full z-50 mt-2 w-44 lg:top-auto lg:right-auto lg:bottom-0 lg:left-full lg:mt-0 lg:ml-3"
          button={currentTheme.icon}
        >
          {(close) => (
            <div className="w-40">
              {themes.map((th) => (
                <button
                  key={th.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === th.value}
                  onClick={() => {
                    setTheme(th.value);
                    close();
                  }}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors duration-200 hover:bg-slate-100 dark:hover:bg-white/5 ${
                    theme === th.value ? "font-semibold text-brand-600 dark:text-brand-300" : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {th.icon}
                  {th.label}
                </button>
              ))}
            </div>
          )}
        </Dropdown>

        <Dropdown
          label={t.nav.language}
          testId="lang-toggle"
          buttonClassName={`${iconBtnCls} w-14 gap-1`}
          menuClassName="right-0 top-full z-50 mt-2 w-48 lg:top-auto lg:right-auto lg:bottom-0 lg:left-full lg:mt-0 lg:ml-3"
          button={
            <>
              <GlobeIcon className="h-4 w-4" />
              <span className="text-xs font-bold">{currentLang.short}</span>
              <ChevronDown className="h-3 w-3" />
            </>
          }
        >
          {(close) => (
            <div className="w-44">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang === l.code}
                  data-testid={`lang-${l.code}`}
                  onClick={() => {
                    setLang(l.code);
                    close();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors duration-200 hover:bg-slate-100 dark:hover:bg-white/5 ${
                    lang === l.code ? "font-semibold text-brand-600 dark:text-brand-300" : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span>{l.name}</span>
                  <span className="text-xs text-slate-400">{l.short}</span>
                </button>
              ))}
            </div>
          )}
        </Dropdown>

        <button
          type="button"
          className={`${iconBtnCls} lg:hidden`}
          aria-label={t.nav.menu}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>
    </header>
  );
}
