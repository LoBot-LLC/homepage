/**
 * Zone ↔ section pairing engine — the bidirectional map between the six
 * 3D world zones and the page's content sections.
 *
 * Forward direction: an explicit zone interaction (a floating instrument
 * marker, a click on a zone mesh, a DOM-tier zone tap) travels the page to
 * the zone's paired section via `navigateToZoneSection`.
 *
 * Reverse direction: the engine owns an IntersectionObserver over the
 * `[data-chapter], [data-zone]` sections (same `-45%/-45%` band ScrollRail
 * uses) and soft-highlights the paired zone via `activateZoneForSection` —
 * writing `world.zoneHighlight` and notifying subscribers on transitions
 * only. Highlighting never dollies the camera; that would fight scrolling.
 *
 * Pairings are registered per page with `setZoneSectionPairings`. With no
 * registration, zone i falls back to the section carrying
 * `data-chapter={i}` — so the home journey works with zero setup. Any
 * component can subscribe with `subscribeZonePairing` (transition-only
 * notifications, mirroring the live-object store pattern).
 *
 * Only ever called from explicit user actions or section visibility —
 * never on a frame, never unsolicited.
 */

import { scrollToId } from "@/lib/scroll";
import { focusWorldZone } from "@/lib/world-anchors";
import { CHAPTERS, world } from "@/lib/world";

export type ZoneSectionPairing = {
  /** Zone index 0..5 — also the chapter index. */
  zone: number;
  /** id of the paired content section. */
  sectionId: string;
};

export type ZonePairingSnapshot = {
  /** Zone whose paired section is currently active, or -1 when none. */
  activeZone: number;
  /** id of the active section, when it has one. */
  activeSectionId: string | null;
};

const NO_ZONE = -1;

/** Explicit zone → section id pairs, registered per page. */
const pairings = new Map<number, string>();

const listeners = new Set<(snapshot: ZonePairingSnapshot) => void>();

let snapshot: ZonePairingSnapshot = { activeZone: NO_ZONE, activeSectionId: null };

/** The element currently driving the active highlight, for stale detection. */
let activeElement: HTMLElement | null = null;

/** Sections currently observed by the pairing IntersectionObserver. */
const observed = new Set<HTMLElement>();
let observer: IntersectionObserver | null = null;
let bodyObserver: MutationObserver | null = null;
let scanScheduled = false;

/** Zone name ("origin"…) → index, shared with the chapter naming. */
function zoneNameToIndex(zone: string): number {
  return CHAPTERS.indexOf(zone as (typeof CHAPTERS)[number]);
}

/** Resolve a section element to its zone: `data-chapter` index or `data-zone` name. */
function zoneFromElement(el: HTMLElement): number {
  const chapter = el.dataset.chapter;
  if (chapter !== undefined && chapter !== "") {
    const index = Number(chapter);
    if (Number.isInteger(index) && index >= 0) return index;
  }
  const zone = el.dataset.zone;
  if (zone) return zoneNameToIndex(zone);
  return NO_ZONE;
}

/** The paired section id for a zone: explicit pairing, else the `data-chapter={zone}` section. */
export function resolveZoneSection(zone: number): string | null {
  const index = Math.round(zone);
  if (index < 0 || index >= CHAPTERS.length) return null;
  const explicit = pairings.get(index);
  if (explicit) return explicit;
  if (typeof document === "undefined") return null;
  const el = document.querySelector<HTMLElement>(`[data-chapter="${index}"]`);
  return el && el.id ? el.id : null;
}

/** Publish a new snapshot only when the active pairing actually changed. */
function setActive(zone: number, sectionId: string | null, element: HTMLElement | null): void {
  if (snapshot.activeZone === zone && snapshot.activeSectionId === sectionId) return;
  snapshot = { activeZone: zone, activeSectionId: sectionId };
  activeElement = element;
  world.zoneHighlight = zone;
  for (const listener of listeners) listener(snapshot);
}

/**
 * Forward direction: travel to the zone's paired section.
 *
 * Smooth-scrolls via the shared Lenis handle (`scrollToId` waits out the
 * preloader scroll lock and late-mounted sections, then hands off to
 * Lenis; reduced motion skips the tween and jumps natively). When
 * `focus !== false` the camera also dollies to the zone while the page
 * travels there — the in-page call sites that already manage focus pass
 * `{ focus: false }` so the existing toggle semantics stay theirs.
 */
