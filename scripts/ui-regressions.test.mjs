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
  assert.match(productPage, /<CoreProblemMap[\s\S]{0,420}items=\{p\.problem\.items\}/);
  // the old glowing-card list is gone
  assert.doesNotMatch(productPage, /<ol className="space-y-3">/);
  assert.doesNotMatch(productPage, /p\.problem\.items\.map/);
});

test("the map renders a hub, four nodes and four tethers from the i18n data", () => {
  assert.match(coreMap, /className="coremap"/);
  assert.match(coreMap, /data-coremap-hub/);
  assert.match(coreMap, /WIRES\.map/);
  assert.match(coreMap, /data-coremap-card=\{index\}/);
  assert.match(coreMap, /items\.map\(\(item, index\)/);
  // the four statements stay real DOM text inside a real button
  assert.match(coreMap, /<span className="coremap__text">\{item\}<\/span>/);
  assert.match(coreMap, /type="button"/);
});

test("the map is actually interactive: orbit, hover, focus, reset", () => {
  // drag to orbit writes into a ref, so React never re-renders per pointer move
  assert.match(coreMap, /orbit\.current\.offset = startOffset \+ dx \* 0\.007/);
  assert.match(coreMap, /orbit\.current\.pitch = Math\.max\(/);
  assert.match(coreMap, /addEventListener\("pointermove", onMove\)/);
  // focus is a real toggle with aria-pressed, and Escape clears it
  assert.match(coreMap, /aria-pressed=\{focused === index\}/);
  assert.match(coreMap, /event\.key === "Escape"/);
  // the reset control is a real button, shown only once something changed
  assert.match(coreMap, /data-coremap-reset/);
  assert.match(coreMap, /data-visible=\{dragged \|\| focused !== null\}/);
  // the hub reads out whichever problem is focused
  assert.match(coreMap, /const focusLabel = focused !== null \? tags\[focused\] : hubLabel/);
  assert.match(coreMap, /data-coremap-focus=/);
});

test("the 3D scene is client-only, lazy, and pauses off screen", () => {
  assert.match(coreMap, /dynamic\(\(\) => import\("\.\/CoreProblemScene"\), \{ ssr: false \}\)/);
  assert.match(coreMap, /IntersectionObserver/);
  assert.match(coreMap, /setRunning\(entry\.isIntersecting\)/);
  assert.match(coreMap, /const webgl = \(mode === "webgl" \|\| mode === "lite"\) && !broken/);
  assert.match(coreMap, /\{live \? \(/);
  assert.match(coreScene, /frameloop=\{running \? "always" : "never"\}/);
  // the software-raster tier gets a cheaper scene, never a different look
  assert.match(coreScene, /dpr=\{lite \? 0\.7 : \[1, 1\.6\]\}/);
  assert.match(coreScene, /powerPreference: lite \? "low-power" : "high-performance"/);
  assert.match(coreScene, /count=\{lite \? 120 : 340\}/);
});

test("a dead WebGL context degrades to the CSS map instead of the page", () => {
  assert.match(coreMap, /class SceneBoundary extends Component/);
  assert.match(coreMap, /static getDerivedStateFromError/);
  assert.match(coreMap, /const webgl = \(mode === "webgl" \|\| mode === "lite"\) && !broken/);
  assert.match(coreMap, /<SceneBoundary onFail=\{\(\) => setBroken\(true\)\}>/);
});

test("the scene glows without a post-processing pass", () => {
  // additive sprites instead of bloom: ~90% of the look, a fraction of the fill
  assert.match(coreScene, /THREE\.AdditiveBlending/);
  assert.doesNotMatch(coreScene, /EffectComposer|@react-three\/postprocessing/);
  // ACES desaturates additive colour, so this canvas stays linear
  assert.match(coreScene, /gl\.toneMapping = THREE\.NoToneMapping/);
  // and no Math.random in render (seeded fields only)
  assert.doesNotMatch(coreScene, /Math\.random/);
  assert.match(coreScene, /const rand = \(n: number\)/);
});

test("the CSS-3D stage stands on its own when WebGL is off", () => {
  const stage = css.match(/\.coremap \{[^}]*\}/);
  assert.ok(stage, ".coremap missing");
  assert.match(stage[0], /perspective: 1400px/);
  const rig = css.match(/\.coremap__rig \{[^}]*\}/);
  assert.match(rig[0], /transform-style: preserve-3d/);
  assert.match(css, /\.coremap__card \{[^}]*translateZ\(var\(--depth, 0px\)\)/);
  assert.match(css, /\.coremap__card\.is-focused \{[^}]*translateZ\(calc\(var\(--depth, 0px\) \+ 44px\)\)/);
  // mobile: no perspective, no wires, no canvas, no orbit controls
  const mobile = css.slice(css.indexOf("@media (max-width: 1023px)"));
  assert.match(mobile, /\.coremap__wires,[\s\S]{0,80}\.coremap__scene,[\s\S]{0,80}\.coremap__drag \{[\s\S]{0,40}display: none;/);
});

test("the map's controls sit under the stage, never on top of the caption", () => {
  // absolute positioning inside the stage put "Reset view" straight through the
  // caption: the affordances are now one in-flow row above it
  const bar = css.match(/\.coremap__bar \{[^}]*\}/);
  assert.ok(bar, ".coremap__bar missing");
  assert.match(bar[0], /display: grid/);
  assert.match(bar[0], /grid-template-columns: 1fr auto/);
  assert.match(bar[0], /min-height:/);

  for (const [name, className] of [
    ["controls", ".coremap__controls"],
    ["drag hint", ".coremap__drag"],
    ["caption", ".coremap__hint"],
  ]) {
    const rule = css.match(new RegExp(`\\${className} \\{[^}]*\\}`));
    assert.ok(rule, `${className} missing`);
    assert.doesNotMatch(rule[0], /position: absolute/, `${name} is still out of flow`);
    assert.doesNotMatch(rule[0], /bottom: -/, `${name} still hangs below the stage`);
  }

  // the caption keeps its own measure and cannot be crowded
  assert.match(css, /\.coremap__hint \{[^}]*max-width: 32rem/);
  assert.match(css, /\.coremap__hint \{[^}]*text-wrap: balance/);

  // a chip that appears later reserves its box instead of shifting the row
  assert.match(css, /\.coremap__controls \{[^}]*visibility: hidden/);
  assert.match(css, /\.coremap__controls\[data-visible="true"\] \{[^}]*visibility: visible/);
  assert.match(css, /\.coremap__drag \{[^}]*visibility: hidden/);

  // and in the markup the whole bar comes before the caption
  const barAt = coreMap.indexOf("coremap__bar");
  const hintAt = coreMap.indexOf("coremap__hint");
  // class lists may grow (the caption gained `reading-text` in the readability
  // pass) — compare the elements, not their exact attribute strings
  assert.ok(barAt > 0 && hintAt > barAt, "the caption must follow the bar");
  assert.match(coreMap, /coremap__bar[\s\S]{0,600}data-coremap-controls/);
  assert.match(coreMap, /coremap__bar[\s\S]{0,300}data-visible=\{!dragged\}/);
});

/* ---------------------------------------------------------------- *
 *  6. Blog videos and the TecnoIndicator launch video
 * ---------------------------------------------------------------- */

test("blog articles render embedded videos from __VIDEO__ markers", () => {
  const blog = read("src/components/pages/BlogContent.tsx");
  const seed = read("src/lib/blog.ts");
  assert.match(blog, /block\.startsWith\("__VIDEO__:"\)/);
  assert.match(blog, /<video/);
  assert.match(blog, /controls/);
  assert.match(blog, /preload="metadata"/);
  assert.match(blog, /<source src=\{trimmedSrc\} type="video\/mp4" \/>/);
  assert.match(blog, /loading: "lazy"/);
  assert.match(seed, /__VIDEO__:\/video\/blog\/lobot 2026 recap\.mp4/);
  // reading time must not count marker blocks as words
  const readingTime = blog.slice(blog.indexOf("function readingTime"), blog.indexOf("function renderTextWithCitations"));
  assert.match(readingTime, /!paragraph\.startsWith\("__IMAGE__:"\)/);
  assert.match(readingTime, /!paragraph\.startsWith\("__VIDEO__:"\)/);
  assert.match(readingTime, /!paragraph\.startsWith\("__SUBTITLE__:"\)/);
});

test("TecnoIndicator page embeds the official launch video between the dashboard and Core problem", () => {
  const page = read("src/components/pages/ProductContent.tsx");
  const heroEnd = page.indexOf("</PageHero>");
  const problem = page.indexOf('id="problem"');
  const video = page.indexOf("official tecnoindicator launch.mp4");
  assert.ok(heroEnd > 0 && problem > heroEnd, "Core problem chapter must come after the hero");
  assert.ok(video > heroEnd && video < problem, "launch video must sit between the dashboard hero and Core problem");
  const between = page.slice(heroEnd, problem);
  assert.match(between, /<video[\s\S]*?controls/);
  assert.match(between, /preload="metadata"/);
  assert.match(between, /<source src="\/video\/blog\/official tecnoindicator launch\.mp4" type="video\/mp4" \/>/);
  assert.match(between, /aria-label=\{p\.launchVideo\.label\}/);
  assert.match(between, /title=\{p\.launchVideo\.title\}/);
  assert.match(between, /subtitle=\{p\.launchVideo\.description\}/);
  for (const [name, file] of [
    ["en", en],
    ["es", es],
    ["vi", vi],
  ]) {
    const block = file.match(/launchVideo:\s*\{[\s\S]*?\n {4}\}/);
    assert.ok(block, `${name}: product.launchVideo missing`);
    for (const key of ["title", "description", "label"]) {
      assert.match(block[0], new RegExp(`\\b${key}:\\s*"[^"]+"`), `${name}: product.launchVideo.${key} missing`);
    }
  }
});

test("the LoBot 2026 Recap post is seeded with video, cover image, strong CTA and no references", () => {
  const seed = read("src/lib/blog.ts");
  const start = seed.indexOf('slug: "lobot-2026-recap"');
  assert.ok(start > -1, "lobot-2026-recap seed post missing");
  const nextPost = seed.indexOf('slug: "lobot-tecnoindicator-fully-restored"');
  assert.ok(nextPost > start, "lobot-2026-recap must be the first seed post");
  const block = seed.slice(start, nextPost);
  // it must be the very first entry of SEED_POSTS (newest first)
  assert.ok(seed.indexOf("SEED_POSTS") < start);
  assert.equal((seed.slice(seed.indexOf("SEED_POSTS"), start).match(/slug:/g) ?? []).length, 0, "new post must be at the top of SEED_POSTS");
  assert.match(block, /author: "LoBot LLC Team"/);
  assert.match(block, /publishedAt: "2026-12-26"/);
  assert.match(block, /coverImage: "\/images\/blog\/lobot 2026 recap\.png"/);
  assert.match(block, /__VIDEO__:\/video\/blog\/lobot 2026 recap\.mp4\|[^|"]+\|[^"]+"/);
  assert.match(block, /__CAREERS_CTA__/);
  assert.doesNotMatch(block, /references\s*:/);
  const titles = block.match(/title:\s*"[^"]+"/g) ?? [];
  assert.equal(titles.length, 3, "title must exist in en/es/vi");
  const bodies = [...block.matchAll(/body:\s*\[([\s\S]*?)\n\s*\],/g)];
  assert.equal(bodies.length, 3, "body for en, es and vi");
  for (const [i, match] of bodies.entries()) {
    const entries = [...match[1].matchAll(/^\s*"(?:[^"\\]|\\.)*",?$/gm)].map((m) => m[0].trim().replace(/,$/, ""));
    assert.ok(entries.length >= 25, `locale ${i}: expected a long article, got ${entries.length} blocks`);
    assert.equal(entries[entries.length - 1], '"__CAREERS_CTA__"', `locale ${i}: __CAREERS_CTA__ must be the last body entry`);
    assert.ok(entries.some((e) => e.startsWith('"__VIDEO__:')), `locale ${i}: embedded video marker missing`);
    const prose = entries
      .filter((e) => !/^"(__IMAGE__|__VIDEO__|__SUBTITLE__):/.test(e) && !/^"__[A-Z_]+__"$/.test(e))
      .join(" ");
    const words = prose.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 1300, `locale ${i}: expected at least 1300 words, got ${words}`);
  }
});

test("the map honours reduced motion and keeps the ring geometry pure", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]{0,260}animation: none;/);
  assert.match(coreScene, /if \(!world\.reduced\) object\.rotation\.y \+= delta \* speed/);
  assert.match(coreLib, /export function ringPoint/);
  assert.match(coreLib, /export const WIRES/);
  assert.match(coreLib, /export function focusYaw/);
  assert.match(coreScene, /ringPoint\(index/);
});

/* ---------------------------------------------------------------- *
 *  7. Community stat logos (About → "LoBot's open-source community")
 * ---------------------------------------------------------------- */

test("every community stat carries its own respective logo, keyed by slug", () => {
  const cards = [...about.matchAll(/\{ key: "(\w+)", icon: "(\w+)"/g)].map((m) => ({ key: m[1], icon: m[2] }));
  assert.deepEqual(cards, [
    { key: "developers", icon: "code" },
    { key: "humans", icon: "users" },
    { key: "agents", icon: "bot" },
    { key: "contributions", icon: "gitCommit" },
    { key: "pulls", icon: "gitPullRequest" },
    { key: "forks", icon: "gitFork" },
  ]);
  // one logo per part — never a shared fallback repeated across cards
  assert.equal(new Set(cards.map((c) => c.icon)).size, cards.length, "each stat needs a distinct logo");
  // the logos are drawn in the shared glyph set, on the shared 24px grid
  for (const { icon } of cards) {
    assert.match(glyphs, new RegExp(`\\b${icon}: "`), `${icon} glyph missing from Glyphs.tsx`);
  }
  assert.match(glyphs, /viewBox="0 0 24 24"/);
  assert.match(glyphs, /stroke="currentColor"/);
});

test("the community cards render the logo tile above the number, decoratively", () => {
  assert.match(about, /data-testid=\{`community-stat-icon-\$\{stat\.key\}`\}/);
  assert.match(about, /data-glyph=\{stat\.icon\}/);
  assert.match(about, /<Glyph name=\{stat\.icon\} className="h-5 w-5" \/>/);
  // the emblem tile matches the Mission-card vocabulary on the same page
  assert.match(about, /flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400\/25 bg-teal-400\/10 text-teal-300/);
  // decorative, because the visible (translated) label names the stat:
  // the tile wrapper and the Glyph itself are both hidden from AT
  assert.match(about, /data-glyph=\{stat\.icon\}[\s\S]{0,120}aria-hidden="true"/);
  assert.match(glyphs, /aria-hidden="true"/);
  // tile sits before the counter inside the card; the slug key never
  // leaks into visible copy (labels stay the i18n strings)
  const tileAt = about.indexOf("community-stat-icon-");
  const counterAt = about.indexOf("<Counter value={stat.value}", tileAt);
  assert.ok(tileAt > 0 && counterAt > tileAt, "logo tile must precede the stat number");
});
