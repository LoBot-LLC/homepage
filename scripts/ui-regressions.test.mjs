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
