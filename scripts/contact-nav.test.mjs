/**
 * Guards for the "Contact us" CTA across routes.
 *
 * The navbar CTA points at chapter 05 of the home page (`#contact`, the
 * "Ready to make future-ready decisions?" portal). It used to be a `<button>`
 * that called `scrollToTarget("#contact")`, so on `/about`, `/policy`,
 * `/products`, `/blog` and `/careers` it found nothing and did nothing — a dead
 * control on every non-main page.
 *
 *   npm test   (runs with the rest of scripts/*.test.mjs)
 *
 * Three layers: the pure route→href contract, the behaviour of the waiting
 * scroller (fake DOM, no browser needed), and source-level wiring guards.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  CONTACT_HASH,
  CONTACT_HREF,
  contactAction,
  contactHref,
  hashId,
  isHomePath,
} from "../src/lib/navigation.ts";
import { registerLenis, scrollToId } from "../src/lib/scroll.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** Every client/source file, so the cross-route fragment guard sees them all. */
function sourceFiles(dir = "src") {
  return readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(tsx?|mjs)$/.test(entry.name) ? [path] : [];
  });
}

const navbar = read("src/components/Navbar.tsx");
const smoothScroll = read("src/components/fx/SmoothScroll.tsx");
const scrollLib = read("src/lib/scroll.ts");
const home = read("src/components/pages/HomeContent.tsx");

/** Routes that do **not** own the `#contact` anchor. */
const SUB_ROUTES = [
  "/about",
  "/policy",
  "/products",
  "/products/tecnoindicator",
  "/blog",
  "/blog/lobot-tecnoindicator-fully-restored",
  "/careers",
];

/* ---------------------------------------------------------------- *
 *  1. The route → href contract
 * ---------------------------------------------------------------- */

test("the contact target is one anchor, spelled one way", () => {
  assert.equal(CONTACT_HASH, "#contact");
  assert.equal(CONTACT_HREF, "/#contact");
});

test("only the home route scrolls in-page; every other route navigates home", () => {
  assert.equal(contactHref("/"), "#contact");
  for (const route of SUB_ROUTES) {
    assert.equal(contactHref(route), "/#contact", `${route} must link to the home portal`);
  }
});

test("the click contract: scroll on /, navigate everywhere else", () => {
  assert.deepEqual(contactAction("/"), { kind: "scroll", hash: "#contact" });
  assert.deepEqual(contactAction(null), { kind: "scroll", hash: "#contact" });
  for (const route of SUB_ROUTES) {
    assert.deepEqual(
      contactAction(route),
      { kind: "navigate", href: "/#contact" },
      `${route} must leave the page for the home portal`,
    );
  }
});

test("the home route is recognised however the pathname arrives", () => {
  assert.equal(isHomePath("/"), true);
  assert.equal(isHomePath(""), true);
  // the router reports no pathname before hydration — that is the home route
  assert.equal(isHomePath(null), true);
  assert.equal(isHomePath(undefined), true);
  assert.equal(contactHref("/"), CONTACT_HASH);
  assert.equal(contactHref(null), CONTACT_HASH);
  for (const route of SUB_ROUTES) assert.equal(isHomePath(route), false, route);
});

test("a fragment may only become a plain DOM id", () => {
  assert.equal(hashId("#contact"), "contact");
  assert.equal(hashId("contact"), "contact");
  assert.equal(hashId("#apply"), "apply");
  assert.equal(hashId("#"), null);
  assert.equal(hashId(""), null);
  assert.equal(hashId(null), null);
  assert.equal(hashId(undefined), null);
  // nothing that could escape the selector
  assert.equal(hashId("#a b"), null);
  assert.equal(hashId("#a>svg"), null);
  assert.equal(hashId("#[data-x]"), null);
});

/* ---------------------------------------------------------------- *
 *  2. The waiting scroller (fake DOM, deterministic frames)
 * ---------------------------------------------------------------- */

/** Minimal browser surface: a fake element, a fake lock, a fake rAF queue. */
function createHarness({ present = true, locked = true } = {}) {
  const frames = [];
  const state = { present, locked, frames };
  const calls = [];

  globalThis.requestAnimationFrame = (cb) => {
    frames.push(cb);
    return frames.length;
  };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.document = {
    documentElement: { classList: { contains: (name) => name === "no-scroll" && state.locked } },
    getElementById: (id) => (state.present && id === "contact" ? { id } : null),
  };
  const listeners = new Map();
  globalThis.window = {
    scrollTo: () => {},
    addEventListener: (type, handler) => {
      listeners.set(type, [...(listeners.get(type) ?? []), handler]);
    },
    removeEventListener: (type, handler) => {
      listeners.set(type, (listeners.get(type) ?? []).filter((fn) => fn !== handler));
    },
  };

  /** Simulate visitor input (wheel / touch / key) during the settle window. */
  const fire = (type) => {
    for (const handler of [...(listeners.get(type) ?? [])]) handler();
  };

  registerLenis({
    scrollTo: (target, options) => calls.push({ target, options }),
  });

  const flush = (times = 1) => {
    for (let i = 0; i < times; i += 1) {
      const cb = frames.shift();
      if (!cb) return;
      cb();
    }
  };

  return { state, calls, flush, fire, done: () => registerLenis(null) };
}

