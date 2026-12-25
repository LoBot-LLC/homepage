"use client";

import dynamic from "next/dynamic";

/**
 * Site-wide 3D fluid backdrop.
 *
 * Three.js is code-split into its own chunk (never part of the server render)
 * so the first paint stays fast and the WebGL context is only created in the
 * browser.
 */
const FluidBackground = dynamic(() => import("./FluidBackground"), {
  ssr: false,
  loading: () => null,
});

export function FluidBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-testid="fluid-backdrop-root"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Static base wash – always visible, even without WebGL. */}
      <div className="absolute inset-0 bg-[radial-gradient(60rem_40rem_at_12%_8%,rgba(45,212,191,0.16),transparent_60%),radial-gradient(55rem_38rem_at_88%_18%,rgba(56,189,248,0.14),transparent_62%),radial-gradient(48rem_34rem_at_50%_92%,rgba(16,185,129,0.12),transparent_60%)]" />
      <FluidBackground />
    </div>
  );
}
