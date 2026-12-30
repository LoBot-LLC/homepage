"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useApp, type Lang, type ThemePref } from "./Providers";
import { ArrowRight, ChevronDown, CloseIcon, GlobeIcon, LoBotMark, MenuIcon, MoonIcon, MonitorIcon, SunIcon, TecnoLogo } from "./Icons";
import { contactAction, contactHref } from "@/lib/navigation";
import { scrollToTarget } from "@/lib/scroll";

const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "es", short: "ES", name: "Español" },
  { code: "vi", short: "VI", name: "Tiếng Việt" },
];

function ProductsMenu({ onClose }: { onClose: () => void }) {
  const { t } = useApp();
  return (
    <div className="products-menu" role="menu">
      <p className="products-menu__hint">{t.nav.productsHint}</p>
      <Link href="/products/tecnoindicator" role="menuitem" data-testid="nav-tecnoindicator" onClick={onClose} className="products-menu__product">
        <TecnoLogo className="h-10 w-10" />
        <span>
          <span className="products-menu__name">TecnoIndicator <span>{t.nav.flagship}</span></span>
          <span className="products-menu__description">{t.product.tagline}</span>
        </span>
        <ArrowRight className="h-4 w-4" />
      </Link>
      <p className="products-menu__more">{t.nav.moreSoon}</p>
    </div>
  );
}

function ProductsDropdown() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="nav-dropdown" ref={ref}>
      <button type="button" className="nav-dropdown__trigger" aria-expanded={open} aria-haspopup="menu" data-testid="nav-products" onClick={() => setOpen((value) => !value)}>
        {t.nav.products}<ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open ? <ProductsMenu onClose={() => setOpen(false)} /> : null}
    </div>
  );
}

function ThemeIcon({ theme, className = "h-4 w-4" }: { theme: ThemePref; className?: string }) {
  if (theme === "light") return <SunIcon className={className} />;
  if (theme === "dark") return <MoonIcon className={className} />;
  return <MonitorIcon className={className} />;
}

export function Navbar() {
  const { t, lang, setLang, theme, setTheme } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.documentElement.classList.add("no-scroll");
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", escape);
    return () => {
      document.documentElement.classList.remove("no-scroll");
      document.removeEventListener("keydown", escape);
    };
  }, [mobileOpen]);

  const links = [
    { href: "/about", label: t.nav.about, testId: "nav-about" },
    { href: "/policy", label: t.nav.policy, testId: "nav-policy" },
    { href: "/blog", label: t.nav.blog, testId: "nav-blog" },
    { href: "/careers", label: t.nav.careers, testId: "nav-careers" },
  ];

  const onContactClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    const action = contactAction(pathname);
    if (action.kind === "navigate") return;
    event.preventDefault();
    scrollToTarget("#contact", -88);
  };

  return (
    <>
      <header className="site-header">
        <div className="scroll-progress" aria-hidden="true" />
        <nav className="site-header__inner shell" aria-label="Main navigation">
          <Link href="/" aria-label="LoBot LLC home" data-testid="brand" className="brand">
            <span className="brand__mark"><LoBotMark className="h-8 w-8" /></span>
            <span className="brand__wordmark">LoBot<span>LLC</span></span>
          </Link>

          <div className="desktop-nav">
            <ProductsDropdown />
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={link.testId}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                className={pathname.startsWith(link.href) ? "is-active" : ""}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="header-controls">
            <label className="select-control select-control--language">
              <GlobeIcon className="h-4 w-4" />
              <span className="sr-only">{t.nav.language}</span>
              <select aria-label={t.nav.language} data-testid="lang-toggle" value={lang} onChange={(event) => setLang(event.target.value as Lang)}>
                {LANGS.map((item) => <option key={item.code} value={item.code} data-testid={`lang-${item.code}`}>{item.short}</option>)}
              </select>
            </label>
            <label className="select-control select-control--theme">
              <ThemeIcon theme={theme} />
              <span className="sr-only">{t.nav.theme}</span>
              <select aria-label={t.nav.theme} data-testid="theme-toggle" value={theme} onChange={(event) => setTheme(event.target.value as ThemePref)}>
                <option value="light">{t.nav.light}</option>
                <option value="dark">{t.nav.dark}</option>
                <option value="system">{t.nav.system}</option>
              </select>
            </label>
            <Link href={contactHref(pathname)} data-testid="nav-contact" onClick={onContactClick} className="action action--primary header-contact">
              {t.home.cta.contact}<ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" className="menu-toggle" aria-label={t.nav.menu} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)}>
              {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {mobileOpen ? (
        <div className="mobile-menu" data-testid="mobile-menu">
          <div className="mobile-menu__inner shell">
            <p className="mobile-menu__label">{t.nav.products}</p>
            <Link href="/products/tecnoindicator" data-testid="nav-tecnoindicator-mobile" className="mobile-menu__product" onClick={() => setMobileOpen(false)}>
              <TecnoLogo className="h-11 w-11" /><span>TecnoIndicator<small>{t.product.tagline}</small></span><ArrowRight className="h-5 w-5" />
            </Link>
            <div className="mobile-menu__links">
              {links.map((link, index) => (
                <Link key={link.href} href={link.href} data-testid={link.testId} onClick={() => setMobileOpen(false)}>
                  <span>0{index + 1}</span>{link.label}<ArrowRight className="h-5 w-5" />
                </Link>
              ))}
            </div>
            <Link href={contactHref(pathname)} data-testid="nav-contact-mobile" onClick={onContactClick} className="action action--primary mobile-menu__contact">
              {t.home.cta.contact}<ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mobile-menu__footer">LoBot LLC <span>© {new Date().getFullYear()}</span></p>
          </div>
        </div>
      ) : null}
    </>
  );
}
