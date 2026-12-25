/**
 * Readability guards for a site whose background is a live 3D world.
 *
 *   npm test   (runs with the rest of scripts/*.test.mjs)
 *
 * Why these exist: the world behind the copy is a shader, so the luminance under
 * any given sentence changes every frame. A contrast ratio measured on one
 * screenshot therefore proves nothing about the next frame — the only thing that
 * can be tested is the *contract*: a known scrim between the world and the text,
 * tokens that clear WCAG 2.2 SC 1.4.3 on both page surfaces in both themes, grade
 * layers that never sit above the copy, and a composition that moves the 3D stage
 * off the reading column without ever hiding it.
 *
 * These checks are dependency-free (Node's test runner, no DOM) and deliberately
 * parse the shipped source, because every one of these defects is invisible to a
 * unit test of a component.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const css = read("src/app/globals.css");
const layout = read("src/app/layout.tsx");
const worldCanvas = read("src/components/world/WorldCanvas.tsx");
const readingLayer = read("src/components/world/ReadingLayer.tsx");
const ui = read("src/components/ui.tsx");
const home = read("src/components/pages/HomeContent.tsx");
const blog = read("src/components/pages/BlogContent.tsx");
const product = read("src/components/pages/ProductContent.tsx");

/* ---------------------------------------------------------------- *
 *  Colour maths — the WCAG 2.2 relative luminance formula, in full
 * ---------------------------------------------------------------- */

function hexToRgb(hex) {
  const h = hex.trim().replace(/^#/, "");
  assert.equal(h.length, 6, `expected a 6-digit hex colour, got ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [x, y] = [relativeLuminance(a), relativeLuminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Extract one declaration block, e.g. `:root { … }` or `.dark { … }`. */
function block(selector) {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `missing ${selector} block in globals.css`);
  const start = css.indexOf("{", at) + 1;
  const end = css.indexOf("}", start);
  return css.slice(start, end);
}

function token(scope, name) {
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(block(scope));
  assert.ok(match, `${name} missing from ${scope}`);
  return match[1];
}

function rgbaAlpha(scope, name) {
  const match = new RegExp(`${name}:\\s*rgb\\([^)]*?/\\s*([0-9.]+)\\s*\\)`).exec(block(scope));
  assert.ok(match, `${name} is not an rgb(… / alpha) value in ${scope}`);
  return Number(match[1]);
}

function rule(selector) {
  const match = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(css);
  assert.ok(match, `missing ${selector} rule`);
  return match[1];
}

/** Rule whose selector starts its own line — avoids matching `.reading-text .foo {`. */
function topLevelRule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`^${escaped}\\s*\\{([^}]*)\\}`, "m").exec(css);
  assert.ok(match, `missing top-level ${selector} rule`);
  return match[1];
}

function mediaBlock(query) {
  const at = css.indexOf(`@media ${query}`);
  assert.ok(at >= 0, `missing @media ${query}`);
  // walk the braces so nested rules are included
  const start = css.indexOf("{", at);
  let depth = 0;
  for (let i = start; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(start + 1, i);
    }
  }
  throw new Error(`unterminated @media ${query}`);
}

/* ---------------------------------------------------------------- *
 *  1. Tokens clear WCAG 2.2 SC 1.4.3 on both page surfaces
 * ---------------------------------------------------------------- */

const THEMES = [
  { name: "light", scope: ":root" },
  { name: "dark", scope: ".dark" },
];

for (const { name, scope } of THEMES) {
  test(`${name} theme: body ink and soft ink are comfortably above AA`, () => {
    const page = token(scope, "--page");
    assert.ok(contrast(token(scope, "--ink"), page) >= 7, `${name} --ink is below AAA-ish 7:1 on --page`);
    assert.ok(
      contrast(token(scope, "--ink-soft"), page) >= 4.75,
      `${name} --ink-soft is below 4.75:1 on --page — body copy sits on a live world`,
    );
  });

  test(`${name} theme: micro-labels clear 4.5:1 on both page surfaces`, () => {
    const mute = token(scope, "--ink-mute");
    for (const surface of ["--page", "--page-2"]) {
      const ratio = contrast(mute, token(scope, surface));
      assert.ok(
        ratio >= 4.5,
        `${name} --ink-mute (#${mute}) is ${ratio.toFixed(2)}:1 on ${surface} — the light theme shipped 3.67:1 before this guard`,
      );
    }
  });

  test(`${name} theme: --page-rgb is the channel form of --page`, () => {
    // The scrims are built from these channels. If the two ever drift apart the
    // veil stops being the page colour and starts tinting the world.
    const hex = token(scope, "--page");
    const channels = new RegExp("--page-rgb:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)").exec(block(scope));
    assert.ok(channels, `--page-rgb missing from ${scope}`);
    assert.deepEqual(channels.slice(1).map(Number), hexToRgb(hex), `${name} --page-rgb does not match --page`);
  });

  test(`${name} theme: glass panels are surfaces, not tints`, () => {
    // A panel over a shader needs enough alpha that the brightest frame of the
    // world behind it can no longer move the panel's effective luminance much.
    const floor = name === "dark" ? 0.78 : 0.86;
    assert.ok(rgbaAlpha(scope, "--surface") >= floor, `${name} --surface alpha is below ${floor}`);
    assert.ok(rgbaAlpha(scope, "--surface-2") >= 0.6, `${name} --surface-2 alpha is below 0.6`);
  });
}

