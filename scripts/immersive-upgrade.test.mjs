/**
 * Source-level guards for the immersive upgrade guided by the fetched
 * `awwwards-web-design` skill (owenisas/awwwards-web-design via skills.sh).
 *
 *   npm test   (runs with the rest of scripts/*.test.mjs)
 *
 * Deterministic, no network and no browser: every check reads the shipped
 * source or the self-hosted font files relative to this file's URL.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const fileUrl = (path) => new URL(`../${path}`, import.meta.url);

const fontsCss = read("src/app/fonts.css");
const css = read("src/app/globals.css");
const layout = read("src/app/layout.tsx");
const domWorld = read("src/components/world/DomWorld.tsx");
const starfield = read("src/components/world/Starfield.tsx");
const scene = read("src/components/world/Scene.tsx");
const preloader = read("src/components/fx/Preloader.tsx");
const cursor = read("src/components/fx/Cursor.tsx");

const FONT_FILES = [
  "pally-400.woff2",
  "pally-500.woff2",
  "pally-700.woff2",
  "sentient-400.woff2",
  "sentient-italic.woff2",
];

/* ---------------------------------------------------------------- *
 *  1. Typography: Pally + Sentient self-hosted from Fontshare
 * ---------------------------------------------------------------- */

test("fonts.css self-hosts Pally and Sentient from /fonts with font-display: swap", () => {
  for (const family of ["Pally", "Sentient"]) {
    assert.match(fontsCss, new RegExp(`font-family:\\s*"${family}"`), `${family} @font-face missing`);
  }
  const faces = [...fontsCss.matchAll(/@font-face\s*\{[^}]*\}/g)].map((m) => m[0]);
  const local = faces.filter((face) => /url\("\/fonts\/(pally|sentient)-/.test(face));
  assert.equal(local.length, 5, "expected 3 Pally + 2 Sentient @font-face rules");
  for (const face of local) {
    assert.match(face, /font-display:\s*swap/, "every self-hosted face must use font-display: swap");
    assert.match(face, /format\("woff2"\)/);
  }
});

test("fonts.css dropped the Bricolage Grotesque and Instrument Serif Fontsource imports", () => {
  assert.doesNotMatch(fontsCss, /@fontsource-variable\/bricolage-grotesque/);
  assert.doesNotMatch(fontsCss, /@fontsource\/instrument-serif/);
  assert.doesNotMatch(fontsCss, /Bricolage|Instrument Serif/);
  // Geist + Geist Mono remain the bundled body/data faces.
  assert.match(fontsCss, /@fontsource-variable\/geist"/);
  assert.match(fontsCss, /@fontsource-variable\/geist-mono"/);
});

test("all five woff2 files exist, are real woff2 binaries and stay under 200 KB total", () => {
  let total = 0;
  for (const name of FONT_FILES) {
    const path = `public/fonts/${name}`;
    assert.ok(existsSync(fileUrl(path)), `${path} missing`);
    const bytes = readFileSync(fileUrl(path));
    assert.ok(bytes.length > 0, `${path} is empty`);
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "wOF2", `${path} lacks the wOF2 magic bytes`);
    total += statSync(fileURLToPath(fileUrl(path))).size;
  }
  assert.ok(total < 200 * 1024, `font payload too large: ${total} bytes`);
});

test("theme tokens point display at Pally and serif at Sentient", () => {
  const display = css.match(/--font-display:\s*([^;]+);/);
  const serif = css.match(/--font-serif:\s*([^;]+);/);
  assert.ok(display, "--font-display token missing");
  assert.ok(serif, "--font-serif token missing");
  assert.match(display[1], /"Pally"/);
  assert.match(serif[1], /"Sentient"/);
});

test("layout preloads only the bold display cut", () => {
  assert.match(layout, /rel="preload"/);
  assert.match(layout, /href="\/fonts\/pally-700\.woff2"/);
});

/* ---------------------------------------------------------------- *
 *  2. Space dressing + WebGL-off fallback
 * ---------------------------------------------------------------- */

test("DomWorld carries the CSS starfield, ringed planet and meteor streaks", () => {
  assert.match(domWorld, /data-dom-layer="stars-far"/);
  assert.match(domWorld, /data-dom-layer="stars-mid"/);
  assert.match(domWorld, /data-dom-layer="stars-near"/);
  assert.match(domWorld, /dom-world__planet/);
  assert.match(domWorld, /dom-world__planet-ring/);
  assert.match(domWorld, /dom-world__meteor--a/);
  assert.match(domWorld, /dom-world__meteor--b/);
  assert.match(domWorld, /dom-world__meteor--c/);
  // the decorative world stays hidden from assistive tech
  assert.match(domWorld, /className="dom-world"[\s\S]{0,200}aria-hidden="true"/);

  // matching CSS exists for the three layers, planet and streaks
  assert.match(css, /\.dom-world__stars--far::before/);
  assert.match(css, /\.dom-world__stars--mid::before/);
  assert.match(css, /\.dom-world__stars--near::before/);
  assert.match(css, /@keyframes dom-twinkle/);
  assert.match(css, /@keyframes dom-planet-float/);
  assert.match(css, /@keyframes dom-meteor/);
});

test("DomWorld parallax respects reduced motion and the dom section freezes animations", () => {
  assert.match(domWorld, /if \(!active \|\| world\.reduced\) return/);
  assert.match(domWorld, /prefers-reduced-motion: no-preference/);
  assert.match(domWorld, /data-dom-layer='stars-far'/);
  assert.match(domWorld, /data-dom-layer='stars-mid'/);
  assert.match(domWorld, /data-dom-layer='stars-near'/);

  const reduced = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\.dom-world__stars,[\s\S]{0,300}\.dom-world__meteor\s*\{[\s\S]{0,80}animation:\s*none !important/);
  assert.match(reduced, /\.dom-world__planet[\s\S]{0,120}transform:\s*none !important/);
  assert.match(reduced, /\.dom-world__meteor\s*\{[\s\S]{0,60}opacity:\s*0 !important/);
});

/* ---------------------------------------------------------------- *
 *  3. WebGL Starfield + restrained bloom
 * ---------------------------------------------------------------- */

test("Starfield is one additive THREE.Points cloud with no textures", () => {
  assert.match(starfield, /<points\b/);
  assert.match(starfield, /pointsMaterial/);
  assert.match(starfield, /THREE\.AdditiveBlending/);
  assert.match(starfield, /depthWrite=\{false\}/);
  assert.match(starfield, /toneMapped=\{false\}/);
  // seeded field, no Math.random, no texture loading
  assert.doesNotMatch(starfield, /Math\.random/);
  assert.doesNotMatch(starfield, /useTexture|TextureLoader|map=|\.load\(/);
  // tiering + reduced motion + hidden tab pause
  assert.match(starfield, /const count = lowTier \? 300 : 840/);
  assert.match(starfield, /if \(world\.reduced \|\| document\.hidden \|\| !points\.current\) return/);
});

test("Scene mounts Starfield and keeps Bloom restrained", () => {
  assert.match(scene, /import \{ Starfield \} from "\.\/Starfield"/);
  assert.match(scene, /<Starfield theme=\{theme\} lite=\{lite\} \/>/);

  const bloom = scene.match(/<Bloom[\s\S]*?\/>/);
  assert.ok(bloom, "Bloom element missing from Scene.tsx");
  const threshold = bloom[0].match(/luminanceThreshold=\{([\d.]+)\}/);
  const intensity = bloom[0].match(/intensity=\{([^}]+)\}/);
  assert.ok(threshold, "Bloom luminanceThreshold missing");
  assert.ok(intensity, "Bloom intensity missing");
  assert.ok(Number(threshold[1]) >= 0.9, `Bloom threshold too low: ${threshold[1]}`);
  const values = [...intensity[1].matchAll(/([\d.]+)/g)].map((m) => Number(m[1]));
  assert.ok(values.length > 0, "Bloom intensity has no numeric values");
  for (const value of values) {
    assert.ok(value <= 0.3, `Bloom intensity too high: ${value}`);
  }
  // bloom stays off on lite tier and under reduced motion
  assert.match(scene, /\{!lite && !world\.reduced && <Effects theme=\{theme\} \/>\}/);
});

/* ---------------------------------------------------------------- *
 *  4. Accessibility / motion polish
 * ---------------------------------------------------------------- */

test("layout ships a skip link and a focusable main landmark", () => {
  assert.match(layout, /<a href="#main" className="skip-link">/);
  assert.match(layout, /<main id="main" tabIndex=\{-1\}/);
  assert.match(css, /\.skip-link\s*\{[\s\S]*?transform:\s*translateY\(-200%\)/);
  assert.match(css, /\.skip-link:focus-visible\s*\{[\s\S]*?transform:\s*translateY\(0\)/);
});

test("the native cursor is kept and the custom cursor is only an accompaniment", () => {
  assert.doesNotMatch(css, /cursor:\s*none/);
  assert.match(css, /\.cursor-layer\s*\{[^}]*pointer-events:\s*none/);
  assert.match(cursor, /The native cursor stays visible; this layer never replaces it/);
  assert.match(cursor, /if \(world\.reduced\) return/);
});

test("the preloader is skippable, short and failsafe-guarded", () => {
  // skippable on any key or pointer press while visible
  assert.match(preloader, /addEventListener\("keydown", finish\)/);
  assert.match(preloader, /addEventListener\("pointerdown", finish\)/);
  assert.match(preloader, /function finish\(\)/);
  assert.match(preloader, /window\.setTimeout\(finish,\s*\d+\)/);
  // reduced motion and dom mode skip the curtain entirely
  assert.match(preloader, /if \(world\.reduced \|\| getWorldState\(\)\.mode === "dom"\)/);

  // main timeline: exit starts at offset >= 0.6 and lasts <= 0.6 → under 1.5 s
  const exit = preloader.match(/yPercent:\s*-100,\s*duration:\s*([\d.]+)[^}]*\},\s*([\d.]+)\)/);
  assert.ok(exit, "preloader exit tween missing");
  const duration = Number(exit[1]);
  const offset = Number(exit[2]);
  assert.ok(duration > 0 && duration <= 0.6, `unexpected exit duration: ${duration}`);
  assert.ok(offset > 0 && offset <= 0.8, `unexpected exit offset: ${offset}`);
  assert.ok(offset + duration < 1.5, `preloader timeline too long: ${offset + duration}s`);

  // CSS failsafe exists so a JS failure can never lock the overlay
  assert.match(preloader, /preloader-failsafe/);
  assert.match(css, /\.preloader-failsafe\s*\{[^}]*animation:\s*curtain-failsafe/);
  assert.match(css, /@keyframes curtain-failsafe/);
});
