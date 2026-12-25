/**
 * `<BentoCard>` — bento tile built on `<HoloPanel>` with optional Icon3D, index, kicker, title,
 * description and accent bar. Works with or without explicit children.
 *
 * Import: `import { BentoCard } from "@/components/spatial/BentoCard";`
 *
 * Props:
 *  - `children?`   Custom content (rendered below the convenience header if provided).
 *  - `span?`       Desktop columns out of 12: `4 | 5 | 6 | 7 | 8 | 9 | 12` (default 6).
 *  - `start?`      Optional desktop column start: `2 | 3 | 4 | 5 | 7`.
 *  - `variant?`    `"glass" | "solid" | "prism"` (HoloPanel) or `"monolith"` (dark 3D slab).
 *  - `icon?`       `Icon3D` glyph name.
 *  - `iconTone?`   Icon3D tone (defaults from `accent`).
 *  - `index?`      Oversized chapter/index marker (e.g. `"01"`).
 *  - `kicker?`     Plain uppercase label above the title.
 *  - `title?`      Card heading (`h3`).
 *  - `desc?`       Body copy.
 *  - `accent?`     `"teal" | "emerald" | "sky" | "rose" | "amber"` (default `"teal"`).
 *  - `tilt?`       Enable pointer tilt (default true for non-monolith variants).
 *  - `glare?`      Glare highlight (default true).
 *  - `as?`         Root tag for non-monolith variants: `"div" | "article" | "li"`.
 *  - `className?`  Extra classes on the outer tile.
 *  - `innerClassName?` Extra padding/layout classes on the panel inner wrapper.
 *  - `id?`, `data-testid?` forwarded to the panel surface.
 */
import type { ReactNode } from "react";
import { HoloPanel, type HoloPanelVariant } from "./HoloPanel";
import { Icon3D, type Icon3DName, type Icon3DTone } from "./Icon3D";

export type BentoAccent = "teal" | "emerald" | "sky" | "rose" | "amber";

export type BentoCardProps = {
  children?: ReactNode;
  className?: string;
  innerClassName?: string;
  span?: 4 | 5 | 6 | 7 | 8 | 9 | 12;
  start?: 2 | 3 | 4 | 5 | 7;
  variant?: HoloPanelVariant | "monolith";
  icon?: Icon3DName | (string & {});
  iconTone?: Icon3DTone;
  index?: string | number;
  kicker?: string;
  title?: string;
  desc?: string;
  accent?: BentoAccent;
  tilt?: boolean;
  glare?: boolean;
  as?: "div" | "article" | "li";
  id?: string;
  "data-testid"?: string;
};

const ACCENT_TONE: Record<BentoAccent, Icon3DTone> = {
  teal: "teal",
  emerald: "emerald",
  sky: "sky",
  rose: "rose",
  amber: "amber",
};

const ACCENT_BAR: Record<BentoAccent, string> = {
  teal: "from-brand-500 via-teal-400 to-sky-400",
  emerald: "from-emerald-500 via-emerald-400 to-teal-300",
  sky: "from-sky-500 via-sky-400 to-cyan-300",
  rose: "from-rose-500 via-rose-400 to-amber-300",
  amber: "from-amber-500 via-amber-400 to-rose-300",
};

export function BentoCard({
  children,
  className = "",
  innerClassName = "",
  span = 6,
  start,
  variant = "prism",
  icon,
  iconTone,
  index,
  kicker,
  title,
  desc,
  accent = "teal",
  tilt = true,
  glare = true,
  as = "article",
  id,
  "data-testid": dataTestId,
}: BentoCardProps) {
  const spanClass = `bento-span-${span}${start ? ` bento-start-${start}` : ""} ${className}`;

  const content = (
    <div className={`flex h-full flex-col p-6 sm:p-7 ${innerClassName}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${ACCENT_BAR[accent]} opacity-80`}
        style={{ borderRadius: "1.75rem 1.75rem 0 0" }}
      />
      {(icon || index || kicker) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {icon && <Icon3D name={icon} tone={iconTone ?? ACCENT_TONE[accent]} size="md" glow />}
            {kicker && <span className="kicker kicker--bare">{kicker}</span>}
          </div>
          {index !== undefined && (
            <span className="font-mono text-xs font-bold tracking-widest text-slate-400 dark:text-white/35">
              {typeof index === "number" ? String(index).padStart(2, "0") : index}
            </span>
          )}
        </div>
      )}
      {title && <h3 className="display-md text-slate-900 dark:text-white">{title}</h3>}
      {desc && (
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[0.95rem] dark:text-slate-300/85">
          {desc}
        </p>
      )}
      {children}
    </div>
  );

  if (variant === "monolith") {
    return (
      <div id={id} data-testid={dataTestId} className={`monolith ${spanClass}`}>
        <div className="relative z-10 flex h-full flex-col">{content}</div>
      </div>
    );
  }

  return (
    <HoloPanel
      as={as}
      id={id}
      data-testid={dataTestId}
      variant={variant}
      intensity={tilt ? 7 : 0}
      glare={glare}
      stageClassName={`h-full ${spanClass}`}
      className="h-full overflow-hidden"
    >
      {content}
    </HoloPanel>
  );
}

export default BentoCard;