export function navigateToZoneSection(zone: number, opts?: { focus?: boolean }): void {
  const index = Math.round(zone);
  if (index < 0 || index >= CHAPTERS.length) return;
  const sectionId = resolveZoneSection(index);
  if (!sectionId) return;
  if (opts?.focus !== false) focusWorldZone(index);
  if (typeof document === "undefined") return;
  if (world.reduced) {
    // Native, instant travel — no tween runs under reduced motion.
    document.getElementById(sectionId)?.scrollIntoView({ block: "start" });
    return;
  }
  scrollToId(sectionId, { offset: -20 });
}

/**
 * Reverse direction: soft-highlight the zone paired with a section that
 * just became current. Writes `world.zoneHighlight` and notifies
 * subscribers — it never touches `world.zoneFocus`, so the camera never
 * dollies from a scroll the user owns.
 */
export function activateZoneForSection(target: string | HTMLElement): void {
  if (typeof document === "undefined") return;
  const el = typeof target === "string" ? document.getElementById(target) : target;
  if (!el) return;
  const zone = zoneFromElement(el);
  if (zone < 0) return;
  setActive(zone, el.id || null, el);
}

/** Observe (or re-observe) every pairable section on the page. */
function scan(): void {
  if (!observer || typeof document === "undefined") return;
  const io = observer;
  const next = new Set<HTMLElement>();
  document.querySelectorAll<HTMLElement>("[data-chapter], [data-zone]").forEach((el) => {
    // Skip the floating instrument markers themselves — they carry
    // `data-zone` too, but they are fixed chrome, not content sections.
    if (el.closest('[data-testid="zone-instruments"]')) return;
    if (!el.isConnected) return;
    next.add(el);
    if (!observed.has(el)) io.observe(el);
  });
  for (const el of observed) {
    if (!next.has(el)) io.unobserve(el);
  }
  observed.clear();
  for (const el of next) observed.add(el);
  // Route change / section unmount: the highlighted zone's section is
  // gone, so the highlight must not survive it.
  if (activeElement && (!activeElement.isConnected || !observed.has(activeElement))) {
    setActive(NO_ZONE, null, null);
  }
}

/** Coalesce mutation-driven rescans into one per frame. */
function scheduleScan(): void {
  if (scanScheduled || typeof document === "undefined") return;
  scanScheduled = true;
  requestAnimationFrame(() => {
    scanScheduled = false;
    scan();
  });
}

/** Start (or refresh) the observation machinery. Idempotent and lazy. */
function ensureObserver(): void {
  if (typeof document === "undefined" || typeof IntersectionObserver === "undefined") return;
  if (!observer) {
    // Same visibility band as ScrollRail: a section is "current" while it
    // crosses the middle 10% of the viewport.
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) activateZoneForSection(entry.target as HTMLElement);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
  }
  if (!bodyObserver) {
    // Sections mount/unmount after route changes and late renders; one
    // coalesced rescan per frame keeps the observed set fresh.
    bodyObserver = new MutationObserver(() => scheduleScan());
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }
  scan();
}

/**
 * Register the page's zone → section pairs (replaces any previous set).
 * With no registration, zone i pairs with the `[data-chapter={i}]` section
 * — the home journey needs zero setup.
 */
export function setZoneSectionPairings(pairs: ZoneSectionPairing[]): void {
  pairings.clear();
  for (const pair of pairs) {
    const zone = Math.round(pair.zone);
    if (zone < 0 || zone >= CHAPTERS.length) continue;
    if (pair.sectionId) pairings.set(zone, pair.sectionId);
  }
  ensureObserver();
}

/** Rescan the DOM for pairable sections (call after registering late-mounted sections). */
export function refreshZonePairings(): void {
  ensureObserver();
}

/** The zone whose paired section is currently active, or -1 when none. */
export function getActivePairedZone(): number {
  return snapshot.activeZone;
}

/** Read-only snapshot for consumers that need both fields. */
export function getZonePairingSnapshot(): ZonePairingSnapshot {
  return snapshot;
}

/**
 * Subscribe to active-pairing transitions (never per-frame noise).
 * Subscribing starts the observation, so a mounted consumer is enough —
 * the engine runs whenever anyone cares about the active pairing.
 */
export function subscribeZonePairing(listener: (snapshot: ZonePairingSnapshot) => void): () => void {
  listeners.add(listener);
  ensureObserver();
  return () => {
    listeners.delete(listener);
  };
}

/** Route cleanup: drop the registered pairs, stop observing, clear the highlight. */
export function clearZonePairings(): void {
  pairings.clear();
  observer?.disconnect();
  observer = null;
  bodyObserver?.disconnect();
  bodyObserver = null;
  observed.clear();
  activeElement = null;
  setActive(NO_ZONE, null, null);
}
