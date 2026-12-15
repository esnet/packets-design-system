import React from "react";
import clsx from "clsx";
import * as LucideIcons from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { PktsIconProps } from "./PktsIcon.types";

function toPascalCase(str: string): string {
  return str
    .split(/-|_/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}

export function PktsIcon({
  name,
  size,
  color,
  strokeWidth,
  className,
  ...props
}: PktsIconProps) {
  const IconComponent = LucideIcons[
    toPascalCase(name) as keyof typeof LucideIcons
  ] as React.ComponentType<LucideProps> | undefined;

  return (
    <span className={clsx("pkts-icon", className)} data-size={size} {...props}>
      {IconComponent && (
        <IconComponent color={color} strokeWidth={strokeWidth} />
      )}
    </span>
  );
}

PktsIcon.displayName = "PktsIcon";
export default PktsIcon;
