import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CONTACT_HASH, CONTACT_HREF, contactAction, contactHref, hashId, isHomePath } from "../src/lib/navigation.ts";
import { registerLenis, scrollToTarget } from "../src/lib/scroll.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the contact target is one stable anchor", () => {
  assert.equal(CONTACT_HASH, "#contact");
  assert.equal(CONTACT_HREF, "/#contact");
  assert.equal(contactHref("/"), "#contact");
  assert.equal(contactHref("/about"), "/#contact");
  assert.equal(contactHref("/blog/example"), "/#contact");
});

test("contact actions scroll only on the home route", () => {
  assert.deepEqual(contactAction("/"), { kind: "scroll", hash: "#contact" });
  assert.deepEqual(contactAction(null), { kind: "scroll", hash: "#contact" });
  for (const route of ["/about", "/policy", "/products", "/products/tecnoindicator", "/blog", "/careers"]) {
    assert.deepEqual(contactAction(route), { kind: "navigate", href: "/#contact" });
  }
});

test("home path detection and fragment parsing are safe", () => {
  for (const path of ["/", "", null, undefined]) assert.equal(isHomePath(path), true);
  assert.equal(isHomePath("/about"), false);
  assert.equal(hashId("#contact"), "contact");
  assert.equal(hashId("contact"), "contact");
  assert.equal(hashId("#apply"), "apply");
  for (const value of ["#", "", null, undefined, "#a b", "#a>svg", "#[data-x]"]) assert.equal(hashId(value), null);
});

test("the navbar keeps a real contact link and the home portal exists", () => {
  const navbar = read("src/components/Navbar.tsx");
  const home = read("src/components/pages/HomeContent.tsx");
  assert.match(navbar, /href=\{contactHref\(pathname\)\}/);
  assert.match(navbar, /data-testid="nav-contact"/);
  assert.match(navbar, /data-testid="nav-contact-mobile"/);
  assert.match(home, /id="contact"/);
  assert.match(home, /EmailCopyChip/);
});

test("smooth scrolling preserves native skip-link behavior", () => {
  const smooth = read("src/components/fx/SmoothScroll.tsx");
  assert.match(smooth, /useReducedMotion/);
  assert.match(smooth, /registerLenis\(null\)/);
  assert.match(smooth, /data-skip-link/);
  assert.doesNotMatch(smooth, /scrollIntoView/);
});

test("native anchor scrolling becomes immediate for reduced motion", () => {
  const previousWindow = globalThis.window;
  const calls = [];
  let reduced = true;
  globalThis.window = {
    matchMedia: () => ({ matches: reduced }),
    scrollTo: (options) => calls.push(options),
  };
  try {
    registerLenis(null);
    scrollToTarget(100, -20);
    assert.deepEqual(calls[0], { top: 80, behavior: "auto" });
    reduced = false;
    scrollToTarget(100, -20);
    assert.deepEqual(calls[1], { top: 80, behavior: "smooth" });
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
