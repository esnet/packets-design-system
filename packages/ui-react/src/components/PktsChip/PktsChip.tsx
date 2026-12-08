import * as React from "react";
import clsx from "clsx";
import { PktsChipProps } from "./PktsChip.types";
import { X } from "lucide-react";

/**
 * Chip component, built on top of an HTML button element with hover and focus stylings.
 * The chip can have an optional onClick handler, but is not required to be interactive.
 * If an onDelete prop handler is provided, an X icon will be appended to the right of the label text,
 * and onClick will trigger the onDelete callback.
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
  return (
    <button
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
      type="button"
      onClick={onDelete || props.onClick}
    >
      {prepend}
      <span>{children}</span>
      {append}
      {onDelete && <X className="delete-icon" />}
    </button>
  );
}

PktsChip.displayName = "PktsChip";

export default PktsChip;
