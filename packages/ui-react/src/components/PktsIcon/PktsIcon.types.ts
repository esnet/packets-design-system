import React from "react";

export type PktsIconSize = "large" | "standalone" | "control" | "inline" | "badge";

export interface PktsIconProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  /** Lucide icon name in kebab-case (e.g. "chevron-right", "arrow-up-right") */
  name: string;
  size?: PktsIconSize;
  /** SVG stroke color. Defaults to currentColor. */
  color?: string;
  strokeWidth?: number | string;
}
