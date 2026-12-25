/**
 * Source-level regression guards for the three defects reported after batch 4.
 *
 *   npm test   (runs with the rest of scripts/*.test.mjs)
 *
 * These are cheap, dependency-free checks on the shipped source. They exist
 * because each of the bugs below was *invisible* to runtime geometry tests:
 * the paths were correct but the heading markup, the player width and the
 * button→scenario wiring were not.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const css = read("src/app/globals.css");
const product = read("src/components/pages/ProductContent.tsx");
const about = read("src/components/pages/AboutContent.tsx");
const motion = read("src/components/fx/motion.tsx");
const player = read("src/components/ui/AudioPlayer.tsx");
const mindMap = read("src/components/policy/RoleMindMap.tsx");
const explorer = read("src/components/policy/ApplicantsExplorer.tsx");
const glyphs = read("src/components/Glyphs.tsx");
const coreMap = read("src/components/product/CoreProblemMap.tsx");
const coreScene = read("src/components/product/CoreProblemScene.tsx");
const coreLib = read("src/lib/coremap.ts");
const productPage = read("src/components/pages/ProductContent.tsx");
const en = read("src/i18n/en.ts");
const es = read("src/i18n/es.ts");
const vi = read("src/i18n/vi.ts");

import { SCENARIO_ORDER } from "../src/lib/forecast.ts";

const scenarioKeys = ["min", "avg", "max"];

/* ---------------------------------------------------------------- *
 *  1. Display headings: no optical hacks, no per-word masks
 * ---------------------------------------------------------------- */

test("display headings never use text-indent (it misaligns only line one)", () => {
  const declarations = css.match(/^\s*text-indent\s*:/gm) ?? [];
  assert.equal(declarations.length, 0, "text-indent shifts the first line only — use hanging-punctuation");
  assert.match(css, /hanging-punctuation:\s*first last/);
});

test("the per-word mask classes are gone from both CSS and markup", () => {
  assert.doesNotMatch(css, /\.mask-inline/);
  assert.doesNotMatch(motion, /mask-inline/);
  assert.match(css, /\.split-word\s*\{[^}]*display:\s*inline-block/);
});

