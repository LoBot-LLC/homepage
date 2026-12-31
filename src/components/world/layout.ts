import type { ThemeName } from "./theme";

/** Journey layout: one anchor per chapter, spaced along -Z. */
export const ZONE_SPACING = 26;

export const ZONE_POSITIONS: [number, number, number][] = [
  [0, 0.2, 0],
  [0.6, 0.55, -26],
  [-0.4, -0.25, -52],
  [0.2, 0.4, -78],
  [-0.5, 0.2, -104],
  [0, 0.05, -130],
];

/** Camera flies a Catmull-Rom curve through these poses. */
export const CAMERA_PATH: [number, number, number][] = [
  [0, 0.45, 9.2],
  [3.2, 1.6, -17.4],
  [-3.5, -1.3, -43.2],
  [2.7, 1.9, -69.2],
  [-3.3, -1.0, -95.2],
  [0, 0.5, -120.4],
];

export const TARGET_PATH: [number, number, number][] = [
  [0, 0.1, 0],
  [0.6, 0.45, -26],
  [-0.4, -0.15, -52],
  [0.2, 0.3, -78],
  [-0.5, 0.1, -104],
  [0, 0.1, -131],
];

export const PALETTES: Record<
  ThemeName,
  {
    accent: string;
    accentAlt: string;
    accentDim: string;
    ember: string;
    base: string;
    fog: string;
    background: string;
    grid: string;
    dust: string;
  }
> = {
  dark: {
    accent: "#67e8f9",
    accentAlt: "#c4b5fd",
    accentDim: "#155e75",
    ember: "#fb7185",
    base: "#111a35",
    fog: "#050816",
    background: "#050816",
    grid: "#1e3a5f",
    dust: "#c4b5fd",
  },
  light: {
    accent: "#0e7490",
    accentAlt: "#6d28d9",
    accentDim: "#a5f3fc",
    ember: "#be123c",
    base: "#d8f2ee",
    fog: "#f0f9ff",
    background: "#f0f9ff",
    grid: "#a5f3fc",
    dust: "#0e7490",
  },
};
