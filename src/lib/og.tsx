import { ImageResponse } from "next/og";
import { SITE_NAME } from "./seo";

/**
 * Shared 1200×630 OpenGraph/Twitter card renderer (`next/og` → satori).
 *
 * Satori constraints honoured here: every element with more than one child sets
 * `display: "flex"`, no CSS shorthand-only values, no external fonts or images
 * (the bundled default font is used, so cards render offline and at build time).
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

type OgCardOptions = {
  /** Small uppercase label above the headline (route family). */
  eyebrow: string;
  /** Headline — the page title. */
  title: string;
  /** Supporting sentence — the page description. */
  subtitle: string;
  /** Small line at the bottom (defaults to the brand). */
  footer?: string;
};

const BACKGROUND = "linear-gradient(135deg, #04070d 0%, #0b1524 55%, #062024 100%)";
const ACCENT = "#2dd4bf";

export function ogCard({ eyebrow, title, subtitle, footer = `${SITE_NAME} · lobotllc.vercel.app` }: OgCardOptions) {
  // Satori does not shrink text: step the headline down so a 3-line title still
  // leaves room for the supporting sentence at 1200×630.
  const titleSize = title.length > 52 ? 60 : title.length > 36 ? 70 : 82;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BACKGROUND,
          padding: "68px 76px",
          color: "#e6fffb",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontSize: 26,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: ACCENT,
            }}
          >
            <div style={{ display: "flex", width: 56, height: 6, background: ACCENT, borderRadius: 6 }} />
            <div style={{ display: "flex" }}>{eyebrow}</div>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 44,
              fontSize: titleSize,
              lineHeight: 1.08,
              fontWeight: 700,
              letterSpacing: -1.5,
              maxWidth: 980,
              overflow: "hidden",
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 34 }}>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.35,
              color: "#a9c4c6",
              maxWidth: 940,
            }}
          >
            {subtitle}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", width: 12, height: 12, borderRadius: 12, background: ACCENT }} />
            <div style={{ display: "flex", fontSize: 24, color: "#6f8b8f", letterSpacing: 1 }}>{footer}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
