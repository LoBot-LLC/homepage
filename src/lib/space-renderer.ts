export const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render|lavapipe|softpipe/i;

export type SpaceRendererMode = "css" | "webgl";

/** Pure capability decision shared by the scene and regression tests. */
export function resolveSpaceRenderer(rendererName: string, hasContext = true, reduced = false): SpaceRendererMode {
  if (reduced || !hasContext || SOFTWARE_RENDERER.test(rendererName)) return "css";
  return "webgl";
}
