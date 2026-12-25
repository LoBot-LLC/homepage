/**
 * Local, SSR-safe motion capability helpers for the Policy page.
 * Kept self-contained so this page has no dependency on shared motion files
 * that may be edited concurrently.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function hasFinePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}
