/**
 * Locale-shape checks for the "For new applicants" explorer.
 *
 *   npm run test:world   (runs this file too)
 *
 * The explorer is data-driven: seven roles, one requirement per leaf. A locale
 * that is missing a branch — or that smuggles a 900-character paragraph back
 * into a single item — silently breaks the mind map, so it is asserted here
 * instead of in a browser.
 */
import assert from "node:assert/strict";
import test from "node:test";

import en from "../src/i18n/en.ts";
import es from "../src/i18n/es.ts";
import vi from "../src/i18n/vi.ts";

const locales = { en, es, vi };
const MAX_ITEM_LENGTH = 220;

test("every locale has the same applicants structure", () => {
  const shape = (dict) => {
    const a = dict.policy.applicants;
    return {
      cv: a.cv.length,
      core: a.core.length,
      steps: a.steps.length,
      roles: a.roles.map((role) => `${role.dept}/${role.title}:${role.items.length}`),
    };
  };
  const base = shape(en);
  assert.deepEqual(base.roles.length, 7);
  assert.deepEqual(base.steps, 4);
  assert.ok(base.cv >= 3 && base.core >= 2);

  for (const [code, dict] of Object.entries(locales)) {
    assert.deepEqual(shape(dict), base, `${code} diverges from en`);
  }
});

test("no requirement is a paragraph again", () => {
  for (const [code, dict] of Object.entries(locales)) {
    const a = dict.policy.applicants;
    const all = [...a.cv, ...a.core, ...a.roles.flatMap((role) => role.items)];
    for (const item of all) {
      assert.ok(item.trim().length > 3, `${code}: empty requirement`);
      assert.ok(
        item.length <= MAX_ITEM_LENGTH,
        `${code}: requirement is ${item.length} chars — split it: ${item.slice(0, 60)}…`,
      );
      assert.ok(!item.includes("\n"), `${code}: requirement contains a newline`);
    }
  }
});

test("every text slot the explorer renders is filled", () => {
  const keys = [
    "title",
    "subtitle",
    "pickLabel",
    "pickHint",
    "mapTitle",
    "mapHint",
    "centerLabel",
    "timelineTitle",
    "cvLabel",
    "coreLabel",
    "roleLabel",
    "processLabel",
    "applyCta",
  ];
  for (const [code, dict] of Object.entries(locales)) {
    for (const key of keys) {
      const value = dict.policy.applicants[key];
      assert.equal(typeof value, "string", `${code}.${key} missing`);
      assert.ok(value.length > 1, `${code}.${key} empty`);
    }
    for (const step of dict.policy.applicants.steps) {
      assert.ok(step.label && step.title && step.desc, `${code}: incomplete timeline step`);
    }
  }
});

test("every role names a glyph that exists in the icon set", async () => {
  const { readFileSync } = await import("node:fs");
  const glyphSource = readFileSync(new URL("../src/components/Glyphs.tsx", import.meta.url), "utf8");
  const known = new Set([...glyphSource.matchAll(/^\s{2}(\w+):\s*"/gm)].map((m) => m[1]));
  assert.ok(known.size > 30, "the glyph set should still be a set, not a stub");

  const base = en.policy.applicants.roles.map((role) => role.icon);
  assert.equal(base.length, 7);
  assert.equal(new Set(base).size, 7, "each role needs its own emblem, not a shared default");
  for (const icon of base) {
    assert.equal(typeof icon, "string", "role.icon must be a string");
    assert.ok(known.has(icon), `role icon "${icon}" is not drawn in Glyphs.tsx`);
  }

  // a locale may translate the text but never the emblem
  for (const [code, dict] of Object.entries(locales)) {
    assert.deepEqual(dict.policy.applicants.roles.map((role) => role.icon), base, `${code} changed the emblems`);
  }
});

test("the core-problem map has one tag per problem in every locale", () => {
  for (const [code, dict] of Object.entries(locales)) {
    const problem = dict.product.problem;
    assert.equal(problem.tags.length, problem.items.length, `${code}: tag count must match the four problems`);
    for (const tag of problem.tags) {
      assert.ok(tag.trim().length > 1, `${code}: empty tag`);
      assert.ok(tag.length <= 26, `${code}: tag "${tag}" is too long for a node label`);
    }
    assert.ok(problem.mapLabel.trim().length > 1, `${code}: hub label missing`);
    assert.ok(problem.mapHint.trim().length > 10, `${code}: map hint missing`);
    assert.ok(problem.mapReset.trim().length > 3, `${code}: reset control label missing`);
    assert.ok(problem.mapDrag.trim().length > 3, `${code}: orbit hint label missing`);
  }
});
