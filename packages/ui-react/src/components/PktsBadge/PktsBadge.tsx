import React from "react";
import clsx from "clsx";
import { PktsBadgeProps } from "./PktsBadge.types";

const PktsBadge: React.FC<PktsBadgeProps> = ({
  children,
  className,
  variant = "default",
  offset = false,
  outline = false,
}) => {
  return (
    <span
      className={clsx(
        "pkts-badge",
        variant !== "default" && `pkts-${variant}`,
        offset && "pkts-offset",
        outline && "pkts-outline",
        className,
      )}
    >
      <span className="label label-semibold">{children}</span>
    </span>
  );
};

PktsBadge.displayName = "PktsBadge";

export default PktsBadge;
