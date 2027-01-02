/**
 * Source-level + pure-logic guards for the unified Settings panel and the
 * four live 3D seasonal themes (Chinese New Year, Christmas Day, Halloween,
 * Vietnamese Reunion Day 30/4/1975).
 *
 *   npm test
 *
 * Like the other scripts here, these are dependency-free checks on the shipped
 * source: WebGL capability and animation liveness cannot be asserted without a
 * browser, so the contracts that keep them alive are asserted instead.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  FESTIVE_THEMES,
  LANG_CODES,
  THEME_BOOTSTRAP_SCRIPT,
  THEME_PREFS,
  isFestiveTheme,
  isThemePref,
  resolveDark,
  resolveThemeAttr,
} from "../src/lib/theme.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = read("src/app/globals.css");
const navbar = read("src/components/Navbar.tsx");
const icons = read("src/components/Icons.tsx");
const providers = read("src/components/Providers.tsx");
const layout = read("src/app/layout.tsx");
const worldCanvas = read("src/components/world/WorldCanvas.tsx");
const layer = read("src/components/festive/FestiveThemeLayer.tsx");
const canvas2d = read("src/components/festive/canvas2dScene.ts");
const en = read("src/i18n/en.ts");
const es = read("src/i18n/es.ts");
const vi = read("src/i18n/vi.ts");

function contrast(a, b) {
  const lum = (hex) => {
    const h = hex.replace(/^#/, "");
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const f = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

function block(selector) {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `missing ${selector} block`);
  const start = css.indexOf("{", at) + 1;
  const end = css.indexOf("}", start);
  return css.slice(start, end);
}

function token(scope, name) {
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(block(scope));
  assert.ok(match, `${name} missing from ${scope}`);
  return match[1];
}

/* ---------------------------------------------------------------- *
 *  1. Theme vocabulary and pre-paint bootstrap
 * ---------------------------------------------------------------- */

test("the four seasonal themes are first-class theme preferences", () => {
  assert.deepEqual([...FESTIVE_THEMES], ["cny", "christmas", "halloween", "reunion"]);
  assert.deepEqual([...THEME_PREFS], ["light", "dark", "system", "cny", "christmas", "halloween", "reunion"]);
  assert.deepEqual([...LANG_CODES], ["en", "es", "vi"]);
  for (const id of FESTIVE_THEMES) assert.equal(isFestiveTheme(id), true);
  assert.equal(isFestiveTheme("system"), false);
  assert.equal(isThemePref("cny"), true);
  assert.equal(isThemePref("nonsense"), false);
});

test("festive themes resolve dark surfaces and carry their own data-theme", () => {
  assert.equal(resolveDark("light", false), false);
  assert.equal(resolveDark("system", false), false);
  assert.equal(resolveDark("system", true), true);
  for (const id of FESTIVE_THEMES) {
    assert.equal(resolveDark(id, false), true, `${id} should resolve dark`);
    assert.equal(resolveThemeAttr(id, false), id);
  }
  assert.equal(resolveThemeAttr("light", false), "light");
  assert.equal(resolveThemeAttr("system", true), "dark");
});

