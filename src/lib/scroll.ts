"use client";

import type Lenis from "lenis";

/** Module-level handle so any component can request a smooth scroll. */
let instance: Lenis | null = null;

/** The preloader (and the mobile overlay) lock scrolling with this class. */
const SCROLL_LOCK_CLASS = "no-scroll";

export function registerLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function scrollToTarget(target: string | number | HTMLElement, offset = -72) {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior });
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
}

export function scrollToTop() {
  if (instance) {
    instance.scrollTo(0, { immediate: true });
    return;
  }
  window.scrollTo({ top: 0 });
}

export type ScrollToIdOptions = {
  /** Added to the section's top edge; negative lifts the section toward the header. */
  offset?: number;
  /** Frames to wait for the section to mount and the scroll lock to clear (~60fps). */
  maxFrames?: number;
  /** Run one corrective pass once Lenis has settled (layout can shift mid-tween). */
  settle?: boolean;
  /** How long to wait before that corrective pass, in ms. */
  settleDelay?: number;
};

/**
 * Scroll to the element with this id as soon as it is reachable.
 *
 * A cross-route CTA (`/about` → `/#contact`) lands here *after* the route has
 * committed, and the destination chapter mounts a frame or two later — and on a
 * cold load the one-per-session preloader is still holding `.no-scroll` on
 * `<html>`. Scrolling immediately would either miss the element or be swallowed
 * by the lock, which is exactly why a plain fragment link felt dead. This waits
 * for both conditions, then hands the scroll to Lenis.
 *
 * `id` is resolved with `getElementById` and Lenis receives the element itself,
 * so nothing here is ever interpolated into a selector.
 *
 * Returns a cancel function, for effect cleanup.
 */
export function scrollToId(id: string, options: ScrollToIdOptions = {}): () => void {
  const targetId = id.startsWith("#") ? id.slice(1) : id;
  if (!targetId) return () => {};

  const { offset = -20, maxFrames = 240, settle = true, settleDelay = 1200 } = options;
  let frame = 0;
  let raf = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let done = false;

  /** Stop listening for the input that would make a corrective pass rude. */
  const detach = () => {
    window.removeEventListener("wheel", abort);
    window.removeEventListener("touchstart", abort);
    window.removeEventListener("keydown", abort);
  };

  function abort() {
    detach();
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }

  const reach = (el: HTMLElement) => {
    if (done) return;
    done = true;
    scrollToTarget(el, offset);
    if (!settle) return;
    // ScrollTrigger.refresh() and late-loading media can move the section while
    // the tween is in flight; one corrective pass lands it exactly — unless the
    // visitor has taken over in the meantime, in which case we stay out of the way.
    window.addEventListener("wheel", abort, { passive: true, once: true });
    window.addEventListener("touchstart", abort, { passive: true, once: true });
    window.addEventListener("keydown", abort, { once: true });
    timer = setTimeout(() => {
      detach();
      timer = undefined;
      scrollToTarget(el, offset);
    }, settleDelay);
  };

  const tick = () => {
    const el = document.getElementById(targetId);
    const locked = document.documentElement.classList.contains(SCROLL_LOCK_CLASS);
    if (el && !locked) {
      reach(el);
      return;
    }
    if (++frame >= maxFrames) return;
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);

  return () => {
    done = true;
    cancelAnimationFrame(raf);
    abort();
  };
}
