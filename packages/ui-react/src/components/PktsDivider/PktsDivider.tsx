import React from "react";
import clsx from "clsx";

import { PktsDividerProps } from "./PktsDivider.types";

/**
 * Divider - HTML <hr /> element.
 *
 * @param {PktsDividerProps} props
 * @returns {React.ReactElement}
 */
const PktsDivider: React.FC<PktsDividerProps> = ({
  variant = "default",
  className,
}) => {
  return (
    <hr
      className={clsx(
        variant === "branded" && "pkts-branded",
        className,
      )}
    />
  );
};

PktsDivider.displayName = "PktsDivider";

export default PktsDivider;
