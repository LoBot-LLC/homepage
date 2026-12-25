/**
 * `<BentoGrid>` — asymmetric 12-column bento layout primitive (desktop), single column on mobile.
 *
 * Import: `import { BentoGrid } from "@/components/spatial/BentoGrid";`
 * Props: `children`, `className?`.
 * Pair with `<BentoCard span={...} start={...}>` for column spans/offsets.
 */
import type { ReactNode } from "react";

export type BentoGridProps = {
  children: ReactNode;
  className?: string;
};

export function BentoGrid({ children, className = "" }: BentoGridProps) {
  return <div className={`bento-grid ${className}`}>{children}</div>;
}

export default BentoGrid;
