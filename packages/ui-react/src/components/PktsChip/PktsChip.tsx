import * as React from "react";
import clsx from "clsx";
import { PktsChipProps } from "./PktsChip.types";
import PktsIconButton from "../PktsIconButton/PktsIconButton";
import { PktsIcon } from "../PktsIcon/PktsIcon";

/**
 * Chip component, built on top of an HTML span element.
 * The chip can have an optional onClick handler, but is not required to be interactive.
 * If an onDelete prop handler is provided, an X icon button will be appended to the right of the label text.
 *
 * @param {PktsChipProps} props
 * @returns {React.ReactElement}
 */
export function PktsChip({
  variant = "default",
  rounded = true,
  interactable,
  prepend,
  append,
  onDelete,
  children,
  className,
  ...props
}: PktsChipProps) {
  const isInteractive = interactable || !!onDelete;
  return (
    <span
      {...props}
      className={clsx(
        "pkts-chip",
        rounded && "pkts-rounded",
        variant === "outlined" && "pkts-outlined",
        interactable && "pkts-interactable",
        prepend && "pkts-prepend",
        (append || onDelete) && "pkts-append",
        className,
      )}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onDelete || props.onClick}
    >
      {prepend}
      <span>{children}</span>
      {append}
      {onDelete && (
        <PktsIconButton variant="simple" size="small" className="delete-icon">
          <PktsIcon name="x" />
        </PktsIconButton>
      )}
    </span>
  );
}

PktsChip.displayName = "PktsChip";

export default PktsChip;
