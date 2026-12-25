"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp, type Lang, type ThemePref } from "./Providers";
import { ChevronDown, CloseIcon, GlobeIcon, LoBotLogo, MenuIcon, MonitorIcon, MoonIcon, SunIcon, TecnoLogo } from "./Icons";

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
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
  buttonClassName = "",
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  testId?: string;
  buttonClassName?: string;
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
        onClick={() => setOpen((o) => !o)}
        className={
          buttonClassName ||
          "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-bold tracking-wider text-slate-700 uppercase transition hover:bg-teal-500/12 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-teal-400/15 dark:hover:text-teal-200"
        }
      >
        {button}
      </button>
      {open && (
        <div
          role="menu"
          className={`monolith animate-fade-up absolute top-full z-50 mt-3 p-2 ${align === "right" ? "right-0" : "left-0"}`}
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

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const themes: { value: ThemePref; label: string; icon: ReactNode }[] = [
    { value: "light", label: t.nav.light, icon: <SunIcon className="h-4 w-4" /> },
    { value: "dark", label: t.nav.dark, icon: <MoonIcon className="h-4 w-4" /> },
    { value: "system", label: t.nav.system, icon: <MonitorIcon className="h-4 w-4" /> },
  ];
  const currentTheme = themes.find((x) => x.value === theme) ?? themes[2];
  const currentLang = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  const linkCls = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-bold tracking-wider uppercase transition ${
      pathname.startsWith(href)
        ? "bg-teal-500/18 text-teal-800 shadow-[inset_0_0_0_1px_rgba(20,184,166,0.45)] dark:bg-teal-400/18 dark:text-teal-200"
        : "text-slate-700 hover:bg-teal-500/10 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-teal-400/12 dark:hover:text-teal-200"
    }`;

  const iconBtnCls =
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-teal-900/15 bg-white/60 px-2.5 font-mono text-xs font-bold text-slate-800 backdrop-blur-md transition hover:border-teal-400/60 dark:border-teal-300/20 dark:bg-white/[0.06] dark:text-teal-100 dark:hover:border-teal-300/55";

  const productsMenu = (close: () => void) => (
    <div className="w-80 p-1">
      <p className="px-3 pt-2 pb-1 font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
        {t.nav.productsHint}
      </p>
      <Link
        href="/products/tecnoindicator"
        onClick={close}
        role="menuitem"
        data-testid="nav-tecnoindicator"
        className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-teal-500/10 dark:hover:bg-teal-400/10"
      >
        <TecnoLogo className="h-10 w-10 shrink-0" />
        <span>
          <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            TecnoIndicator
            <span className="rounded bg-teal-400/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-teal-700 uppercase dark:text-teal-300">
              {t.nav.flagship}
            </span>
          </span>
          <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-300">{t.product.tagline}</span>
        </span>
      </Link>
      <p className="border-t border-slate-200/70 px-3 pt-2 pb-1 font-mono text-[10px] text-slate-400 uppercase dark:border-white/10">
        {t.nav.moreSoon}
      </p>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-5">
      <nav
        className={`mx-auto flex h-[62px] max-w-7xl items-center justify-between rounded-2xl border px-4 transition-all duration-300 sm:px-5 ${
          scrolled
            ? "border-teal-500/30 bg-white/74 shadow-[0_14px_40px_-10px_rgba(13,148,136,0.22)] backdrop-blur-2xl dark:border-teal-300/25 dark:bg-[#050f19]/78 dark:shadow-[0_18px_46px_-10px_rgba(0,0,0,0.85)]"
            : "border-teal-900/12 bg-white/50 shadow-sm backdrop-blur-xl dark:border-teal-300/18 dark:bg-[#050f19]/52"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="LoBot LLC home" data-testid="brand" className="inline-flex items-center transition hover:opacity-90">
            <LoBotLogo />
          </Link>
          <span className="hidden items-center gap-1.5 rounded border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-teal-700 uppercase xl:inline-flex dark:border-teal-300/30 dark:bg-teal-400/10 dark:text-teal-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-400 shadow-[0_0_6px_#2dd4bf]" />
            3D // LIVE
          </span>
        </div>

        <div className="hidden items-center gap-1 lg:flex">
          <Dropdown
            label={t.nav.products}
            testId="nav-products"
            button={<>{t.nav.products}<ChevronDown className="h-3.5 w-3.5" /></>}
          >
            {productsMenu}
          </Dropdown>
          <Link href="/about" className={linkCls("/about")}>{t.nav.about}</Link>
          <Link href="/policy" data-testid="nav-policy" className={linkCls("/policy")}>{t.nav.policy}</Link>
          <Link href="/blog" className={linkCls("/blog")}>{t.nav.blog}</Link>
          <Link href="/careers" className={linkCls("/careers")}>{t.nav.careers}</Link>
        </div>

        <div className="flex items-center gap-2">
          <Dropdown
            label={t.nav.theme}
            align="right"
            testId="theme-toggle"
            button={currentTheme.icon}
            buttonClassName={`${iconBtnCls} w-9 px-0`}
          >
            {(close) => (
              <div className="w-40">
                {themes.map((th) => (
                  <button
                    key={th.value}
                    role="menuitemradio"
                    aria-checked={theme === th.value}
                    onClick={() => { setTheme(th.value); close(); }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition hover:bg-teal-500/10 ${
                      theme === th.value ? "font-bold text-teal-700 dark:text-teal-300" : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {th.icon}{th.label}
                  </button>
                ))}
              </div>
            )}
          </Dropdown>
          <Dropdown
            label={t.nav.language}
            align="right"
            testId="lang-toggle"
            button={<><GlobeIcon className="h-3.5 w-3.5" /><span>{currentLang.short}</span><ChevronDown className="h-3 w-3" /></>}
            buttonClassName={iconBtnCls}
          >
            {(close) => (
              <div className="w-44">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    role="menuitemradio"
                    aria-checked={lang === l.code}
                    data-testid={`lang-${l.code}`}
                    onClick={() => { setLang(l.code); close(); }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-teal-500/10 ${
                      lang === l.code ? "font-bold text-teal-700 dark:text-teal-300" : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <span>{l.name}</span>
                    <span className="font-mono text-xs text-slate-400">{l.short}</span>
                  </button>
                ))}
              </div>
            )}
          </Dropdown>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-teal-900/15 bg-white/60 text-slate-700 transition hover:border-teal-400 lg:hidden dark:border-teal-300/20 dark:bg-white/[0.06] dark:text-slate-200"
            aria-label={t.nav.menu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="monolith mx-auto mt-2 max-w-7xl p-4 lg:hidden">
          <p className="pb-1 font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">{t.nav.products}</p>
          {productsMenu(() => setMobileOpen(false))}
          <div className="mt-2 flex flex-col gap-1">
            <Link href="/about" className={linkCls("/about")}>{t.nav.about}</Link>
            <Link href="/policy" data-testid="nav-policy" className={linkCls("/policy")}>{t.nav.policy}</Link>
            <Link href="/blog" className={linkCls("/blog")}>{t.nav.blog}</Link>
            <Link href="/careers" className={linkCls("/careers")}>{t.nav.careers}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