test("the pre-paint script restores theme, festive palette and language before paint", () => {
  assert.match(THEME_BOOTSTRAP_SCRIPT, /lobot-theme/);
  assert.match(THEME_BOOTSTRAP_SCRIPT, /lobot-lang/);
  assert.match(THEME_BOOTSTRAP_SCRIPT, /classList\.add\('dark'\)/);
  assert.match(THEME_BOOTSTRAP_SCRIPT, /setAttribute\('data-theme'/);
  for (const id of FESTIVE_THEMES) assert.ok(THEME_BOOTSTRAP_SCRIPT.includes(id));
  assert.match(layout, /THEME_BOOTSTRAP_SCRIPT/);
  assert.match(providers, /setAttribute\("data-theme"/);
  assert.match(providers, /isFestiveTheme\(theme\)/);
});

/* ---------------------------------------------------------------- *
 *  2. One Settings icon, two clearly labelled groups
 * ---------------------------------------------------------------- */

test("the navbar has one Settings trigger instead of two separate toggles", () => {
  assert.match(icons, /export const SettingsIcon/);
  assert.match(navbar, /SettingsIcon/);
  assert.equal((navbar.match(/testId="settings-toggle"/g) ?? []).length, 1);
  assert.doesNotMatch(navbar, /testId="theme-toggle"/);
  assert.doesNotMatch(navbar, /testId="lang-toggle"/);
  assert.match(navbar, /data-testid="settings-panel"/);
  assert.match(navbar, /t\.settings\.language/);
  assert.match(navbar, /t\.settings\.theme/);
  assert.match(navbar, /t\.settings\.languageHint/);
  assert.match(navbar, /t\.settings\.themeHint/);
  assert.ok(navbar.includes("data-testid={`lang-${item.code}`}"));
  assert.ok(navbar.includes("data-testid={`theme-${value}`}"));
  assert.ok(navbar.includes("t.settings.themes[value]"), "theme labels come from i18n");
  assert.ok(navbar.includes(`const THEME_ORDER: ThemePref[] = ["light", "dark", "system", "cny", "christmas", "halloween", "reunion"]`));
});

test("every locale translates the Settings panel and all seven theme labels", () => {
  for (const [name, source] of [["en", en], ["es", es], ["vi", vi]]) {
    assert.match(source, /settings:\s*\{/, `${name}: missing settings dict`);
    assert.match(source, /settings:\s*"[^"]+"/, `${name}: missing nav.settings`);
    const blockAt = source.indexOf("settings: {");
    const settingsBody = source.slice(blockAt, source.indexOf("\n  },", blockAt));
    for (const key of ["title", "hint", "language", "languageHint", "theme", "themeHint", "interactiveHint", "close", "themes", "themeDescriptions"]) {
      assert.ok(settingsBody.includes(`${key}:`), `${name}: settings.${key} missing`);
    }
    for (const pref of THEME_PREFS) {
      const label = new RegExp(`${pref}:\\s*"([^"]+)"`);
      assert.ok(label.test(settingsBody), `${name}: missing settings label for ${pref}`);
    }
  }
});

/* ---------------------------------------------------------------- *
 *  3. Four WCAG-AA seasonal palettes with their own gradients
 * ---------------------------------------------------------------- */

for (const theme of FESTIVE_THEMES) {
  test(`${theme}: complete, high-contrast palette with matching channels`, () => {
    const scope = `html[data-theme="${theme}"]`;
    const body = block(scope);
    for (const name of ["--page", "--page-2", "--page-rgb", "--ink", "--ink-soft", "--ink-mute", "--edge", "--surface", "--surface-2", "--glow", "--festive-a", "--festive-b", "--festive-c", "--color-teal-300"]) {
      assert.ok(body.includes(`${name}:`), `${scope} missing ${name}`);
    }
    const channels = new RegExp("--page-rgb:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)").exec(body);
    assert.deepEqual(channels.slice(1).map(Number), [0, 2, 4].map((i) => parseInt(token(scope, "--page").slice(1 + i, 3 + i), 16)));
    const page = token(scope, "--page");
    const page2 = token(scope, "--page-2");
    assert.ok(contrast(token(scope, "--ink"), page) >= 7, `${theme}: --ink needs AAA-ish contrast`);
    assert.ok(contrast(token(scope, "--ink-soft"), page) >= 4.75, `${theme}: --ink-soft below 4.75:1`);
    assert.ok(contrast(token(scope, "--ink-mute"), page) >= 4.5, `${theme}: --ink-mute below 4.5:1`);
    assert.ok(contrast(token(scope, "--ink-mute"), page2) >= 4.5, `${theme}: --ink-mute below 4.5:1 on --page-2`);
    const surfaceAlpha = /--surface:\s*rgb\([^)]*?\/\s*([0-9.]+)\s*\)/.exec(body);
    assert.ok(Number(surfaceAlpha[1]) >= 0.78, `${theme}: --surface alpha too low`);
    const escaped = scope.replaceAll("[", "\\[").replaceAll("]", "\\]");
    const gradientRule = new RegExp(`${escaped} \\.text-gradient \\{\\s*background-image:\\s*linear-gradient\\(100deg,([^;]+)\\)`).exec(css);
    assert.ok(gradientRule, `${theme}: missing display gradient override`);
    const stops = [...gradientRule[1].matchAll(/#([0-9a-f]{6})/gi)].map((m) => `#${m[1]}`);
    assert.equal(stops.length, 4, `${theme}: expected 4 gradient stops`);
    for (const stop of stops) assert.ok(contrast(stop, page) >= 4.5, `${theme}: gradient stop ${stop} unreadable`);
    assert.match(css, new RegExp(`${escaped} \\.btn-primary \\{`));
  });
}

test("reduced motion slows seasonal decorations instead of freezing them", () => {
  const at = css.lastIndexOf("@media (prefers-reduced-motion: reduce)");
  const reduced = css.slice(at);
  assert.doesNotMatch(reduced, /festive-decor[^{]*\{[^}]*animation:\s*none/);
  assert.match(reduced, /festive-decor__glow[\s\S]*animation-duration:\s*24s/);
  assert.match(css, /\.festive-decor__glow[\s\S]*animation:\s*festive-breathe/);
  assert.match(css, /\.festive-decor__sparkle[\s\S]*animation:\s*festive-twinkle/);
});

/* ---------------------------------------------------------------- *
 *  4. Mature, live, interactive Three.js scenes
 * ---------------------------------------------------------------- */

const SCENE_FILES = {
  cny: "src/components/festive/cnyScene.ts",
  christmas: "src/components/festive/christmasScene.ts",
  halloween: "src/components/festive/halloweenScene.ts",
  reunion: "src/components/festive/reunionScene.ts",
};

for (const [theme, file] of Object.entries(SCENE_FILES)) {
  test(`${theme}: procedural Three.js + GSAP scene is live and interactive`, () => {
    const src = read(file);
    assert.match(src, /from "three"/);
    assert.match(src, /from "@\/lib\/gsap"/);
    assert.match(src, /export function createScene/);
    for (const method of ["update(dt", "burst(nx, ny)", "resize(w, h, nextDpr)", "dispose()"]) {
      assert.ok(src.includes(method), `${theme}: missing ${method}`);
    }
    assert.match(src, /skyDome\(/, `${theme}: themed gradient sky`);
    assert.match(src, /renderer\.render\(scene, camera\)/, `${theme}: renders each frame`);
    assert.match(src, /gsap\.fromTo|gsap\.killTweensOf/, `${theme}: GSAP choreography`);
    assert.match(src, /Math\.sin\(t|Math\.cos\(t/, `${theme}: continuous time-driven motion`);
    assert.match(src, /pointerX|pointer\.x/, `${theme}: pointer parallax`);
    assert.match(src, /disposeScene\(scene\)/, `${theme}: GPU cleanup`);
    assert.equal((src.match(/new THREE\.(AmbientLight|DirectionalLight|PointLight)/g) ?? []).length <= 4, true, `${theme}: keep lights <= 4`);
  });
}

test("each theme's hues and motifs match its description", () => {
  assert.match(read(SCENE_FILES.cny), /lantern|Lantern/);
  assert.match(read(SCENE_FILES.cny), /firework|Firework|sparks\.burst/);
  assert.match(read(SCENE_FILES.cny), /0xffd166|0xc81d2b/);
  assert.match(read(SCENE_FILES.christmas), /snowman|Snowman/);
  assert.match(read(SCENE_FILES.christmas), /ornament|sleigh/);
  assert.match(read(SCENE_FILES.christmas), /0xf2d58b|0xc63d3d/);
  assert.match(read(SCENE_FILES.halloween), /pumpkin|Pumpkin/);
  assert.match(read(SCENE_FILES.halloween), /bat|Bat/);
  assert.match(read(SCENE_FILES.halloween), /0xff8c2b|0xa3e635/);
  assert.match(read(SCENE_FILES.reunion), /flag|Flag/);
  assert.match(read(SCENE_FILES.reunion), /lotus|Lotus/);
  assert.match(read(SCENE_FILES.reunion), /0xda251d|0xe6392e/);
  assert.match(read(SCENE_FILES.reunion), /0xffcd00|0xffd54a/);
});

test("the festive layer takes over the world stage beneath the reading layer", () => {
  assert.match(worldCanvas, /useApp/);
  assert.match(worldCanvas, /<FestiveThemeLayer \/>/);
  const layerAt = worldCanvas.indexOf("<FestiveThemeLayer />");
  const readingAt = worldCanvas.indexOf("<ReadingLayer />");
  assert.ok(layerAt > 0 && readingAt > layerAt, "reading layer must stay above the festive canvas");
  assert.match(worldCanvas, /WorldErrorBoundary/);
});

/* ---------------------------------------------------------------- *
 *  5. Hardware-acceleration-off path is animated, never static
 * ---------------------------------------------------------------- */

test("the layer lazily loads Three.js only on hardware WebGL2 and falls back cleanly", () => {
  assert.match(layer, /probe\.kind === "hardware"/);
  assert.match(layer, /mode !== "dom"/);
  assert.match(layer, /\(\) => import\("\.\/cnyScene"\)/);
  assert.match(layer, /\(\) => import\("\.\/christmasScene"\)/);
  assert.match(layer, /\(\) => import\("\.\/halloweenScene"\)/);
  assert.match(layer, /\(\) => import\("\.\/reunionScene"\)/);
  assert.match(layer, /import\("\.\/canvas2dScene"\)/);
  assert.match(layer, /webglcontextlost/);
  assert.match(layer, /document\.hidden/);
  assert.match(layer, /requestAnimationFrame/);
  assert.match(layer, /ResizeObserver/);
  assert.match(layer, /handle\?\.dispose\(\)/);
  assert.match(layer, /catch \(error\)/);
  assert.match(layer, /Math\.min\(window\.devicePixelRatio \|\| 1/);
  assert.match(layer, /INTERACTIVE_SELECTOR/);
});

test("the Canvas 2D fallback animates all four themes with interactive bursts", () => {
  for (const theme of FESTIVE_THEMES) {
    assert.ok(canvas2d.includes(`${theme}:`), `${theme}: missing 2D palette`);
  }
  assert.match(canvas2d, /canvas\.getContext\("2d"\)/);
  assert.match(canvas2d, /drawCny\(\)/);
  assert.match(canvas2d, /drawChristmas\(\)/);
  assert.match(canvas2d, /drawHalloween\(\)/);
  assert.match(canvas2d, /drawReunion\(\)/);
  assert.match(canvas2d, /burst\(nx, ny\)/);
  assert.match(canvas2d, /update\(dt/);
  assert.match(canvas2d, /t \+= dt \* speed/);
  assert.doesNotMatch(canvas2d, /animation:\s*none/);
});
