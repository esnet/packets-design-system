import * as React from "react";
import clsx from "clsx";
import { PktsIconButtonProps } from "./PktsIconButton.types";
import { PktsIcon } from "../PktsIcon";
import type { PktsIconSize } from "../PktsIcon/PktsIcon.types";

function iconSizeForButton(size: string | undefined): PktsIconSize {
  if (size === "large") return "standalone";
  if (size === "small") return "control";
  if (size === "xsmall" || size === "badge") return "badge";
  return "inline";
}

function withIconSize(node: React.ReactNode, size: PktsIconSize): React.ReactNode {
  if (React.isValidElement(node) && node.type === PktsIcon) {
    return React.cloneElement(node as React.ReactElement<{ size?: PktsIconSize }>, { size });
  }
  return node;
}

/**
 * Packets Icon Button
 *
 * Generic Icon only button component.
 * Can be a link or a button set with the "as" prop.
 *
 * Child should be a lucide-icon, nothing else.
 *
 * @param {PktsIconButtonProps} props
 * @returns {React.ReactElement}
 */
const PktsIconButton: React.FC<PktsIconButtonProps> = ({
  variant = "default",
  as = "button",
  className,
  children,
  square = false,
  size,
  ...props
}) => {
  const Tag = as as React.ElementType;
  const iconSize = iconSizeForButton(size);
  return (
    <Tag
      className={clsx(
        "pkts-icon-button",
        `pkts-${variant}`,
        size === "xsmall" && "pkts-xsmall",
        size === "badge" && "pkts-badge",
        size === "small" && "pkts-small",
        size === "large" && "pkts-large",
        square && "pkts-square",
        className,
      )}
      type="button"
      {...props}
    >
      {withIconSize(children, iconSize)}
    </Tag>
  );
};

PktsIconButton.displayName = "PktsIconButton";

export default PktsIconButton;