/* ---------------------------------------------------------------- *
 *  2. The layer contract: world → reading layer → grade → content
 * ---------------------------------------------------------------- */

test("the reading layer exists, is inert, and sits above the canvas but under main", () => {
  const layer = rule(".reading-layer");
  assert.match(layer, /position:\s*absolute/);
  assert.match(layer, /pointer-events:\s*none/);
  assert.match(layer, /z-index:\s*2/);

  for (const scrim of ["base", "column", "edge"]) {
    assert.match(readingLayer, new RegExp(`reading-layer__${scrim}`), `missing __${scrim} scrim`);
  }
  assert.match(readingLayer, /aria-hidden="true"/);
  assert.match(readingLayer, /data-reading-layer="true"/);

  // mounted inside the fixed world stage, after the scene (so it paints over it)
  const sceneAt = worldCanvas.indexOf("world-stage__webgl");
  const layerAt = worldCanvas.indexOf("<ReadingLayer />");
  assert.ok(sceneAt > 0 && layerAt > sceneAt, "the reading layer must render after the WebGL stage");
  assert.match(layout, /<main className="relative z-10">/);
});

test("grade layers never sit above the copy", () => {
  // The grain used to be z-index 60 — a noise field painted across every headline.
  assert.match(rule(".grain"), /z-index:\s*2/);
  assert.match(rule(".vignette"), /z-index:\s*1/);
  assert.match(rule(".grain"), /pointer-events:\s*none/);
  assert.match(rule(".vignette"), /pointer-events:\s*none/);
});