test("a cross-route fragment waits for the section and the scroll lock", () => {
  const { state, calls, flush, done } = createHarness({ present: false, locked: true });

  // `hashId` hands us a bare id; the helper also tolerates the "#" form
  const cancel = scrollToId("#contact", { offset: -20, settle: false });

  flush(5);
  // the section has not mounted yet
  assert.equal(calls.length, 0, "must not scroll before the destination exists");

  state.present = true;
  flush(5);
  // the section exists, but the preloader still holds `.no-scroll`
  assert.equal(calls.length, 0, "must not scroll while the page cannot scroll");

  state.locked = false;
  flush(1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].target.id, "contact", "Lenis receives the element, never a selector string");
  assert.deepEqual(calls[0].options, { offset: -20, duration: 1.2 });
  assert.equal(state.frames.length, 0, "no further polling once the scroll has been handed over");

  cancel();
  done();
});

test("the fragment is offset exactly like the in-page CTA", () => {
  const { state, calls, flush, done } = createHarness({ present: true, locked: false });
  state.locked = false;

  const cancel = scrollToId("contact", { settle: false });
  flush(1);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.offset, -20, "the header offset must match the navbar scroll");
  assert.equal(calls[0].options.duration, 1.2);

  cancel();
  done();
});

test("an unknown id never scrolls, and an empty one is rejected outright", () => {
  const { state, calls, flush, done } = createHarness({ present: false, locked: false });

  const cancelUnknown = scrollToId("does-not-exist", { maxFrames: 3, settle: false });
  flush(10);
  assert.equal(calls.length, 0, "a missing section must be a no-op, not a scroll to 0");
  cancelUnknown();

  const cancelEmpty = scrollToId("#", { settle: false });
  flush(5);
  assert.equal(calls.length, 0);
  cancelEmpty();

  done();
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("one corrective pass lands the section when layout shifted mid-tween", async () => {
  const { state, calls, flush, done } = createHarness({ present: true, locked: false });
  state.locked = false;

  const cancel = scrollToId("contact", { settleDelay: 10 });
  flush(1);
  assert.equal(calls.length, 1);

  await sleep(40);
  assert.equal(calls.length, 2, "late layout shift is corrected exactly once");
  assert.equal(calls[1].options.offset, -20);

  // and nothing else fires afterwards
  await sleep(40);
  assert.equal(calls.length, 2);

  cancel();
  done();
});

test("the corrective pass backs off the moment the visitor takes over", async () => {
  const { state, calls, flush, fire, done } = createHarness({ present: true, locked: false });
  state.locked = false;

  const cancel = scrollToId("contact", { settleDelay: 20 });
  flush(1);
  assert.equal(calls.length, 1);

  fire("wheel");

  await sleep(60);
  assert.equal(calls.length, 1, "a scroll the visitor started must never be undone");

  cancel();
  done();
});

test("cancelling aborts a pending deep-link scroll", () => {
  const { state, calls, flush, done } = createHarness({ present: true, locked: false });
  state.locked = false;

  const cancel = scrollToId("contact", { settle: false });
  cancel();
  flush(3);

  assert.equal(calls.length, 0, "an unmounted route must not yank the viewport");
  done();
});

test("end-to-end: from /about the CTA lands on chapter 05 / portal", () => {
  // 1. what the navbar renders on a sub-page
  const href = contactHref("/about");
  assert.equal(href, "/#contact");

  // 2. the router commits the home route, and the browser URL carries the hash
  const url = new URL(`http://localhost:3000${href}`);
  assert.equal(url.pathname, "/");
  const id = hashId(url.hash);
  assert.equal(id, "contact");

  // 3. the destination section mounts late, the preloader still holds the lock
  const { state, calls, flush, done } = createHarness({ present: false, locked: true });
  const cancel = scrollToId(id, { offset: -20, settle: false });
  flush(2);
  assert.equal(calls.length, 0);

  state.present = true;
  flush(2);
  assert.equal(calls.length, 0, "the preloader still owns the viewport");

  state.locked = false;
  flush(1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].target.id, "contact", "chapter 05 / portal is the element that receives the scroll");

  cancel();
  done();
});

/* ---------------------------------------------------------------- *
 *  3. Wiring: the markup and the route effect
 * ---------------------------------------------------------------- */

test("the navbar CTA is a real link, not a dead button", () => {
  assert.match(navbar, /href=\{contactHref\(pathname\)\}/);
  assert.match(navbar, /data-testid="nav-contact"/);
  assert.match(navbar, /import \{[^}]*contactHref[^}]*\} from "@\/lib\/navigation"/);
  // the old control: a plain button that only knew how to scroll the home page
  assert.doesNotMatch(navbar, /scrollToTarget\("#contact"/);
  assert.doesNotMatch(
    navbar,
    /<button[^>]*onClick=\{\(\) => scrollToTarget\(/,
    "the CTA must be an anchor so it also works for middle-click / no-JS / other routes",
  );
});

test("the CTA scrolls in-page on / and navigates everywhere else", () => {
  // the handler defers the decision to the shared, tested contract
  assert.match(navbar, /const action = contactAction\(pathname\)/);
  assert.match(navbar, /if \(action\.kind === "navigate"\) return;/);
  assert.match(navbar, /event\.preventDefault\(\);\s*\n\s*scrollToTarget\(action\.hash, -20\)/);
  assert.match(navbar, /onClick=\{onContactClick\}/);
  // and it closes the mobile overlay on the way out
  assert.match(navbar, /const onContactClick = \(event[\s\S]{0,120}setMobileOpen\(false\)/);
});

test("phones can reach the portal too", () => {
  // `.btn` is unlayered CSS and sets display:inline-flex, so important responsive
  // utilities are required to keep the desktop CTA out of the phone header.
  assert.match(navbar, /data-testid="nav-contact"[\s\S]{0,400}className="[^"]*!hidden[^"]*sm:!inline-flex/);
  // the overlay therefore needs its own route-aware contact action
  assert.match(navbar, /data-testid="nav-contact-mobile"/);
  assert.match(navbar, /data-testid="nav-contact-mobile"[\s\S]{0,400}onClick=\{onContactClick\}/);
  assert.match(navbar, /gsap\.matchMedia\(\)[\s\S]{0,240}prefers-reduced-motion: no-preference/);
  assert.match(scrollLib, /prefers-reduced-motion: reduce/);
});

test("a route change resolves the fragment instead of jumping to the top", () => {
  assert.match(smoothScroll, /const id = hashId\(window\.location\.hash\)/);
  assert.match(smoothScroll, /scrollToId\(id, \{ offset: -20 \}\)/);
  // the top reset may only run when there is no fragment to honour
  const effect = smoothScroll.slice(smoothScroll.indexOf("New route"));
  assert.match(effect, /if \(id\) cancel = scrollToId\([\s\S]{0,120}else scrollToTop\(\);/);
  assert.match(scrollLib, /export function scrollToId/);
  assert.match(scrollLib, /SCROLL_LOCK_CLASS = "no-scroll"/);
  // the waiting scroller must never build a selector out of the fragment
  const body = scrollLib.slice(scrollLib.indexOf("export function scrollToId"));
  assert.match(body, /document\.getElementById\(targetId\)/);
  assert.doesNotMatch(body, /querySelector/);
});

test("in-page anchors go through Lenis, never a competing native scroll", () => {
  assert.match(smoothScroll, /scrollToTarget\(hash, -20\)/);
  assert.doesNotMatch(smoothScroll, /scrollIntoView/);
});

test("chapter 05 is the only definition of #contact", () => {
  assert.match(home, /<Chapter index=\{5\} id="contact" label="Contact">/);
  assert.match(home, /05 \/ portal/);
  for (const file of ["AboutContent", "PolicyContent", "ProductContent", "BlogContent", "CareersContent"]) {
    assert.doesNotMatch(read(`src/components/pages/${file}.tsx`), /id="contact"/, `${file} must not own #contact`);
  }
});

/* ---------------------------------------------------------------- *
 *  4. The same defect class: every cross-route fragment has a target
 * ---------------------------------------------------------------- */

test("every cross-route fragment points at an anchor its destination defines", () => {
  // route → the page view that renders it
  const owners = {
    "/": "src/components/pages/HomeContent.tsx",
    "/about": "src/components/pages/AboutContent.tsx",
    "/blog": "src/components/pages/BlogContent.tsx",
    "/careers": "src/components/pages/CareersContent.tsx",
    "/policy": "src/components/pages/PolicyContent.tsx",
    "/products/tecnoindicator": "src/components/pages/ProductContent.tsx",
  };

  const found = [];
  for (const file of sourceFiles()) {
    const body = read(file);
    for (const match of body.matchAll(/href="(\/[^"#]*)#([A-Za-z][\w-]*)"/g)) {
      found.push({ file, path: match[1] || "/", id: match[2] });
    }
  }

  // the blog's "apply" CTAs are the other cross-route fragments in the app
  assert.ok(found.length > 0, "expected at least one cross-route fragment link");
  for (const { file, path, id } of found) {
    const owner = owners[path];
    assert.ok(owner, `${file}: no page view known for "${path}"`);
    assert.match(
      read(owner),
      new RegExp(`id="${id}"`),
      `${file} sends visitors to ${path}#${id}, but ${owner} defines no #${id}`,
    );
  }
});

test("the fragment resolution is what makes those links land", () => {
  // /careers#apply from a blog post: the careers route mounts, then the hash is
  // resolved by the same effect that fixes the contact CTA
  assert.match(read("src/components/pages/CareersContent.tsx"), /<Chapter index=\{5\} id="apply"/);
  assert.match(smoothScroll, /const id = hashId\(window\.location\.hash\)/);
});
