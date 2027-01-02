"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import en, { type Dict } from "@/i18n/en";
import es from "@/i18n/es";
import vi from "@/i18n/vi";
import {
  LANG_STORAGE_KEY,
  THEME_STORAGE_KEY,
  isFestiveTheme,
  isLang,
  isThemePref,
  resolveDark,
  resolveThemeAttr,
  type FestiveTheme,
  type Lang,
  type ThemePref,
} from "@/lib/theme";

export type { Lang, ThemePref, FestiveTheme };

const dictionaries: Record<Lang, Dict> = { en, es, vi };
export const LOCALES: Record<Lang, string> = { en: "en-US", es: "es-ES", vi: "vi-VN" };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  /** Non-null only while one of the four live 3D seasonal themes is selected. */
  festive: FestiveTheme | null;
};

const AppContext = createContext<Ctx | null>(null);

function applyTheme(pref: ThemePref) {
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.classList.toggle("dark", resolveDark(pref, systemDark));
  root.setAttribute("data-theme", resolveThemeAttr(pref, systemDark));
}

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<ThemePref>("system");

  useEffect(() => {
    // Restore browser-only preferences after hydration so server and client markup match.
    const storedLang = localStorage.getItem(LANG_STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isLang(storedLang)) setLangState(storedLang);
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePref(storedTheme)) setThemeState(storedTheme);
  }, []);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, l);
    } catch {
      /* private mode — preference simply does not persist */
    }
  }, []);

  const setTheme = useCallback((next: ThemePref) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode — preference simply does not persist */
    }
  }, []);

  const festive = isFestiveTheme(theme) ? theme : null;

  return (
    <AppContext.Provider value={{ lang, setLang, t: dictionaries[lang], theme, setTheme, festive }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <Providers>");
  return ctx;
}
