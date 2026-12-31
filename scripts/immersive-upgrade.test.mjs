/**
 * Source-level guards for the immersive upgrade guided by the fetched
 * `awwwards-web-design` skill (owenisas/awwwards-web-design via skills.sh).
 *
 *   npm test   (runs with the rest of scripts/*.test.mjs)
 *
 * Deterministic, no network and no browser: every check reads the shipped
 * source relative to this file's URL.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const fontsCss = read("src/app/fonts.css");
const css = read("src/app/globals.css");
const layout = read("src/app/layout.tsx");
const domWorld = read("src/components/world/DomWorld.tsx");
const starfield = read("src/components/world/Starfield.tsx");
const scene = read("src/components/world/Scene.tsx");
const preloader = read("src/components/fx/Preloader.tsx");
const cursor = read("src/components/fx/Cursor.tsx");
const home = read("src/components/pages/HomeContent.tsx");

/** Every text source file under src/, for repo-wide reference guards. */
function* sourceFiles(dir = "src") {
  const root = fileURLToPath(new URL(`../${dir}`, import.meta.url));
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) yield* sourceFiles(rel);
    else if (/\.(tsx?|css|mjs|js)$/.test(entry.name)) yield rel;
  }
}

/* ---------------------------------------------------------------- *
 *  1. Typography: the mandated Fontsource type system
 * ---------------------------------------------------------------- */

test("fonts.css imports the four mandated Fontsource families", () => {
  // display + text + labels + accent, all self-hosted through Fontsource
  assert.match(fontsCss, /@import "@fontsource-variable\/bricolage-grotesque\/opsz\.css";/);
  assert.match(fontsCss, /@import "@fontsource-variable\/geist";/);
  assert.match(fontsCss, /@fontsource-variable\/geist-mono/);
  assert.match(fontsCss, /@import "@fontsource\/instrument-serif\/400\.css";/);
  assert.match(fontsCss, /@import "@fontsource\/instrument-serif\/400-italic\.css";/);
});