test("the reading column is page-coloured on the copy side and clear on the stage side", () => {
  const column = rule(".reading-layer__column");
  assert.match(column, /rgb\(var\(--page-rgb\) \/ 0\.84\)/, "the column must be near-solid under the copy");
  assert.match(column, /transparent 78%/, "the column must release the stage side");
  assert.match(column, /mask-image:/, "the column needs a vertical feather or its edges band");

  const base = rule(".reading-layer__base");
  assert.match(base, /rgb\(var\(--page-rgb\) \/ 0\.88\)/, "the base wash must dim the navbar zone");
  assert.match(base, /rgb\(var\(--page-rgb\) \/ 0\.3\)/, "the base wash must leave the world visible");

  // below lg, content is full width: the column flips to a gentler vertical band
  const mobile = mediaBlock("(max-width: 1023px)");
  assert.match(mobile, /\.reading-layer__column\s*\{[^}]*linear-gradient\(\s*180deg/);
  assert.match(mobile, /\.reading-layer__edge\s*\{[^}]*background:\s*none/);
});

/* ---------------------------------------------------------------- *
 *  3. Composition: the world moves aside, it does not disappear
 * ---------------------------------------------------------------- */

test("the 3D stage is shifted off the reading column on desktop only, with a feathered seam", () => {
  const desktop = mediaBlock("(min-width: 1024px)");
  assert.match(desktop, /\.world-stage__webgl\s*\{[^}]*transform:\s*translate3d\(11%/);
  assert.match(desktop, /\.world-stage__webgl\s*\{[^}]*mask-image:\s*linear-gradient\(to right, transparent/);
  // the CSS-3D fallback composes identically, or the layout jumps between tiers
  assert.match(desktop, /\.dom-world__scene\s*\{[^}]*transform:\s*translate3d\(16%/);
  assert.match(worldCanvas, /className="world-stage__webgl absolute inset-0"/);
});

test("the world is never hidden to make text readable", () => {
  assert.doesNotMatch(css, /\.reading-layer[^{]*\{[^}]*display:\s*none/);
  assert.doesNotMatch(css, /\.reading-layer[^{]*\{[^}]*visibility:\s*hidden/);
  assert.doesNotMatch(css, /\.world-stage__webgl[^{]*\{[^}]*display:\s*none/);
  // the canvas still spans the stage; the veil is a colour, not an empty box
  assert.match(rule(".reading-layer"), /inset:\s*0/);
});

test("reduced motion removes movement and keeps the reading surface", () => {
  const reduced = mediaBlock("(prefers-reduced-motion: reduce)");
  assert.doesNotMatch(reduced, /reading-layer/, "reduced motion must not remove the scrims");
  assert.doesNotMatch(reduced, /display:\s*none/, "reduced motion must not hide the composition");
});

test("a high-contrast request nearly retires the world behind the copy", () => {
  const more = mediaBlock("(prefers-contrast: more)");
  assert.match(more, /\.reading-layer__base\s*\{[^}]*rgb\(var\(--page-rgb\) \/ 0\.94\)/);
  assert.match(more, /\.reading-layer__column\s*\{[^}]*rgb\(var\(--page-rgb\) \/ 0\.96\)/);
  // the halo is pointless on a near-solid page and would only blur the glyphs
  assert.match(more, /\.reading-text\s*\{[^}]*text-shadow:\s*none/);
});

/* ---------------------------------------------------------------- *
 *  4. The copy itself gets a surface
 * ---------------------------------------------------------------- */

test("the text halo is page-coloured and never applied to gradient type", () => {
  const halo = rule(".reading-text");
  assert.match(halo, /text-shadow:/);
  assert.match(halo, /rgb\(var\(--page-rgb\) \/ 0\.92\)/);

  // background-clip:text has a transparent fill — an inherited text-shadow would
  // paint a blurred blob instead of a halo, so it is explicitly cancelled
  assert.match(css, /\.reading-text \.text-gradient,\s*\n\.reading-text\.text-gradient\s*\{[^}]*text-shadow:\s*none/);
  assert.match(topLevelRule(".text-gradient"), /filter:\s*drop-shadow/);
});

test("the surface is applied to the copy that actually sits on the world", () => {
  // page heroes and section heads
  const pageHero = ui.slice(ui.indexOf("export function PageHero"), ui.indexOf("export function MagneticButton"));
  assert.match(pageHero, /className="reading-text display-xl/);
  assert.match(pageHero, /className="reading-text mt-7/);

  const sectionHead = ui.slice(ui.indexOf("export function SectionHead"), ui.indexOf("export function Panel"));
  assert.match(sectionHead, /className="reading-text display-lg/);
  assert.match(sectionHead, /reading-text mt-5 max-w-2xl/);

  // home hero: badge, headline, subtitle, stats, scroll hint
  assert.match(home, /className="reading-text mt-6 text-\[clamp/);
  assert.match(home, /className="reading-text mt-6 max-w-xl/);
  assert.match(home, /reading-text mt-10 hidden items-start/);
  assert.match(home, /reading-text pointer-events-none absolute inset-x-0 bottom-6/);

  // long-form article body gets a sheet, not a halo
  assert.match(blog, /className="reading-sheet reading-text mt-12/);
  assert.match(rule(".reading-sheet"), /isolation:\s*isolate/);
  assert.match(rule(".reading-sheet::before"), /rgb\(var\(--page-rgb\) \/ 0\.84\)/);
  assert.match(rule(".reading-sheet::before"), /mask-image:/);

  // a caption sitting in the middle of the constellation stage
  assert.match(product, /className="reading-text max-w-xl/);
});

test("the gradient headline is re-stopped for the light theme", () => {
  // #5eead4 → #34d399 measure 1.40:1 – 1.82:1 on the light page: a headline that
  // disappears when the visitor picks the light theme.
  const matches = [...css.matchAll(/html:not\(\.dark\) \.text-gradient \{\s*background:\s*linear-gradient\(100deg,([^;]+)\)/g)];
  assert.equal(matches.length, 1, "the light theme needs its own .text-gradient stops");
  const stops = [...matches[0][1].matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0]);
  assert.equal(stops.length, 4, "four stops expected");
  for (const stop of stops) {
    const ratio = contrast(stop, token(":root", "--page"));
    assert.ok(ratio >= 4.5, `${stop} is ${ratio.toFixed(2)}:1 on the light page — display accent needs ≥ 4.5:1`);
  }
  // and the dark theme keeps the pastel ramp, which reads at 10:1+ on the dark page
  const dark = /^\.text-gradient \{\s*background:\s*linear-gradient\(100deg,([^;]+)\)/m.exec(css);
  assert.ok(dark, "dark .text-gradient missing");
  for (const stop of [...dark[1].matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0])) {
    const ratio = contrast(stop, token(".dark", "--page"));
    assert.ok(ratio >= 4.5, `${stop} is ${ratio.toFixed(2)}:1 on the dark page`);
  }
});

test("scrims use exact page channels, never a color-mix that can fall back to opaque", () => {
  // Lightning CSS transpiles color-mix() to a legacy declaration. For a scrim
  // that fallback is `var(--page) 100%` — an opaque sheet over the whole world,
  // i.e. the exact bug this pass exists to avoid. Alpha must be explicit.
  for (const selector of [".reading-layer__base", ".reading-layer__column", ".reading-layer__edge", ".reading-text"]) {
    assert.doesNotMatch(rule(selector), /color-mix\(/, `${selector} must not depend on color-mix()`);
  }
  assert.doesNotMatch(rule(".reading-sheet::before"), /color-mix\(/);
});

test("globals.css stays structurally sane", () => {
  const open = (css.match(/{/g) ?? []).length;
  const close = (css.match(/}/g) ?? []).length;
  assert.equal(open, close, "unbalanced braces in globals.css");
  assert.doesNotMatch(css, /\.reading-layer__column[^{]*\{[^}]*opacity:\s*0\s*;/, "a zero-opacity scrim is a deleted scrim");
});
