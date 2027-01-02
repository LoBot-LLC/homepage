/**
 * Theme preference vocabulary and the pre-paint bootstrap contract.
 *
 * `light | dark | system` are the base modes. The four seasonal company themes
 * are full themes in their own right: each remaps the entire UI token palette
 * and mounts a live, interactive 3D environment behind the reading layer.
 *
 * This module is pure (no DOM, no React) so `scripts/festive-settings.test.mjs`
 * can import it directly under `node --experimental-strip-types`.
 */

export const FESTIVE_THEMES = ["cny", "christmas", "halloween", "reunion"] as const;
export type FestiveTheme = (typeof FESTIVE_THEMES)[number];

export const THEME_PREFS = ["light", "dark", "system", ...FESTIVE_THEMES] as const;
export type ThemePref = (typeof THEME_PREFS)[number];

export const LANG_CODES = ["en", "es", "vi"] as const;
export type Lang = (typeof LANG_CODES)[number];

export const THEME_STORAGE_KEY = "lobot-theme";
export const LANG_STORAGE_KEY = "lobot-lang";

export function isFestiveTheme(value: string | null | undefined): value is FestiveTheme {
  return (FESTIVE_THEMES as readonly string[]).includes(value ?? "");
}

export function isThemePref(value: string | null | undefined): value is ThemePref {
  return (THEME_PREFS as readonly string[]).includes(value ?? "");
}

export function isLang(value: string | null | undefined): value is Lang {
  return (LANG_CODES as readonly string[]).includes(value ?? "");
}

/** Festive palettes are night environments, so they resolve to `.dark` too. */
export function resolveDark(pref: ThemePref, systemDark: boolean): boolean {
  return pref === "dark" || isFestiveTheme(pref) || (pref === "system" && systemDark);
}

/** Value written to `<html data-theme>`: a festive id, or `dark` / `light`. */
export function resolveThemeAttr(pref: ThemePref, systemDark: boolean): string {
  return isFestiveTheme(pref) ? pref : resolveDark(pref, systemDark) ? "dark" : "light";
}

/**
 * Applies the saved theme and language before first paint so neither the
 * palette nor the copy flashes on a cold load. Kept in sync with `Providers`.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}')||'system';var festive=['${FESTIVE_THEMES.join("','")}'];var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches)||festive.indexOf(p)>=0;var root=document.documentElement;if(d)root.classList.add('dark');root.setAttribute('data-theme',festive.indexOf(p)>=0?p:(d?'dark':'light'));var l=localStorage.getItem('${LANG_STORAGE_KEY}');if(l&&['${LANG_CODES.join("','")}'].indexOf(l)>=0)root.lang=l;}catch(e){}})();`;
