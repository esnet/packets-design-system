import React, { FC } from "react";
import { PktsTabsProps } from "./PktsTabs.types";
import clsx from "clsx";

/**
 * Packets Tab Component
 *
 * Composable component that manages the layout of a list of tabs.
 *
 * @param {PktsTabsProps} props
 * @returns {React.FunctionComponent}
 */
const PktsTabs: FC<PktsTabsProps> = ({
  children,
  className,
  hasBorder = false,
}) => {
  return (
    <div
      className={clsx(
        "pkts-tabs",
        hasBorder && "pkts-has-border",
        className,
      )}
    >
      <ul className="tab-list">{children}</ul>
    </div>
  );
};

PktsTabs.displayName = "PktsTabs";

export default PktsTabs;
// TODO: ensure prop naming harmony
