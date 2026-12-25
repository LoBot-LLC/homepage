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