test("the Bricolage Grotesque and Instrument Serif Fontsource packages are not regressed", () => {
  assert.match(fontsCss, /@fontsource-variable\/bricolage-grotesque/);
  assert.match(fontsCss, /@fontsource\/instrument-serif/);
  assert.match(fontsCss, /Bricolage Grotesque Variable/);
  assert.match(fontsCss, /Instrument Serif/);
  // Geist + Geist Mono remain the bundled body/data faces.
  assert.match(fontsCss, /@fontsource-variable\/geist"/);
  assert.match(fontsCss, /@fontsource-variable\/geist-mono"/);
});

test("theme tokens point display at Bricolage Grotesque and serif at Instrument Serif", () => {
  const display = css.match(/--font-display:\s*([^;]+);/);
  const serif = css.match(/--font-serif:\s*([^;]+);/);
  assert.ok(display, "--font-display token missing");
  assert.ok(serif, "--font-serif token missing");
  assert.match(display[1], /"Bricolage Grotesque Variable"/);
  assert.match(serif[1], /"Instrument Serif"/);
});

test("no Pally or Sentient self-hosted font references remain anywhere in src/", () => {
  for (const file of sourceFiles()) {
    const source = read(file);
    assert.doesNotMatch(source, /\/fonts\/(pally|sentient)/, `${file} still references /fonts/`);
  }
  assert.doesNotMatch(fontsCss, /@font-face/);
  assert.doesNotMatch(css, /"Pally"|"Sentient"/);
});

test("layout.tsx has no pally preload (Fontsource files are hashed)", () => {
  assert.doesNotMatch(layout, /pally-700\.woff2/);
  assert.doesNotMatch(layout, /href="\/fonts\//);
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

/* ---------------------------------------------------------------- *
 *  5. Space-UI rewrite (HomeContent + the appended globals.css
 *     sections) — guards added with the `design-taste-frontend`
 *     pass, 2026-12-31
 * ---------------------------------------------------------------- */

test("HomeContent keeps the 00–05 chapter contract with #contact on chapter 05 only", () => {
  // the mission-log dressing is really there
  assert.match(home, /orbit-stage/);
  assert.match(home, /hud-frame/);
  // chapter ids and order are unchanged — the camera spline and the
  // cross-route CTA contract both depend on this exact sequence
  const chapters = [...home.matchAll(/<Chapter index=\{(\d)\} id="([^"]+)"/g)].map((m) => m[2]);
  assert.deepEqual(chapters, ["origin", "problem", "solution", "ecosystem", "ai-core", "contact"]);
  // #contact must exist exactly once (chapter 05) so the navbar CTA has one target
  assert.equal([...home.matchAll(/id="contact"/g)].length, 1);
});

test("the last reduce block in globals.css is still the DomWorld one", () => {
  // the space-UI rewrite appended no reduce block of its own: its static
  // pose is the base style, so the file's reduced-motion story is unchanged
  const start = css.lastIndexOf("@media (prefers-reduced-motion: reduce)");
  const lastReduce = css.slice(start, css.indexOf("\n}", start));
  assert.match(lastReduce, /\.dom-world__stars/);
  assert.match(lastReduce, /\.dom-world__meteor/);
  const appended = css.slice(css.indexOf("space UI — home rewrite"));
  assert.doesNotMatch(appended, /@media \(prefers-reduced-motion: reduce\)/);
});

test("space-UI motion is opt-in: outside no-preference only the opacity-only hud-dot blinks", () => {
  const ui = css.slice(css.indexOf("space UI — home rewrite"));
  assert.ok(ui.includes("space UI — sub-pages"), "both space-UI sections must be present");

  // strip the no-preference blocks (they close at column 0) and audit the rest
  const outside = ui.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, "");
  const names = [...outside.matchAll(/animation:\s*([a-z-]+)/g)].map((m) => m[1]);
  assert.deepEqual(names, [], "every space-UI animation must live inside a no-preference block");
});

/* ---------------------------------------------------------------- *
 *  6. Live 3D interaction pass (2026-12-31, guided by `web-3d`) —
 *     footer regression, reusable LiveObject module, main-world
 *     raycast interaction, placements, CSS opt-in
 * ---------------------------------------------------------------- */

test("the footer wordmark wrapper no longer carries hud-frame (stray quarter-circle removed)", () => {
  const footer = read("src/components/Footer.tsx");
  assert.doesNotMatch(footer, /hud-frame/, "Footer must not use hud-frame (it floated a stray bracket above the wordmark)");
  assert.match(footer, /mt-16 overflow-hidden/);
  assert.match(footer, /LoBot/);
});

test("live-object module files exist and the wrapper gates WebGL with a DOM fallback", () => {
  for (const file of [
    "src/lib/live-object.ts",
    "src/components/live/LiveObject.tsx",
    "src/components/live/LiveObjectScene.tsx",
    "src/components/live/LiveObjectDom.tsx",
  ]) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${file} missing`);
  }
  const wrapper = read("src/components/live/LiveObject.tsx");
  // WebGL scene is lazy + gated on world mode / reduced motion / error boundary
  assert.match(wrapper, /import\("\.\/LiveObjectScene"\)/);
  assert.match(wrapper, /import \{ LiveObjectDom \} from "\.\/LiveObjectDom"/);
  assert.match(wrapper, /mode === "webgl" \|\| mode === "lite"/);
  assert.match(wrapper, /!reduced/);
  assert.match(wrapper, /IntersectionObserver/);
  assert.match(wrapper, /onFail/);
  assert.match(wrapper, /variant\?: LiveVariant/);
  assert.match(wrapper, /aria-live="polite"/);
  // keyboard + pointer drag/pulse on the focusable stage, real buttons
  assert.match(wrapper, /"ArrowLeft"/);
  assert.match(wrapper, /case "Enter"/);
  assert.match(wrapper, /triggerPulse\(\)/);
  assert.match(wrapper, /beginDrag\(\)/);
  assert.match(wrapper, /resetLiveObject\(\)/);
});

test("live-object scene uses R3F pointer handlers + GSAP and disposes geometry", () => {
  const scene = read("src/components/live/LiveObjectScene.tsx");
  assert.match(scene, /userData=\{\{ interactive: true, pieceId:/);
  assert.match(scene, /onPointerOver=/);
  assert.match(scene, /setHover\(/);
  assert.match(scene, /useFrame\(/);
  assert.match(scene, /gsap\./);
  assert.match(scene, /stepLiveObject\(/);
  assert.match(scene, /\.dispose\(\)/);
  // lite tier reduces cost
  assert.match(scene, /dpr=\{lite \? 0\.6 : \[1, 1\.6\]\}/);
  assert.match(scene, /powerPreference: lite \? "low-power" : "high-performance"/);
});

test("live-object DOM fallback shares the store and keeps the native cursor", () => {
  const dom = read("src/components/live/LiveObjectDom.tsx");
  assert.match(dom, /data-live-piece/);
  assert.match(dom, /addEventListener\("pointermove"/);
  assert.match(dom, /setHover\(/);
  assert.match(dom, /stepLiveObject\(/);
  assert.match(dom, /gsap\./);
  assert.match(dom, /requestAnimationFrame/);
  assert.doesNotMatch(css, /cursor:\s*none/);
});

test("world store and main-world scene expose interactive raycast hover + pulse", () => {
  const worldSrc = read("src/lib/world.ts");
  assert.match(worldSrc, /\bpulse: number/);
  assert.match(worldSrc, /\bhover: number/);
  assert.match(worldSrc, /interactTarget/);
  assert.match(worldSrc, /export function interactPulse/);

  assert.match(scene, /new THREE\.Raycaster\(\)/);
  assert.match(scene, /userData\.interactive/);
  assert.match(scene, /world\.interactTarget/);
  assert.match(scene, /world\.hover = damp/);
  assert.match(scene, /gsap\.to\(world/);
  assert.match(scene, /InteractionRig/);

  // zones tag meshes interactive so the rig has something to hit
  for (const zone of ["Origin", "Lattice", "Monolith", "Neural", "Portal"]) {
    const src = read(`src/components/world/zones/${zone}.tsx`);
    assert.match(src, /userData=\{\{ interactive: true/, `${zone} has no interactive mesh`);
    assert.match(src, /world\.pulse/, `${zone} does not react to pulse`);
  }

  // DomWorld mirrors drag / hover / tap
  assert.match(domWorld, /addEventListener\("pointerdown"/);
  assert.match(domWorld, /addEventListener\("pointermove"/);
  assert.match(domWorld, /addEventListener\("pointerup"/);
  assert.match(domWorld, /quickTo\(/);
  assert.match(domWorld, /world\.pulse = 1/);
  assert.match(domWorld, /world\.dragSpinX/);
});

test("DomWorld publishes interactTarget and decays drag inertia like the store", () => {
  // the CSS-3D no-acceleration world honours the same interaction contract
  // as the WebGL tier: an interact target for the hover/hover-charge machinery
  assert.match(domWorld, /world\.interactTarget = overRig \? "dom-rig" : null/);
  assert.match(domWorld, /world\.interactTarget = null/);
  // and the same release-inertia curve as stepLiveObject (exponential decay)
  assert.match(domWorld, /Math\.exp\(-2\.6 \* dt\)/);
  assert.match(domWorld, /const decay = Math\.exp/);
  // grab/grabbing cursor affordance in the live CSS sections
  assert.match(css, /\.live-object[^\{]*\{[^}]*cursor:\s*grab/);
  assert.match(css, /cursor:\s*grabbing/);
});

test("the product live stage is full-bleed, not a boxed mission-control card", () => {
  const product = read("src/components/pages/ProductContent.tsx");
  // full-bleed stage markers around the Signal Horizon object + its hotspots
  assert.match(product, /h-\[70vh\] min-h-\[520px\] w-full/);
  assert.match(product, /<LiveObject[\s\S]{0,120}variant="horizon"/);
  assert.match(product, /hotspots=\{\[/);
  // floating HUD chrome composes over the object (never a frame around it)
  assert.match(product, /hud-strip pointer-events-none absolute/);
  assert.match(product, /04 \/ live core/);
  // the live section itself is unboxed: between the stage opening and the
  // object there is only the transparent positioning wrapper — no hud-frame
  // card wraps the 70vh stage the way the old mission-control widget did
  const stage = product.slice(product.indexOf("h-[70vh]"), product.indexOf("<LiveObject"));
  assert.doesNotMatch(stage, /hud-frame/);
  assert.match(stage, /absolute inset-0/);
});

test("light-mode live CSS ships deep-teal --lo-* overrides and a self-sufficient backdrop", () => {
  // light mode overrides the pale default tints with deep teals so the
  // object stays visible on a light page
  assert.match(css, /--lo-primary:\s*#0d9488/);
  assert.match(css, /--lo-glow:\s*#2dd4bf/);
  assert.match(css, /--lo-core:\s*#115e59/);
  assert.match(css, /--lo-core-hi:\s*#0f766e/);
  // the object is self-sufficient: its own radial backdrop, not a hero sizing hack
  assert.match(css, /\.live-object\s*\{[^}]*radial-gradient/);
  // the deleted boxed-hero sizing helper stays deleted
  assert.doesNotMatch(css, /\.live-object--hero/);
});

test("LiveObject placements: unboxed hero Signal Horizon + hotspots, product horizon stage", () => {
  const product = read("src/components/pages/ProductContent.tsx");
  assert.match(home, /import \{ LiveObject \} from "\.\.\/live\/LiveObject"/);
  assert.match(home, /<ForecastTerminal \/>/);
  // the hero mounts the Signal Horizon unboxed inside .hero-horizon with the
  // four market-signal hotspots (pieces 2–5) and keeps its telemetry strip
  assert.match(home, /hero-horizon/);
  assert.match(home, /<LiveObject[\s\S]{0,120}variant="horizon"/);
  assert.match(home, /hotspots=\{\[/);
  for (const piece of [2, 3, 4, 5]) {
    assert.match(home, new RegExp(`piece: ${piece}\\b`), `hero is missing hotspot piece ${piece}`);
  }
  assert.match(home, /hero-livecore/);
  // unboxed: the hero LiveObject is not wrapped in a hud-frame glass card
  const heroStage = home.slice(home.indexOf("hero-horizon"), home.indexOf("hero-livecore"));
  assert.doesNotMatch(heroStage, /hud-frame/);
  assert.doesNotMatch(home, /hero-reticle/);
  // product keeps the horizon stage alongside the mind map + forecast chart
  assert.match(product, /import \{ LiveObject \} from "\.\.\/live\/LiveObject"/);
  assert.match(product, /<LiveObject[\s\S]{0,120}variant="horizon"/);
  assert.match(product, /hotspots=\{\[/);
  assert.match(product, /<CoreProblemMap/);
  assert.match(product, /<ScenarioChart/);
});

test("appended live-object CSS sections are present and remain motion-opt-in", () => {
  assert.match(css, /space UI — live object/);
  assert.match(css, /space UI — live integration/);
  // the hero sizing helper is gone with the boxed widget; the live object is
  // self-sufficient (own radial backdrop) and the hero is composed with the
  // decorative reticle + telemetry strip instead
  assert.doesNotMatch(css, /\.live-object--hero/);
  assert.match(css, /\.live-object\s*\{[\s\S]{0,700}?radial-gradient/);
  assert.match(css, /\.hero-reticle\s*\{/);
  assert.match(css, /\.hero-livecore\s*\{/);
  // no new reduce block anywhere after the DomWorld one, and both new
  // sections declare no top-level animation (motion lives in the JS loop)
  const appended = css.slice(css.indexOf("space UI — home rewrite"));
  assert.doesNotMatch(appended, /@media \(prefers-reduced-motion: reduce\)/);
  const liveOnly = css.slice(
    css.indexOf("space UI — live object"),
    css.indexOf("space UI — live integration"),
  );
  const outside = liveOnly.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, "");
  assert.deepEqual([...outside.matchAll(/animation:\s*([a-z-]+)/g)].map((m) => m[1]), []);
});

/* ---------------------------------------------------------------- *
 *  7. Signal Horizon + 3D-anchored hotspots (2026-12-31, guided by
 *     `immersive-3d-web` / Vast-Haven-1 casebook) and the
 *     floating/tethered whole-UI rewrite
 * ---------------------------------------------------------------- */

test("LiveObject accepts hotspots and renders accessible floating markers", () => {
  const wrapper = read("src/components/live/LiveObject.tsx");
  assert.match(wrapper, /export type LiveHotspot/);
  assert.match(wrapper, /hotspots\?: LiveHotspot\[\]/);
  assert.match(wrapper, /import \{ getLiveAnchor, resetLiveAnchors \} from "@\/lib\/live-anchors"/);
  // marker buttons are real controls with expanded/controls state
  assert.match(wrapper, /className="live-hotspot__marker"/);
  assert.match(wrapper, /aria-expanded=\{open\}/);
  assert.match(wrapper, /aria-controls=\{panelId\}/);
  assert.match(wrapper, /focusLivePiece\(hotspot\.piece\)/);
  assert.match(wrapper, /aria-label=\{hotspot\.sub \?/);
  // dragging publishes data-dragging so chrome can step back
  assert.match(wrapper, /data-dragging=\{snapshot\.dragging \? "true" : "false"\}/);
  // callouts clip-open through GSAP and stay static under reduced motion
  assert.match(wrapper, /clipPath: open \? "inset\(0% 0% 0% 0%\)"/);
  assert.match(wrapper, /if \(world\.reduced\) \{\s*gsap\.set\(panel, \{[\s\S]{0,140}clipPath/);
});

test("3D-anchored hotspots: scene projects anchors, DOM fallback projects rig points", () => {
  assert.ok(existsSync(new URL("../src/lib/live-anchors.ts", import.meta.url)), "src/lib/live-anchors.ts missing");
  const anchors = read("src/lib/live-anchors.ts");
  assert.match(anchors, /export const liveAnchors/);
  assert.match(anchors, /export function writeLiveAnchor/);
  assert.match(anchors, /export function projectRigPoint/);
  assert.match(anchors, /export function writeStageAnchorFromPixels/);

  const liveScene = read("src/components/live/LiveObjectScene.tsx");
  assert.match(liveScene, /import \{ writeLiveAnchor \} from "@\/lib\/live-anchors"/);
  assert.match(liveScene, /function SignalHorizon/);
  assert.match(liveScene, /function projectAnchors/);
  assert.match(liveScene, /\.project\(camera\)/);
  assert.match(liveScene, /projectAnchors\(/);
  assert.match(liveScene, /variant === "horizon" \|\| variant === "nebula"/);

  const liveDom = read("src/components/live/LiveObjectDom.tsx");
  assert.match(liveDom, /projectRigPoint/);
  assert.match(liveDom, /writeStageAnchorFromPixels/);
  assert.match(liveDom, /DOM_SIGNAL_NODES/);
  assert.match(liveDom, /live-object__signal-curves/);
});

test("home chapters 01–05 and sub-pages carry the floating/tethered rewrite", () => {
  const chapters = home.slice(home.indexOf('id="problem"'));
  assert.match(chapters, /tether rail/);
  assert.match(chapters, /hud-strip/);
  assert.ok((chapters.match(/<Parallax/g) ?? []).length >= 5, "chapters 01–05 should float on Parallax layers");

  const about = read("src/components/pages/AboutContent.tsx");
  assert.match(about, /archive-lattice/);
  assert.match(about, /archive tether/);
  assert.match(about, /<Parallax/);
  const careers = read("src/components/pages/CareersContent.tsx");
  assert.match(careers, /<Parallax/);
  assert.match(careers, /portal-rings/);
  const policy = read("src/components/pages/PolicyContent.tsx");
  assert.match(policy, /<Parallax/);
  const blog = read("src/components/pages/BlogContent.tsx");
  assert.match(blog, /<Parallax/);
  const notFound = read("src/app/not-found.tsx");
  assert.match(notFound, /<Parallax/);
  assert.match(notFound, /signal 404 · lost/);
  const footer = read("src/components/Footer.tsx");
  assert.match(footer, /end of transmission/);
});

test("globals.css appends the horizon stage section and hotspot chrome", () => {
  assert.match(css, /space UI — horizon stage/);
  const horizon = css.slice(css.indexOf("space UI — horizon stage"));
  assert.match(horizon, /\.hero-horizon\s*\{[\s\S]{0,120}pointer-events:\s*auto/);
  assert.match(horizon, /\.hero-horizon \.live-object__canvas[\s\S]{0,300}mask-image/);
  assert.match(horizon, /@media \(max-width: 1023px\)/);
  assert.match(horizon, /\.hero-horizon \.live-object__controls/);
  assert.doesNotMatch(horizon, /animation:/);
  // hotspot chrome, drag step-back and the ping keyframes live in the
  // live-object / live interaction coherence sections
  assert.match(css, /space UI — live interaction coherence/);
  assert.match(css, /\.live-object\[data-dragging="true"\] \.live-object__hotspots/);
  assert.match(css, /\.live-hotspot__marker/);
  assert.match(css, /@keyframes live-hotspot-ping/);
});

/* ---------------------------------------------------------------- *
 *  8. Interactive-foreground pass (2026-12-31, guided by the
 *     awwwards-web-design `webgl-3d.md` law): the fixed world is a
 *     pointer-interactive foreground — pointer contract, drag-orbit
 *     camera slot, zone anchor projection, zone instruments,
 *     lightened scrims
 * ---------------------------------------------------------------- */

test("the WebGL stage is the one interactive surface of the fixed world and never hijacks scroll", () => {
  const canvas = read("src/components/world/WorldCanvas.tsx");
  // the stage layer opts the canvas back into pointer events…
  assert.match(canvas, /world-stage__webgl absolute inset-0" style=\{\{ pointerEvents: "auto" \}\}/);
  // …while the stage root, the CSS-3D backdrop and the reading scrims stay inert
  assert.match(canvas, /pointer-events-none fixed inset-0 z-0/);
  assert.match(read("src/components/world/ReadingLayer.tsx"), /pointer-events: none/);
  // vertical scroll always wins on touch: pan-y on the canvas
  assert.match(scene, /touchAction: "pan-y"/);
  // dragging the world locks text selection only after the click slop
  assert.match(scene, /classList\.add\("world-dragging"\)/);
  assert.match(css, /html\.world-dragging,\s*\nhtml\.world-dragging body \{[^}]*user-select:\s*none/s);
});

test("drag-orbit lives in the shared world store and both rigs compose it", () => {
  const worldSrc = read("src/lib/world.ts");
  assert.match(worldSrc, /orbitX: number/);
  assert.match(worldSrc, /orbitY: number/);
  assert.match(worldSrc, /orbitVX: number/);
  assert.match(worldSrc, /orbitHold: boolean/);
  assert.match(worldSrc, /export const MAX_ORBIT_PITCH = 0\.5/);
  assert.match(worldSrc, /export function resetOrbit/);

  // WebGL: the rig composes a spherical offset around the spline look-at
  const rig = read("src/components/world/CameraRig.tsx");
  assert.match(rig, /MAX_ORBIT_PITCH/);
  assert.match(rig, /ORBIT_SPHERICAL\.theta \+= orbitXs\.current/);
  assert.match(rig, /ORBIT_SPHERICAL\.phi = THREE\.MathUtils\.clamp/);
  assert.match(rig, /const decay = Math\.exp\(-2\.6 \* dt\)/);

  // DOM fallback: same store, same constants, one ticker applier so
  // resetOrbit() eases the CSS rig back too
  assert.match(domWorld, /import \{ MAX_ORBIT_PITCH, resetOrbit, world \} from "@\/lib\/world"/);
  assert.match(domWorld, /world\.orbitX = clampOrbitX\(world\.orbitX \+ dyaw\)/);
  assert.match(domWorld, /world\.orbitY = clampOrbitY\(world\.orbitY \+ dpitch\)/);
  assert.match(domWorld, /const orbitSync = \(\) => \{/);
  assert.match(domWorld, /gsap\.ticker\.add\(orbitSync\)/);
});

test("zone anchors: projected per frame in WebGL, read from DOM-node rects in the fallback", () => {
  assert.ok(existsSync(new URL("../src/lib/world-anchors.ts", import.meta.url)), "src/lib/world-anchors.ts missing");
  const anchors = read("src/lib/world-anchors.ts");
  assert.match(anchors, /export function writeWorldZoneAnchor/);
  assert.match(anchors, /export function focusWorldZone/);
  assert.match(anchors, /export function clearWorldZoneFocus/);
  assert.match(anchors, /export function worldZoneFocus/);
  assert.match(anchors, /export function resetWorldZoneAnchors/);

  // WebGL writer: Vector3.project(camera) + behind-camera detection
  assert.match(scene, /function ZoneAnchorRig/);
  assert.match(scene, /point\.current\.project\(camera\)/);
  assert.match(scene, /writeWorldZoneAnchor\(i, cx, cy, scale, opacity/);
  assert.match(scene, /\(\) => resetWorldZoneAnchors\(\)/);

  // DOM writer: real .dom-node--0..5 rects normalized to the viewport,
  // a 300 ms interval under reduced motion instead of the rAF loop
  assert.match(domWorld, /querySelectorAll<HTMLElement>\("\.dom-node"\)/);
  assert.match(domWorld, /nodes\[i\]\.getBoundingClientRect\(\)/);
  assert.match(domWorld, /writeWorldZoneAnchor\(i, nx, ny/);
  assert.match(domWorld, /setInterval\(refresh, 300\)/);
  // tap hit-testing focuses a zone (the DOM twin of the mesh raycast)
  assert.match(domWorld, /focusWorldZone\(zone\)/);
  assert.match(domWorld, /clearWorldZoneFocus\(\)/);
});

test("ZoneInstruments: rAF ref writes (no per-frame setState), real buttons, orbit-reset chip", () => {
  assert.ok(
    existsSync(new URL("../src/components/world/ZoneInstruments.tsx", import.meta.url)),
    "src/components/world/ZoneInstruments.tsx missing",
  );
  const instruments = read("src/components/world/ZoneInstruments.tsx");
  assert.match(instruments, /export function ZoneInstruments/);
  assert.match(instruments, /export function ZoneTag/);
  // fixed, pointer-transparent layer above the copy edge; the buttons opt in
  assert.match(instruments, /pointer-events-none fixed inset-0 z-30/);
  assert.match(instruments, /pointer-events-auto group/);
  // each zone is a real toggle control on the shared focus store
  assert.match(instruments, /aria-pressed=\{active\}/);
  assert.match(instruments, /focusWorldZone\(index\)/);
  assert.match(instruments, /clearWorldZoneFocus\(\)/);
  // the orbit-reset chip appears past 0.02 rad and calls resetOrbit()
  assert.match(instruments, /const resetLabel = t\.product\.problem\.mapReset/);
  assert.match(instruments, /Math\.abs\(world\.orbitX\) > 0\.02 \|\| Math\.abs\(world\.orbitY\) > 0\.02/);
  assert.match(instruments, /onClick=\{\(\) => resetOrbit\(\)\}/);

  // the per-frame loop writes styles/transforms straight to refs; the only
  // setState inside the loop is the guarded discrete focus mirror
  const tickStart = instruments.indexOf("const tick = () => {");
  const tickEnd = instruments.indexOf("raf = requestAnimationFrame(tick);");
  assert.ok(tickStart > -1 && tickEnd > tickStart, "rAF tick loop missing");
  const tickBody = instruments.slice(tickStart, tickEnd);
  assert.match(tickBody, /el\.style\.transform = `translate3d\(/);
  assert.match(tickBody, /el\.dataset\.visible = state/);
  assert.equal([...tickBody.matchAll(/setFocused/g)].length, 1, "the tick loop must not setState per frame");
  assert.match(tickBody, /zf !== focusSeen\.current/);

  // home mounts the full six-zone layer, small screens excepted
  assert.match(home, /<ZoneInstruments labels=\{zoneLabels\} className="hidden sm:block" \/>/);
});

test("the interactive-foreground CSS section exists and the scrims stay lightened", () => {
  assert.match(css, /world — interactive foreground/);
  const section = css.slice(css.indexOf("world — interactive foreground"));
  assert.match(section, /\.world-stage__webgl \{[^}]*pointer-events:\s*auto/);
  assert.match(section, /\.world-zone-instrument \{[^}]*touch-action:\s*pan-y/s);
  assert.match(section, /\.world-zone-instrument:focus-visible/);
  assert.match(section, /\.world-zone-instrument\[data-visible="false"\] \{[^}]*pointer-events:\s*none/s);

  // lightened scrim alphas (the world reads as foreground depth; the
  // test-pinned gradient stops survive)
  assert.match(css, /rgb\(var\(--page-rgb\) \/ 0\.18\) 46%/);
  assert.match(css, /rgb\(var\(--page-rgb\) \/ 0\.5\) 32%/);
  assert.match(css, /rgb\(var\(--page-rgb\) \/ 0\.14\) 58%/);
  assert.match(css, /rgb\(var\(--page-rgb\) \/ 0\.5\) 0%, transparent 6%/);

  // no new reduce block appended (the existing motion audits still guard this)
  const appended = css.slice(css.indexOf("space UI — home rewrite"));
  assert.doesNotMatch(appended, /@media \(prefers-reduced-motion: reduce\)/);
});

/* ---------------------------------------------------------------- *
 *  9. Foreground universe + interactive 3D text boxes
 *     (2026-12-31, guided by the IGC "HTML and WebGL Integration"
 *     research): both the transparent 3D universe and the DOM text
 *     boxes sit in the foreground and both are interactive
 * ---------------------------------------------------------------- */

test("foreground universe: z-20 inert layer over main, ReadingLayer underlay, transparent canvas", () => {
  const canvas = read("src/components/world/WorldCanvas.tsx");
  // foreground universe layer above main, inert, with DomWorld + WebGL stage
  assert.match(canvas, /className="world-foreground pointer-events-none fixed inset-0 z-20"/);
  const fgStart = canvas.indexOf("world-foreground pointer-events-none");
  const fgEnd = canvas.indexOf("Low layer", fgStart);
  assert.ok(fgStart > -1 && fgEnd > fgStart, "foreground universe layer missing");
  const fg = canvas.slice(fgStart, fgEnd);
  assert.match(fg, /<DomWorld active=\{mode === "dom"\} zone=\{zone\} \/>/);
  assert.match(fg, /<Scene key=\{mode\}/);
  assert.doesNotMatch(fg, /<ReadingLayer/, "ReadingLayer must not live inside the foreground layer");
  // the scrims are their own low z-0 underlay behind main
  assert.match(canvas, /className="pointer-events-none fixed inset-0 z-0"/);
  assert.match(canvas.slice(fgEnd), /<ReadingLayer \/>/);

  // transparent WebGL canvas: alpha true, clear alpha 0, no scene background
  assert.match(scene, /alpha:\s*true/);
  assert.match(scene, /gl\.setClearColor\(0x000000,\s*0\)/);
  // no scene-background element (comments explaining its removal are stripped first)
  assert.doesNotMatch(scene.replace(/\/\*[\s\S]*?\*\//g, ""), /<color attach="background"/);
  // canvas is pointer-transparent (window-level rigs handle input) and never hijacks scroll
  assert.match(scene, /style=\{\{ touchAction: "pan-y", pointerEvents: "none" \}\}/);
});

test("FloatPanel: interactive CSS-3D text boxes with gating and page placements", () => {
  assert.ok(existsSync(new URL("../src/components/fx/FloatPanel.tsx", import.meta.url)), "FloatPanel.tsx missing");
  const fp = read("src/components/fx/FloatPanel.tsx");
  // root opts out of world drag so text selection stays native; surface carries the transform hooks
  assert.match(fp, /data-no-world-drag/);
  assert.match(fp, /data-fp-panel="true"/);
  assert.match(fp, /data-fp-surface="true"/);
  // GSAP quickTo writes CSS custom properties straight to the surface (no per-move React state)
  assert.match(fp, /gsap\.quickTo/);
  assert.match(fp, /--fp-rx/);
  assert.match(fp, /--fp-ry/);
  assert.match(fp, /--fp-z/);
  assert.match(fp, /--fp-mx/);
  assert.match(fp, /--fp-my/);
  // tilt is fine-pointer only and disabled under reduced motion / world.reduced
  assert.match(fp, /\(hover: hover\) and \(pointer: fine\)/);
  assert.match(fp, /\(prefers-reduced-motion: reduce\)/);
  assert.match(fp, /!world\.reduced/);

  // applied across the home hero/chapters and every sub-page surface
  for (const file of [
    "src/components/pages/HomeContent.tsx",
    "src/components/pages/ProductContent.tsx",
    "src/components/pages/AboutContent.tsx",
    "src/components/pages/CareersContent.tsx",
    "src/components/pages/PolicyContent.tsx",
    "src/components/pages/BlogContent.tsx",
    "src/components/Footer.tsx",
    "src/app/not-found.tsx",
  ]) {
    const src = read(file);
    assert.match(src, /import \{ FloatPanel \} from/, `${file} must import FloatPanel`);
    assert.match(src, /<FloatPanel/, `${file} must render a FloatPanel`);
  }
  // hero copy is a real interactive panel (opts pointer events back in so text is selectable)
  assert.match(home, /<FloatPanel[\s\S]{0,200}wrapperClassName="pointer-events-auto w-full max-w-2xl/);

  // un-wrapped invariants: the product 70vh LiveObject stage stays unboxed,
  // and the CoreProblemMap / ApplicantsExplorer internals are untouched
  const product = read("src/components/pages/ProductContent.tsx");
  const stageStart = product.indexOf("horizon-stage relative h-[70vh] min-h-[520px] w-full");
  const stageEnd = product.indexOf("<LiveObject", stageStart);
  assert.ok(stageStart > -1 && stageEnd > stageStart, "product 70vh horizon stage missing");
  assert.doesNotMatch(product.slice(stageStart, stageEnd), /FloatPanel/);
  for (const file of [
    "src/components/product/CoreProblemMap.tsx",
    "src/components/product/CoreProblemScene.tsx",
    "src/components/policy/ApplicantsExplorer.tsx",
    "src/components/policy/RoleMindMap.tsx",
  ]) {
    assert.doesNotMatch(read(file), /FloatPanel/, `${file} internals must stay un-wrapped`);
  }
  // flagship marquee strip left un-wrapped
  assert.match(home, /<Marquee items=\{TECH\} \/>/);
});

test("foreground universe CSS: inert subtree, hover crosshair, panel surface, motion audit", () => {
  assert.match(css, /world — foreground universe/);
  assert.match(css, /world — foreground coherence/);
  const fg = css.slice(css.indexOf("world — foreground universe"));
  // stacking + inert contract
  assert.match(fg, /\.world-foreground\s*\{[\s\S]{0,160}?z-index:\s*20/);
  assert.match(fg, /\.world-foreground\s*\{[\s\S]{0,200}?pointer-events:\s*none !important/);
  assert.match(fg, /\.world-foreground \.world-stage__webgl \*[\s\S]{0,80}pointer-events:\s*none !important/);
  // old desktop right-shift/mask cancelled and opacity caps pinned
  assert.match(fg, /\.world-stage__webgl\s*\{[\s\S]{0,260}?transform:\s*none/);
  assert.match(fg, /\.world-stage__webgl\s*\{[\s\S]{0,320}?mask-image:\s*none/);
  assert.match(fg, /\.world-stage__webgl\s*\{[\s\S]{0,420}?opacity:\s*0\.9/);
  assert.match(fg, /html:not\(\.dark\) \.world-stage__webgl\s*\{[^}]*opacity:\s*0\.82/);
  assert.match(fg, /\.dom-world\[data-active="false"\]\s*\{[^}]*opacity:\s*0\.42/);
  // raycast/DomWorld hover hint
  assert.match(fg, /html\[data-world-hover="1"\] body\s*\{[^}]*cursor:\s*crosshair/);
  // FloatPanel surface support + fallback
  assert.match(fg, /\[data-fp-surface\]\s*\{[\s\S]{0,120}?backdrop-filter:\s*blur\(14px\)/);
  assert.match(fg, /@supports not \(\(backdrop-filter/);
  // motion audit: no new reduce block and no top-level animations
  assert.doesNotMatch(fg, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(fg, /animation:/);
});

test("DomWorld mirrors the raycast hover hint and ignores data-no-world-drag", () => {
  assert.match(domWorld, /rootEl\.dataset\.worldHover = "1"/);
  assert.match(domWorld, /delete rootEl\.dataset\.worldHover/);
  assert.match(domWorld, /setHoverFlag\(overRig\)/);
  assert.match(
    domWorld,
    /const uiSelector = "a,button,input,select,textarea,\[role='button'\],\[data-no-world-drag\]"/,
  );
});

test("pointer store: window pointermove feeds world.px/py and UI_SELECTOR excludes panels", () => {
  const canvas = read("src/components/world/WorldCanvas.tsx");
  assert.match(canvas, /window\.addEventListener\("pointermove", onPointerMove, \{ passive: true \}\)/);
  assert.match(canvas, /world\.px = \(event\.clientX \/ window\.innerWidth\) \* 2 - 1/);
  assert.match(canvas, /world\.py = \(event\.clientY \/ window\.innerHeight\) \* 2 - 1/);
  assert.match(
    scene,
    /const UI_SELECTOR = "a,button,input,select,textarea,\[role='button'\],\[data-no-world-drag\]"/,
  );
  assert.match(scene, /target\.closest\(UI_SELECTOR\) !== null/);
  assert.match(scene, /syncWorldHover\(hovered\.current !== null\)/);
});

/* ---------------------------------------------------------------- *
 *  10. Zone ↔ section pairing pass (2026-12-31, guided by the
 *     fetched `scrollytelling-and-parallax-data-visualization`
 *     skill): the pairing engine, the three navigation click
 *     paths, the cosmetic reverse-direction highlight and the
 *     per-page registrations
 * ---------------------------------------------------------------- */

test("zone-pairing engine exists with the full API and the zero-registration data-chapter fallback", () => {
  assert.ok(
    existsSync(new URL("../src/lib/zone-pairing.ts", import.meta.url)),
    "src/lib/zone-pairing.ts missing",
  );
  const pairing = read("src/lib/zone-pairing.ts");
  for (const api of [
    "export function setZoneSectionPairings",
    "export function navigateToZoneSection",
    "export function activateZoneForSection",
    "export function clearZonePairings",
    "export function subscribeZonePairing",
    "export function resolveZoneSection",
    "export function refreshZonePairings",
    "export function getActivePairedZone",
  ]) {
    assert.ok(pairing.includes(api), `zone-pairing.ts is missing "${api}"`);
  }
  // the fallback: with no registration, zone i pairs with the
  // `[data-chapter={i}]` section — home needs zero setup
  assert.match(pairing, /querySelector<HTMLElement>\(`\[data-chapter="\$\{index\}"\]`\)/);
  // the engine observes the same visibility band ScrollRail uses
  assert.match(pairing, /rootMargin: "-45% 0px -45% 0px"/);
  // navigation is a smooth scroll via the shared Lenis handle, and
  // reduced motion skips the tween for a native instant jump
  assert.match(pairing, /scrollIntoView\(\{ block: "start" \}\)/);
  assert.match(pairing, /scrollToId\(sectionId, \{ offset: -20 \}\)/);
  // sections are rediscovered after route changes / late renders
  assert.match(pairing, /new MutationObserver\(\(\) => scheduleScan\(\)\)/);
});

test("all three zone-click paths travel to the paired section; Escape and empty clicks never scroll", () => {
  const instruments = read("src/components/world/ZoneInstruments.tsx");
  // marker click: the focus toggle stays local, so navigation must not
  // re-write it — and the reverse direction lights the paired marker
  assert.match(instruments, /navigateToZoneSection\(index, \{ focus: false \}\)/);
  assert.match(instruments, /data-paired-active=\{pairedActive \? "true" : "false"\}/);
  assert.match(instruments, /subscribeZonePairing\(\(snapshot\) =>/);
  // WebGL mesh click: the hover-raycast path and the reduced-motion
  // one-off-raycast path both navigate after focusing
  assert.match(
    scene,
    /focusWorldZone\(hoveredZone\.current\);\s*\n\s*navigateToZoneSection\(hoveredZone\.current, \{ focus: false \}\)/,
  );
  assert.match(
    scene,
    /focusWorldZone\(zone\);[\s\S]{0,200}navigateToZoneSection\(zone, \{ focus: false \}\)/,
  );
  // DOM-tier tap: the identical contract for the no-GPU world
  assert.match(domWorld, /focusWorldZone\(zone\);\s*\n\s*navigateToZoneSection\(zone, \{ focus: false \}\)/);
  // Escape (and, above, empty-space clicks) clear the camera focus only —
  // no navigation call may share the escape path
  assert.match(scene, /if \(event\.key === "Escape"\) clearWorldZoneFocus\(\);/);
  assert.match(domWorld, /if \(event\.key === "Escape"\) clearWorldZoneFocus\(\);/);
  assert.match(instruments, /if \(event\.key !== "Escape"\) return;\s*\n\s*clearWorldZoneFocus\(\);/);
});

test("every zone blends a cosmetic paired-active boost from world.zoneHighlight (never zoneFocus)", () => {
  const worldSrc = read("src/lib/world.ts");
  assert.match(worldSrc, /zoneHighlight: number/);
  assert.match(worldSrc, /zoneHighlight: -1,/);

  for (const zone of ["Origin", "Fracture", "Lattice", "Monolith", "Neural", "Portal"]) {
    const src = read(`src/components/world/zones/${zone}.tsx`);
    assert.match(src, /world\.zoneHighlight === index \? 1 : 0/, `${zone} does not read the pairing highlight`);
    assert.match(
      src,
      /paired\.current = world\.reduced \? pairedTarget : damp\(paired\.current, pairedTarget, 6, delta\)/,
      `${zone} must damp the paired boost (snap under reduced motion)`,
    );
  }
  // the test-pinned interactive mesh tags survive the highlight work
  // (Fracture carries none by design — see §6)
  for (const zone of ["Origin", "Lattice", "Monolith", "Neural", "Portal"]) {
    assert.match(
      read(`src/components/world/zones/${zone}.tsx`),
      /userData=\{\{ interactive: true/,
      `${zone} lost its interactive mesh tag`,
    );
  }

  // the engine writes only the cosmetic zoneHighlight from the observer
  // path: world.zoneFocus is never assigned in the module, and the single
  // focusWorldZone call lives inside the explicit navigateToZoneSection
  const pairing = read("src/lib/zone-pairing.ts");
  assert.doesNotMatch(pairing, /zoneFocus\s*=/);
  assert.equal([...pairing.matchAll(/focusWorldZone\(/g)].length, 1);
  assert.match(pairing, /world\.zoneHighlight = zone;/);
});

test("each sub-page registers its zone pairings with route cleanup, and every registered section id exists", () => {
  const pages = [
    ["PolicyContent.tsx", { 0: "policy-hero", 1: "employees", 2: "applicants" }],
    ["ProductContent.tsx", { 0: "product-hero", 1: "audience", 2: "features", 3: "problem", 4: "why", 5: "cta" }],
    ["AboutContent.tsx", { 0: "anthem", 1: "milestones", 2: "deliver", 3: "community", 4: "mission", 5: "culture" }],
    ["CareersContent.tsx", { 0: "believe", 1: "operate", 2: "roles", 3: "hiring", 4: "careers-hero", 5: "apply" }],
    ["BlogContent.tsx", { 0: "blog-hero", 2: "posts" }],
  ];
  for (const [file, pairs] of pages) {
    const src = read(`src/components/pages/${file}`);
    assert.match(
      src,
      /import \{ clearZonePairings, refreshZonePairings, setZoneSectionPairings \} from "@\/lib\/zone-pairing";/,
      `${file} must import the pairing API`,
    );
    for (const [zone, sectionId] of Object.entries(pairs)) {
      assert.match(
        src,
        new RegExp(`\\{ zone: ${zone}, sectionId: "${sectionId}" \\}`),
        `${file} is missing the ${zone}→${sectionId} pairing`,
      );
      assert.ok(src.includes(`id="${sectionId}"`), `${file} registers ${sectionId} but never defines it`);
    }
  }
  // the blog article view registers its own set
  const blog = read("src/components/pages/BlogContent.tsx");
  assert.match(blog, /\{ zone: 0, sectionId: "blog-article" \}/);
  assert.match(blog, /\{ zone: 4, sectionId: "references" \}/);
  assert.ok(blog.includes('id="blog-article"') && blog.includes('id="references"'));

  // chapter index == zone index: unique data-chapter values per page
  // (About's old duplicate data-chapter=5 collision stays fixed)
  const about = read("src/components/pages/AboutContent.tsx");
  const chapterIndexes = [...about.matchAll(/<Chapter index=\{(\d)\} id="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(chapterIndexes.sort(), [0, 1, 2, 3, 4, 5]);
  const careers = read("src/components/pages/CareersContent.tsx");
  const careersChapters = [...careers.matchAll(/<Chapter index=\{(\d)\} id="([^"]+)"/g)].map((m) => [
    Number(m[1]),
    m[2],
  ]);
  assert.ok(
    careersChapters.some(([i, id]) => i === 5 && id === "apply"),
    "careers #apply must stay chapter/zone 5",
  );
});

test("home needs no registration and ScrollRail carries the tether dot on the active paired chapter", () => {
  // the fallback covers chapters 00–05, so HomeContent never registers
  assert.doesNotMatch(home, /setZoneSectionPairings/, "home must pair via the data-chapter fallback, not registration");
  // the rail subscribes per route (re-arming the engine's observers after
  // a page teardown) and marks the active paired chapter with a dot
  const rail = read("src/components/fx/ScrollRail.tsx");
  assert.match(rail, /import \{ subscribeZonePairing \} from "@\/lib\/zone-pairing";/);
  assert.match(rail, /subscribeZonePairing\(\(snapshot\) =>/);
  assert.match(rail, /setPaired\(snapshot\.activeZone >= 0 \? snapshot\.activeZone : null\)/);
  assert.match(rail, /paired === item\.index && active === item\.index/);
  assert.match(rail, /bg-teal-300 shadow-\[0_0_8px_rgba\(45,212,191,0\.9\)\]/);
});

/* ---------------------------------------------------------------- *
 *  11. Spatial harmony / declutter pass (2026-12-31, guided by
 *     fetched `prism`, `hierarchy`, `user-interface` + spatial-UI
 *     notes): composed split stages, quiet collision-aware
 *     instruments, page-wide declutter
 * ---------------------------------------------------------------- */

test("home hero is a composed split-stage flight deck with an in-flow compact terminal", () => {
  // composed grid: reading plate left, observation deck right
  assert.match(home, /lg:grid-cols-\[minmax\(0,46%\)_minmax\(0,1fr\)\]/);
  assert.match(home, /wrapperClassName="pointer-events-auto w-full max-w-2xl lg:max-w-\[36rem\]"/);
  // unboxed stage is an in-flow column block, not the old full-bleed absolute edge overlay
  assert.doesNotMatch(home, /hero-horizon absolute inset-0/);
  assert.match(home, /hero-horizon relative h-\[44vh\] min-h-\[260px\] w-full lg:h-auto lg:min-h-0 lg:flex-1/);
  // terminal is docked in-flow under the stage, lg-only, compact variant
  assert.match(home, /className="pointer-events-auto mt-3 hidden shrink-0 lg:block"/);
  assert.match(home, /<ForecastTerminal compact \/>/);
  // the old absolute right-bottom terminal overlay is gone
  assert.doesNotMatch(home, /absolute right-6 bottom-14/);
});

test("product Signal Horizon is a split stage with a reading plate, never copy over the 3D nodes", () => {
  assert.match(read("src/components/pages/ProductContent.tsx"), /lg:grid-cols-\[minmax\(0,0\.8fr\)_minmax\(0,1\.2fr\)\]/);
  const product = read("src/components/pages/ProductContent.tsx");
  // the old transmission overlay over the horizon is gone
  assert.doesNotMatch(product, /transmission pointer-events-none absolute top-1\/2/);
  assert.doesNotMatch(product, /className="transmission/);
  // exact pinned stage markup; no hud-frame between the stage opening and LiveObject
  assert.match(product, /horizon-stage relative h-\[70vh\] min-h-\[520px\] w-full/);
  const stageStart = product.indexOf("horizon-stage relative h-[70vh] min-h-[520px] w-full");
  const stageEnd = product.indexOf("<LiveObject", stageStart);
  assert.ok(stageStart > -1 && stageEnd > stageStart, "product horizon stage missing");
  const stage = product.slice(stageStart, stageEnd);
  assert.match(stage, /absolute inset-0/);
  assert.doesNotMatch(stage, /hud-frame/);
  // the reading plate carries the relocated hud-strip + "04 / live core" literals
  const plate = product.slice(product.indexOf("lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"), stageStart);
  assert.match(plate, /hud-strip pointer-events-none absolute/);
  assert.match(plate, /04 \/ live core/);
  assert.match(plate, /<FloatPanel/);
});

test("ZoneInstruments markers are quiet, collision-aware and never cover reading surfaces", () => {
  const instruments = read("src/components/world/ZoneInstruments.tsx");
  // protected surfaces: reading panels, hero stage, horizon stage, hotspot layer
  assert.match(
    instruments,
    /"\[data-fp-panel\], \.hero-horizon, \.horizon-stage, \.live-object__hotspots"/,
  );
  assert.match(instruments, /PROTECTED_SELECTOR/);
  assert.match(instruments, /if \(frame % 8 === 0\) refreshProtected\(\)/);
  assert.match(instruments, /data-occluded/);
  assert.match(instruments, /button\.tabIndex = visible \? 0 : -1/);
  // compact pill with dot + Z-0x; label expands only on hover/focus/active/paired
  assert.match(instruments, /min-h-\[28px\]/);
  assert.match(instruments, /max-w-0 overflow-hidden/);
  assert.match(instruments, /group-hover:max-w-\[13rem\]/);
  assert.match(instruments, /active \|\| pairedActive/);
  // no glow shadows or old long-pill/tether chrome
  assert.doesNotMatch(instruments, /shadow-\[0_0_22px/);
  assert.doesNotMatch(instruments, /h-px w-6/);
  // ZoneTag is a single quiet locator button (no decorative hairline/glow dot)
  const tag = instruments.slice(instruments.indexOf("export function ZoneTag"));
  assert.doesNotMatch(tag, /h-px w-6/);
  assert.doesNotMatch(tag, /shadow-\[0_0_10px/);
  assert.match(tag, /aria-pressed=\{pressed\}/);
});

test("calm circular hotspot markers and hero chrome step back", () => {
  const markerStart = css.indexOf("\n.live-hotspot__marker {");
  assert.ok(markerStart > -1, ".live-hotspot__marker rule missing");
  const marker = css.slice(markerStart, css.indexOf("\n}", markerStart));
  assert.match(marker, /width:\s*26px/);
  assert.match(marker, /border-radius:\s*999px/);
  assert.match(css, /\.live-hotspot__marker::after\s*\{\s*content:\s*none;\s*\}/);
  // hero canvas mask is centred
  assert.match(css, /radial-gradient\(ellipse 80% 88% at 50% 50%, #000 58%, transparent 100%\)/);
  // hero hides duplicate stage status/hint and docks controls bottom-right
  assert.match(
    css,
    /\.hero-horizon \.live-object__status,\s*\.hero-horizon \.live-object__hint\s*\{\s*display:\s*none;\s*\}/,
  );
  assert.match(css, /\.hero-horizon \.live-object__controls\s*\{[^}]*bottom:\s*0\.35rem/);
});

test("page-wide declutter: Home chapters 01–05 and sub-pages keep one quiet surface", () => {
  const chapters = home.slice(home.indexOf('id="problem"'));
  // chapters 01–05 keep no hud-frame; the single quiet AI-flow hud-strip remains
  assert.doesNotMatch(chapters, /hud-frame/);
  assert.equal([...(chapters.match(/hud-strip/g) ?? [])].length, 1);
  assert.doesNotMatch(chapters, /className="[^"]*transmission/);
  // one locator vocabulary (3 ZoneTags: fracture, monolith, neural) and tether rail + Parallax
  assert.equal([...(chapters.match(/<ZoneTag/g) ?? [])].length, 3);
  assert.match(chapters, /tether rail/);
  assert.ok((chapters.match(/<Parallax/g) ?? []).length >= 5);

  // sub-pages: stacked chrome gone, pinned strings survive
  const careers = read("src/components/pages/CareersContent.tsx");
  const policy = read("src/components/pages/PolicyContent.tsx");
  for (const [name, src] of [
    ["CareersContent", careers],
    ["PolicyContent", policy],
  ]) {
    assert.doesNotMatch(src, /hud-frame|hud-strip|transmission/, `${name} still carries stacked HUD chrome`);
  }
  const about = read("src/components/pages/AboutContent.tsx");
  const blog = read("src/components/pages/BlogContent.tsx");
  assert.doesNotMatch(about, /hud-frame|hud-strip/);
  assert.doesNotMatch(blog, /hud-frame|hud-strip/);
  // pinned strings stay pinned
  assert.match(about, /archive-lattice/);
  assert.match(about, /archive tether/);
  assert.match(careers, /portal-rings/);
});

test("spatial harmony motion/layout contract: sticky only lg, in-flow terminal, no new reduce block", () => {
  assert.match(home, /className="relative flex min-h-screen items-center lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden"/);
  // old always-sticky full-height hero wrapper is gone
  assert.doesNotMatch(home, /sticky top-0 flex h-screen items-center overflow-hidden/);
  // mobile stack: copy first, then a capped-height horizon stage
  assert.match(home, /lg:grid-cols-\[minmax\(0,46%\)_minmax\(0,1fr\)\]/);
  assert.match(home, /hero-horizon relative h-\[44vh\] min-h-\[260px\]/);
  // the compact terminal only appears in-flow at lg+
  assert.match(home, /hidden shrink-0 lg:block/);
  // no newly added reduce block after the DomWorld one (existing root audit also covers this)
  const appended = css.slice(css.indexOf("space UI — home rewrite"));
  assert.doesNotMatch(appended, /@media \(prefers-reduced-motion: reduce\)/);
});

/* ---------------------------------------------------------------- *
 *  12. Adaptive live-object chrome + protected docks (2026-12-31,
 *      round 2 of the "getting worse" clutter fix, guided by the
 *      `hud-system` skill and HUD design-principles research):
 *      idle/engage opacity hysteresis, data-engaged from the store
 *      snapshot, quiet buttons, data-hud-protected docks, the
 *      extended protected selector and the pill-overlap edge rule
 * ---------------------------------------------------------------- */

/** The rule block for one selector: from "\nselector {" to its "\n}". */
const ruleBlock = (source, selector) => {
  const start = source.indexOf(`\n${selector} {`);
  assert.ok(start > -1, `${selector} rule missing`);
  return source.slice(start, source.indexOf("\n}", start));
};

test("live-object HUD chrome idles quiet and engages fast (CSS hysteresis)", () => {
  // idle emphasis: controls 0.35, status/hint 0.4 — each fading out slowly
  // over 0.48s (the long half of the hysteresis lives in these base rules)
  const controls = ruleBlock(css, ".live-object__controls");
  assert.match(controls, /opacity:\s*0\.35/);
  assert.match(controls, /transition:\s*opacity 0\.48s ease/);
  assert.match(ruleBlock(css, ".live-object__status"), /opacity:\s*0\.4/);
  assert.match(ruleBlock(css, ".live-object__hint"), /opacity:\s*0\.4/);

  // engage fast (~150ms): pointer on the stage, keyboard focus inside it and
  // the store-driven data-engaged attribute all raise the chrome to 1
  const engage = css.slice(
    css.indexOf("/* Engage fast"),
    css.indexOf("/* Chrome step-back while dragging"),
  );
  assert.ok(engage.length > 0, "engage rules missing");
  assert.match(engage, /\.live-object__stage:hover \.live-object__status/);
  assert.match(engage, /\.live-object__stage:focus-within \.live-object__controls/);
  assert.match(engage, /\.live-object\[data-engaged="true"\] \.live-object__hint/);
  assert.match(engage, /opacity:\s*1/);
  assert.match(engage, /transition-duration:\s*0\.15s/);

  // buttons quieted: smaller padding and quieter border alphas
  const btn = ruleBlock(css, ".live-object__btn");
  assert.match(btn, /padding:\s*0\.3rem 0\.55rem/);
  assert.match(btn, /border:\s*1px solid rgb\(45 212 191 \/ 0\.3\)/);
  const btnLight = css.slice(
    css.indexOf("html:not(.dark) .live-object__btn {"),
    css.indexOf("\n}", css.indexOf("html:not(.dark) .live-object__btn {")),
  );
  assert.match(btnLight, /border-color:\s*rgb\(13 148 136 \/ 0\.35\)/);

  // the hero's old idle opacity override is gone: the hero controls share
  // the adaptive idle/engage emphasis from the live-object section
  assert.doesNotMatch(ruleBlock(css, ".hero-horizon .live-object__controls"), /opacity/);
});

test("LiveObject derives data-engaged from the shared store snapshot", () => {
  const wrapper = read("src/components/live/LiveObject.tsx");
  // engaged = hotspot hovered/locked (or dragging), read straight off the
  // existing store snapshot — no new React state, no timers
  assert.match(
    wrapper,
    /data-engaged=\{\s*snapshot\.dragging \|\| snapshot\.focused !== 0 \|\| snapshot\.hovered !== 0\s*\?\s*"true"\s*:\s*"false"\s*\}/,
  );
  assert.doesNotMatch(wrapper, /useState[\s\S]{0,80}[Ee]ngaged/);
  assert.doesNotMatch(wrapper, /setTimeout[\s\S]{0,80}[Ee]ngaged/);
});

test("protected docks: data-hud-protected on the forecast terminal and the extended selector", () => {
  // HomeContent: the ForecastTerminal root opts into protection (both the
  // compact and full variants render through this one component), keeping
  // its data-no-world-drag sibling attribute
  const terminalStart = home.indexOf("function ForecastTerminal");
  assert.ok(terminalStart > -1, "ForecastTerminal missing");
  assert.match(
    home.slice(terminalStart, terminalStart + 3000),
    /data-hud-protected="true"/,
  );
  assert.match(
    home,
    /data-no-world-drag\s*\/\*[\s\S]*?\*\/\s*\n\s*data-hud-protected="true"\s*\n\s*className=\{`hud-frame/,
  );

  // ZoneInstruments: the selector gains the dock hook plus the navbar,
  // announcement-band and marquee literals in front of the §11-pinned
  // trailing literal (new surfaces go in front; the second literal stays)
  const instruments = read("src/components/world/ZoneInstruments.tsx");
  assert.match(instruments, /\[data-hud-protected\], header, /);
  assert.match(instruments, /\.z-10\\\\\.border-y/);
  assert.match(instruments, /\.ticker, " \+/);
  assert.match(
    instruments,
    /" \+\n\s*"\[data-fp-panel\], \.hero-horizon, \.horizon-stage, \.live-object__hotspots"/,
  );
});

test("the expanded label pill also yields: the isProtectedPill edge rule", () => {
  const instruments = read("src/components/world/ZoneInstruments.tsx");
  const start = instruments.indexOf("const isProtectedPill");
  assert.ok(start > -1, "isProtectedPill missing");
  const pill = instruments.slice(start, instruments.indexOf("let raf = 0;", start));
  assert.ok(pill.includes("return false"), "isProtectedPill body incomplete");
  // the unfolded pill is the anchor stretched ~90px horizontally toward the
  // screen centre (where the label reads) and ±14px vertically
  assert.match(pill, /x - 90/);
  assert.match(pill, /x \+ 90/);
  assert.match(pill, /y - 14/);
  assert.match(pill, /y \+ 14/);
  // pure arithmetic on the cached rects — no layout reads, no allocations
  assert.doesNotMatch(pill, /getBoundingClientRect/);
  // the tick combines the point rule and the pill rule
  assert.match(
    instruments,
    /const occluded =\s*\n\s*anchorVisible && \(isProtectedPoint\(px, py\) \|\| isProtectedPill\(px, py\)\);/,
  );
});

test("adaptive chrome stays motion-safe: opacity-only, interactive when idle, no new reduce block", () => {
  // the idle chrome is quiet, not disabled: the base .live-object__controls
  // rule and the engage rules must never add pointer-events/display
  const controls = ruleBlock(css, ".live-object__controls");
  assert.doesNotMatch(controls, /pointer-events/);
  const engage = css.slice(
    css.indexOf("/* Engage fast"),
    css.indexOf("/* Chrome step-back while dragging"),
  );
  assert.doesNotMatch(engage, /pointer-events/);
  assert.doesNotMatch(engage, /display:/);

  // reduced motion: the no-preference block keeps hotspot/marker transitions
  // at 0.18s and moves status/hint/controls onto the 0.48s hysteresis fade —
  // under reduce the cluster simply sits at its idle opacity (no animation
  // dependency). The only pointer-events: none on the controls is the
  // existing dragging step-back, which is unchanged.
  const noPref = css.slice(
    css.indexOf("/* Live-object motion opt-in"),
    css.indexOf("@keyframes live-hotspot-ping"),
  );
  assert.ok(noPref.includes("@media (prefers-reduced-motion: no-preference)"), "no-preference block missing");
  assert.match(
    noPref,
    /\.live-object__hotspots,\s*\n\s*\.live-hotspot__marker \{[\s\S]{0,120}opacity 0\.18s ease/,
  );
  assert.match(
    noPref,
    /\.live-object__status,\s*\n\s*\.live-object__hint,\s*\n\s*\.live-object__controls \{[\s\S]{0,120}opacity 0\.48s ease/,
  );

  // no new reduce block anywhere after the DomWorld one
  const appended = css.slice(css.indexOf("space UI — home rewrite"));
  assert.doesNotMatch(appended, /@media \(prefers-reduced-motion: reduce\)/);
});

/* ---------------------------------------------------------------- *
 *  13. Direct 3D↔text bridge + alignment pass (2026-12-31,
 *      guided by fetched `threejs-labels`, `interactive-3d-object`
 *      and `threejs-game-ui-designer` skills): the transition-only
 *      use-live-object hook, the two-way text bindings on Home, the
 *      hotspot `data-live-piece` attribute and the CSS bridge section
 * ---------------------------------------------------------------- */

test("use-live-object.ts is the transition-only DOM↔3D bridge with owned hover cleanup", () => {
  assert.ok(
    existsSync(new URL("../src/lib/use-live-object.ts", import.meta.url)),
    "src/lib/use-live-object.ts missing",
  );
  const hook = read("src/lib/use-live-object.ts");
  assert.match(hook, /export function useLiveObject\(\): LiveSnapshot/);
  assert.match(hook, /export function useLivePiece\(piece: number\): LivePieceState/);
  assert.match(hook, /useEffect\(\(\) => subscribeLiveObject\(setSnapshot\), \[\]\)/);
  assert.match(
    hook,
    /import \{\s*clearFocus,\s*focusLivePiece,\s*getLiveSnapshot,\s*liveObject,\s*setHover,\s*subscribeLiveObject,\s*type LiveSnapshot,\s*\} from "@\/lib\/live-object";/,
  );
  // shared hover slot keyed by piece id; the discrete active flag
  assert.match(hook, /const hovered = snapshot\.hovered === piece;/);
  assert.match(hook, /const focused = snapshot\.focused === piece;/);
  assert.match(hook, /const active = hovered \|\| focused;/);
  // unmount cleanup clears only this piece's hover and only when it owns it
  const cleanup = hook.slice(hook.indexOf("Never strand a hover preview"));
  assert.ok(cleanup.length > 0, "hover cleanup comment missing");
  assert.match(
    cleanup,
    /return \(\) => \{\s*if \(liveObject\.hovered === piece && !liveObject\.dragging\) setHover\(0\);\s*\};/,
  );
});

test("Home terminal chips, orbital-map chips and signal-deck cards are bound with useLivePiece", () => {
  assert.match(home, /import \{ useLivePiece \} from "@\/lib\/use-live-object";/);
  // terminal nodes: real buttons wired to pieces 2/3/4
  assert.match(home, /function TerminalNode\(/);
  const terminalNode = home.slice(home.indexOf("function TerminalNode("), home.indexOf("function ForecastTerminal("));
  assert.match(terminalNode, /const \{ active, focused, handlers \} = useLivePiece\(piece\);/);
  assert.match(terminalNode, /<button/);
  assert.match(terminalNode, /\.\.\.handlers/);
  assert.match(terminalNode, /aria-pressed=\{focused\}/);
  assert.match(terminalNode, /data-live-piece=\{piece\}/);
  assert.match(terminalNode, /data-live-active=\{active \? "true" : "false"\}/);
  assert.match(terminalNode, /data-live-focused=\{focused \? "true" : "false"\}/);
  for (const pin of [
    /\{ piece: 2, label: sc\.nodeOil \}/,
    /\{ piece: 3, label: sc\.nodePower \}/,
    /\{ piece: 4, label: sc\.nodeWater \}/,
  ]) {
    assert.match(home, pin, "ForecastTerminal lost its piece 2/3/4 node mapping");
  }
  // orbital-map chips: pieces 2–5
  assert.match(home, /function LivePieceChip\(/);
  const chip = home.slice(home.indexOf("function LivePieceChip("), home.indexOf("export function HomeContent"));
  assert.match(chip, /const \{ active, focused, handlers \} = useLivePiece\(piece\);/);
  assert.match(chip, /data-live-piece=\{piece\}/);
  assert.match(chip, /data-live-active=\{active \? "true" : "false"\}/);
  assert.match(chip, /data-live-focused=\{focused \? "true" : "false"\}/);
  assert.match(chip, /aria-pressed=\{focused\}/);
  for (const pin of [
    /\{ piece: 2, label: sc\.nodeOil, sub: sc\.nodeOilSub/,
    /\{ piece: 3, label: sc\.nodePower, sub: sc\.nodePowerSub/,
    /\{ piece: 4, label: sc\.nodeWater, sub: sc\.nodeWaterSub/,
    /\{ piece: 5, label: sc\.nodeAi, sub: sc\.nodeAiSub/,
  ]) {
    assert.match(home, pin, "orbital-map chips lost a piece 2–5 mapping");
  }
  // signal-deck cards: card-level pointer handlers + focusable toggle button
  assert.match(home, /function LiveSignalCard\(/);
  const card = home.slice(home.indexOf("function LiveSignalCard("));
  assert.match(card, /const \{ active, focused, handlers \} = useLivePiece\(piece\);/);
  assert.match(card, /onPointerEnter=\{handlers\.onPointerEnter\}/);
  assert.match(card, /onPointerLeave=\{handlers\.onPointerLeave\}/);
  assert.match(card, /onClick=\{handlers\.onClick\}/);
  assert.match(card, /event\.stopPropagation\(\);\s*\n\s*handlers\.onClick\(\);/);
  assert.match(card, /data-live-piece=\{piece\}/);
  assert.match(card, /data-live-active=\{active \? "true" : "false"\}/);
  assert.match(card, /data-live-focused=\{focused \? "true" : "false"\}/);
});

test("LiveObject hotspot markers carry data-live-piece alongside the existing hotspot contract", () => {
  const wrapper = read("src/components/live/LiveObject.tsx");
  assert.match(wrapper, /data-piece=\{hotspot\.piece\}\s*\n\s*data-live-piece=\{hotspot\.piece\}/);
  // existing hotspot pins stay true (full API still guarded in §7)
  assert.match(wrapper, /export type LiveHotspot = \{/);
  assert.match(wrapper, /hotspots: LiveHotspot\[\]/);
  assert.match(wrapper, /aria-expanded=\{open\}/);
  assert.match(wrapper, /aria-controls=\{panelId\}/);
  assert.match(wrapper, /focusLivePiece\(hotspot\.piece\)/);
});

test("CSS bridge section styles data-live-piece statically with no animations or reduce block", () => {
  const marker = "space UI — live text bridge";
  const start = css.indexOf(marker);
  assert.ok(start > -1, "space UI — live text bridge section missing");
  assert.match(css.slice(Math.max(0, start - 120), start), /\/\* =+ \*\s*\n\s*\*  $/);
  const bridge = css.slice(start);
  assert.match(bridge, /\[data-live-piece\]\s*\{/);
  assert.match(bridge, /\[data-live-piece\]\[data-live-active="true"\]\s*\{[^}]*var\(--color-brand-400\)/);
  assert.match(bridge, /\[data-live-piece\]\[data-live-focused="true"\]\s*\{[^}]*var\(--color-brand-400\)/);
  assert.match(bridge, /\[data-live-piece\]:focus-visible\s*\{[^}]*outline:/);
  // static transitions only: no keyframe animation and no new reduce block
  assert.doesNotMatch(bridge, /animation:/);
  assert.doesNotMatch(bridge, /@keyframes/);
  assert.doesNotMatch(bridge, /@media \(prefers-reduced-motion: reduce\)/);
});
