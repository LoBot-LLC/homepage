/**
 * Pure render-loop policy for the persistent Three.js world.
 *
 * Keeping this decision outside React makes the performance contract testable
 * without a browser. A canvas may render on demand, but it should only run a
 * continuous loop while it is visible, the tab is visible, and the visitor has
 * not requested reduced motion.
 */
export type RenderLifecycleState = {
  inView: boolean;
  pageVisible: boolean;
  reducedMotion: boolean;
};

export type RenderLoopMode = "always" | "demand";

export function shouldRenderContinuously(state: RenderLifecycleState): boolean {
  return state.inView && state.pageVisible && !state.reducedMotion;
}

export function renderLoopMode(state: RenderLifecycleState): RenderLoopMode {
  return shouldRenderContinuously(state) ? "always" : "demand";
}
