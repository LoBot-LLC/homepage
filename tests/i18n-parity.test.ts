import { describe, expect, it } from "vitest";
import en from "@/i18n/en";
import es from "@/i18n/es";
import vi from "@/i18n/vi";

const dictionaries = { en, es, vi };

describe("i18n dictionaries", () => {
  it("expose the same policy role guides in every language", () => {
    const expected = Object.keys(en.policy.roleGuides) as (keyof typeof en.policy.roleGuides)[];
    expect(expected.length).toBeGreaterThan(0);

    for (const [lang, dict] of Object.entries(dictionaries)) {
      expect(Object.keys(dict.policy.roleGuides), lang).toEqual(expected);
      for (const id of expected) {
        expect(dict.policy.roleGuides[id].focus.length, `${lang}/${id}`).toBeGreaterThan(0);
        expect(dict.policy.roleGuides[id].evidence.length, `${lang}/${id}`).toBeGreaterThan(0);
      }
    }
  });

  it("expose the same roles, with the same ids, in every language", () => {
    const expected = en.careers.roles.items.map((role) => role.id);
    expect(expected.length).toBeGreaterThan(0);

    for (const [lang, dict] of Object.entries(dictionaries)) {
      expect(dict.careers.roles.items.map((role) => role.id), lang).toEqual(expected);
    }
  });

  it("keeps the requirements that are uniform across all roles in every language", () => {
    for (const [lang, dict] of Object.entries(dictionaries)) {
      expect(dict.policy.applicants.uniform.items.length, lang).toBeGreaterThan(0);
      expect(dict.policy.applicants.secondRound.items.length, lang).toBeGreaterThan(0);
      expect(dict.policy.roles.returnToMenu.length, lang).toBeGreaterThan(0);
    }
  });
});