test("SplitText emits real spaces between words and no clipping box", () => {
  const body = motion.slice(motion.indexOf("export function SplitText"));
  const end = body.indexOf("export function MaskedLine");
  const split = body.slice(0, end);
  assert.match(split, /data-word="true"/);
  // a literal space text node between spans — otherwise words glue together
  assert.match(split, /\{i < words\.length - 1 \? " " : null\}/);
  assert.doesNotMatch(split, /overflow:\s*["']hidden/);
  assert.doesNotMatch(split, /<span[^>]*className="[^"]*\bblock\b/);
});

test("the community heading keeps a non-breaking hyphen and one word count per locale", () => {
  for (const [name, file] of [
    ["en", en],
    ["es", es],
    ["vi", vi],
  ]) {
    const block = file.match(/community:\s*\{[\s\S]*?title:\s*"([^"]+)"/);
    assert.ok(block, `${name}: about.community.title not found`);
    const title = block[1];
    assert.match(title, /LoBot/);
    // a plain ASCII hyphen between letters is a legal line-break opportunity
    assert.doesNotMatch(title, /[A-Za-z]-[A-Za-z]/, `${name}: "${title}" can split at a hyphen`);
    if (name === "en") assert.ok(title.includes("\u2011"), `${name}: expected U+2011 in "${title}"`);
  }
});

/* ---------------------------------------------------------------- *
 *  2. Anthem player: a long bar, not a postage stamp
 * ---------------------------------------------------------------- */

test("the anthem player is full-width and uses the tall .seek track", () => {
  assert.match(player, /w-full/);
  assert.match(player, /className="seek mt-2\.5"/);
  assert.doesNotMatch(player, /h-1\.5 w-full appearance-none accent-teal-400/);
  assert.match(css, /\.seek\s*\{[^}]*height:\s*8px/);
  assert.match(css, /\.seek::-webkit-slider-thumb\s*\{[^}]*height:\s*18px/);
});

test("About gives the player its own full-width row", () => {
  assert.match(about, /className="relative mt-8"/);
  // the player must not sit in the narrow column of a two-column grid
  assert.doesNotMatch(about, /lg:grid-cols-\[0\.9fr_1\.1fr\][\s\S]{0,400}AudioPlayer/);
  // no width cap baked into the component — the bar spans the card
  assert.doesNotMatch(player, /max-w-2xl/);
  assert.match(player, /glass flex w-full flex-col/);
});

/* ---------------------------------------------------------------- *
 *  3. Min / Avg / Max: buttons must select the series they name
 * ---------------------------------------------------------------- */

test("scenario buttons are keyed by slug and stacked like the chart", () => {
  assert.match(product, /\{ key: "max", label: labels\.max \}/);
  assert.match(product, /\{ key: "avg", label: labels\.avg \}/);
  assert.match(product, /\{ key: "min", label: labels\.min \}/);
  // positional indexing into the reading order was the original bug
  assert.doesNotMatch(product, /SCENARIO_ORDER\[/);

  const order = [...product.matchAll(/\{ key: "(min|avg|max)", label:/g)].map((m) => m[1]);
  assert.deepEqual(order, [...SCENARIO_ORDER], "button order must match the chart stack (max first, min last)");
});

test("the active scenario drives paths, markers and the value tag", () => {
  assert.match(product, /strokeWidth=\{active === key \? 2\.6 : 1\}/);
  assert.match(product, /CHART\.points\[active\]\.map/);
  assert.match(product, /SCENARIOS\[key\]\[SCENARIOS\[key\]\.length - 1\]/);
  assert.match(product, /\{labels\[key\]\} \{value\.toFixed\(1\)\}/);
});

test("chart legend strings are translated in every locale", () => {
  for (const [name, file] of [
    ["en", en],
    ["es", es],
    ["vi", vi],
  ]) {
    const block = file.match(/chart:\s*\{[\s\S]*?\n {4}\}/);
    assert.ok(block, `${name}: product.chart block missing`);
    for (const key of [...scenarioKeys, "hint"]) {
      assert.match(block[0], new RegExp(`\\b${key}:\\s*"`), `${name}: chart.${key} missing`);
    }
  }
  assert.match(product, /<ScenarioChart labels=\{p\.chart\} hint=\{p\.chart\.hint\} \/>/);
});

/* ---------------------------------------------------------------- *
 *  4. The role emblem inside "You are applying for …"
 * ---------------------------------------------------------------- */

test("the centre card carries a glyph tile for the selected role", () => {
  assert.match(mindMap, /import \{ Glyph \} from "@\/components\/Glyphs"/);
  assert.match(mindMap, /className="mind-map__center-icon"/);
  assert.match(mindMap, /data-testid="policy-role-icon"/);
  assert.match(mindMap, /data-glyph=\{emblem\}/);
  assert.match(mindMap, /<Glyph name=\{emblem\}/);
  // the emblem is decoration; the role name next to it is the accessible label
  assert.match(mindMap, /data-mm-icon[\s\S]{0,160}aria-hidden="true"/);
});

test("every role resolves to an emblem, never to an empty box", () => {
  assert.match(mindMap, /export function roleGlyph/);
  assert.match(mindMap, /role\.icon \?\? DEPT_GLYPH\[role\.dept\] \?\? "users"/);
  for (const dept of ["Technology", "Operations", "Market Research", "MarCom"]) {
    assert.match(mindMap, new RegExp(`${dept === "Market Research" ? '"Market Research"' : dept}: "`), `${dept} fallback missing`);
  }
  // the picker shows the same emblem, so the card and the button agree
  assert.match(explorer, /name=\{roleGlyph\(item\)\}/);
  assert.match(explorer, /icon=\{role\.icon\}/);
});

test("the emblem tile is optically centred, not just geometrically", () => {
  const tile = css.match(/\.mind-map__center-icon \{[^}]*\}/);
  assert.ok(tile, ".mind-map__center-icon missing");
  assert.match(tile[0], /width: 2\.5rem/);
  assert.match(tile[0], /height: 2\.5rem/);
  assert.match(tile[0], /place-items: center/);
  // a glyph in a square reads low: 1px of bottom padding is the optical lift
  assert.match(tile[0], /padding-bottom: 1px/);
  assert.match(tile[0], /margin: 0 auto/);
  // trailing letter-spacing shifts centred labels; both counters pull it back
  assert.match(css, /\.mind-map__center-label \{[^}]*margin-inline-end: -0\.2em/);
  assert.match(css, /\.mind-map__center-dept \{[^}]*margin-inline-end: -0\.16em/);
  // one size for every glyph in the tile
  assert.match(css, /\.mind-map__center-icon svg \{[^}]*height: 1\.25rem[^}]*width: 1\.25rem/);
});

test("the new emblems are drawn on the shared 24px grid", () => {
  for (const name of ["pipeline", "pen", "link"]) {
    assert.match(glyphs, new RegExp(`\\b${name}: "`), `${name} glyph missing`);
  }
  assert.match(glyphs, /viewBox="0 0 24 24"/);
  assert.match(glyphs, /stroke="currentColor"/);
});

/* ---------------------------------------------------------------- *
 *  5. The core-problem mind map (products page)
 * ---------------------------------------------------------------- */

test("the core problem is a mind map, not a list of cards", () => {
  assert.match(productPage, /import \{ CoreProblemMap \} from "\.\.\/product\/CoreProblemMap"/);
  assert.match(productPage, /<CoreProblemMap[\s\S]{0,320}items=\{p\.problem\.items\}/);
  // the old glowing-card list is gone
  assert.doesNotMatch(productPage, /<ol className="space-y-3">/);
  assert.doesNotMatch(productPage, /p\.problem\.items\.map/);
});

test("the map renders a hub, four tethers and four nodes from the i18n data", () => {
  assert.match(coreMap, /data-coremap /);
  assert.match(coreMap, /data-coremap-hub/);
  assert.match(coreMap, /WIRES\.map/);
  assert.match(coreMap, /data-coremap-card=\{index\}/);
  assert.match(coreMap, /items\.map\(\(item, index\)/);
  // the four statements stay real DOM text: a canvas could not carry them
  assert.match(coreMap, /<p className="coremap__text">\{item\}<\/p>/);
});

test("the 3D scene is client-only, lazy, and pauses off screen", () => {
  assert.match(coreMap, /dynamic\(\(\) => import\("\.\/CoreProblemScene"\), \{ ssr: false \}\)/);
  assert.match(coreMap, /IntersectionObserver/);
  assert.match(coreMap, /setRunning\(entry\.isIntersecting\)/);
  assert.match(coreMap, /const webgl = mode === "webgl" \|\| mode === "lite"/);
  assert.match(coreMap, /\{webgl && mounted \? <Scene/);
  assert.match(coreScene, /frameloop=\{running \? "always" : "never"\}/);
  // the software-raster tier gets a cheaper scene, never a different look
  assert.match(coreScene, /dpr=\{lite \? 0\.7 : \[1, 1\.6\]\}/);
  assert.match(coreScene, /powerPreference: lite \? "low-power" : "high-performance"/);
  assert.match(coreScene, /count=\{lite \? 70 : 220\}/);
});

test("the CSS-3D stage stands on its own when WebGL is off", () => {
  const stage = css.match(/\.coremap \{[^}]*\}/);
  assert.ok(stage, ".coremap missing");
  assert.match(stage[0], /perspective: 1400px/);
  const rig = css.match(/\.coremap__rig \{[^}]*\}/);
  assert.match(rig[0], /transform-style: preserve-3d/);
  assert.match(css, /\.coremap__card \{[^}]*translateZ\(var\(--depth, 0px\)\)/);
  assert.match(css, /\.coremap__card\.is-active \{[^}]*translateZ\(calc\(var\(--depth, 0px\) \+ 26px\)\)/);
  // mobile: no perspective, no wires, no canvas — a clean stacked rail
  const mobile = css.slice(css.indexOf("@media (max-width: 1023px)"));
  assert.match(mobile, /\.coremap__wires,\s*\n\s*\.coremap__scene \{\s*\n\s*display: none;/);
});

test("the map honours reduced motion and keeps the ring geometry pure", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]{0,220}\.coremap__rig \{\s*\n\s*transform: none !important;/);
  assert.match(coreMap, /world\.reduced \|\| !window\.matchMedia/);
  assert.match(coreLib, /export function ringPoint/);
  assert.match(coreLib, /export const WIRES/);
  assert.match(coreScene, /ringPoint\(index\)/);
});
