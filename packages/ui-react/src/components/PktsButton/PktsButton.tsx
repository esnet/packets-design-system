import * as React from "react";
import clsx from "clsx";
import { PktsButtonProps } from "./PktsButton.types";
import { PktsIcon } from "../PktsIcon";
import type { PktsIconSize } from "../PktsIcon/PktsIcon.types";

function iconSizeForButton(size: string | undefined): PktsIconSize {
  if (size === "large") return "standalone";
  if (size === "small" || size === "xsmall") return "control";
  return "inline";
}

function withIconSize(node: React.ReactNode, size: PktsIconSize): React.ReactNode {
  if (React.isValidElement(node) && node.type === PktsIcon) {
    return React.cloneElement(node as React.ReactElement<{ size?: PktsIconSize }>, { size });
  }
  return node;
}

/**
 * Button - An extension of a HTML button (or anchor, styled as a button)
 * that comes with different levels of action/intent.
 *
 * @param {PktsButtonProps} props
 * @returns {React.ReactElement}
 */
const PktsButton: React.FC<PktsButtonProps> = ({
  variant = "default",
  size,
  as = "button",
  className,
  label,
  prepend,
  append,
  children,
  ...props
}) => {
  const Tag = as as React.ElementType;
  const iconSize = iconSizeForButton(size);
  return (
    <Tag
      className={clsx("pkts-button", `pkts-${variant}`, size && `pkts-${size}`, className)}
      {...(as === "button" && { type: "button" })}
      {...props}
    >
      {withIconSize(prepend, iconSize)}
      {label ?? children}
      {withIconSize(append, iconSize)}
    </Tag>
  );
};

PktsButton.displayName = "PktsButton";

export default PktsButton;
