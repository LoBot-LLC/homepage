/**
 * Guards for the 3D logos in the "LoBot's open‑source community" section.
 *
 *   npm test   (runs this file too)
 *
 * The six statistic cards are data‑driven: one card per community part, each
 * with its own 3D logo. A missing asset, a renamed kind or a locale that drops
 * an alt string is invisible to a geometry test but silently degrades the
 * section, so it is asserted here — the same source‑level contract the other
 * suites use.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import en from "../src/i18n/en.ts";
import es from "../src/i18n/es.ts";
import vi from "../src/i18n/vi.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const logoModule = read("src/components/community/CommunityLogo.tsx");
const about = read("src/components/pages/AboutContent.tsx");

/** The six 3D logo kinds, in the order the section renders them. */
const LOGO_KINDS = ["developers", "contributors", "agents", "contributions", "pulls", "forks"];
/** The dictionary keys the alt strings live under (`contributors` → `humans`). */
const ALT_KEYS = ["developers", "humans", "agents", "contributions", "pulls", "forks"];
const FILES = {
  developers: "developers.png",
  contributors: "contributors.png",
  agents: "agents.png",
  contributions: "contributions.png",
  pulls: "pull-requests.png",
  forks: "forks.png",
};

/** PNG IHDR: width and height are big‑endian uint32 at bytes 16 and 20. */
function pngSize(buffer) {
  assert.equal(buffer.readUInt32BE(0), 0x89504e47, "not a PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test("every community part has its own 3D logo asset", () => {
  assert.equal(LOGO_KINDS.length, 6);
  assert.equal(new Set(LOGO_KINDS).size, 6, "each part needs its own logo, not a shared default");

  for (const [kind, file] of Object.entries(FILES)) {
    const path = new URL(`../public/images/community/${file}`, import.meta.url);
    assert.ok(existsSync(path), `missing logo for "${kind}": public/images/community/${file}`);
    const buffer = readFileSync(path);
    assert.ok(buffer.length > 20_000, `${file} is ${buffer.length} bytes — suspiciously small`);
    const { width, height } = pngSize(buffer);
    assert.equal(width, height, `${file} must be square, got ${width}×${height}`);
    assert.ok(width >= 256, `${file} is ${width}px wide — too small for a retina tile`);
  }
});

test("the logo module maps exactly the six kinds onto those files", () => {
  const mapped = [...logoModule.matchAll(/(\w+):\s*"\/images\/community\/([\w-]+\.png)"/g)];
  assert.equal(mapped.length, 6, "COMMUNITY_LOGO_SRC must hold six entries");
  const byKind = Object.fromEntries(mapped.map((m) => [m[1], m[2]]));
  for (const kind of LOGO_KINDS) {
    assert.equal(byKind[kind], FILES[kind], `kind "${kind}" points at the wrong file`);
  }
  // the union is derived from the map, so a new entry can never be half‑wired
  assert.match(logoModule, /export type CommunityLogoKind = keyof typeof COMMUNITY_LOGO_SRC/);
});

test("the six statistic cards each render a logo with translated alt text", () => {
  assert.match(about, /import \{ CommunityLogo, type CommunityLogoKind \} from "\.\.\/community\/CommunityLogo"/);
  assert.match(about, /<CommunityLogo kind=\{stat\.logo\} alt=\{stat\.logoAlt\} \/>/);

  const logos = about.match(/logo: "/g) ?? [];
  assert.equal(logos.length, 6, "one logo per community part");
  const alts = about.match(/logoAlt: c\.logoAlts\./g) ?? [];
  assert.equal(alts.length, 6, "every card must read its alt from the dictionary");

  // the cards are the six rendered by the section — no extra, no orphan
  const cards = about.match(/value: stats\./g) ?? [];
  assert.equal(cards.length, 6);

  // every card's logo kind is one the module actually maps
  const used = [...about.matchAll(/logo: "(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(used, LOGO_KINDS, "statCards must use the six known logo kinds in order");
});

test("every locale carries the six community logo alt strings", () => {
  const locales = { en, es, vi };
  for (const [code, dict] of Object.entries(locales)) {
    const alts = dict.about.community.logoAlts;
    assert.ok(alts && typeof alts === "object", `${code}: about.community.logoAlts missing`);
    for (const key of ALT_KEYS) {
      const value = alts[key];
      assert.equal(typeof value, "string", `${code}: logoAlts.${key} is not a string`);
      assert.ok(value.trim().length > 3, `${code}: logoAlts.${key} is empty`);
    }
  }
});

test("the logo tile reserves its layout and never animates on its own", () => {
  // fixed intrinsic size + a fixed tile box: no layout shift when the art loads
  assert.match(logoModule, /width=\{512\}/);
  assert.match(logoModule, /height=\{512\}/);
  assert.match(logoModule, /h-\[4\.5rem\] w-\[4\.5rem\]/);
  // hover‑only motion, inherited from the card's `group`; nothing autonomous
  assert.match(logoModule, /group-hover:-translate-y-0\.5/);
  assert.doesNotMatch(logoModule, /animate-|@keyframes|animation\s*:/);
  assert.doesNotMatch(logoModule, /useFrame|<Canvas/);
});
