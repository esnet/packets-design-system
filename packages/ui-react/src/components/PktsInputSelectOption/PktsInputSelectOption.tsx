import React from "react";
import clsx from "clsx";
import { PktsInputSelectOptionProps } from "./PktsInputSelectOption.types";
import { Check, Square } from "lucide-react";

export function PktsInputSelectOption({
  value,
  children,
  selected,
  disabled,
  className,
  onClick,
  showIcon = false,
}: PktsInputSelectOptionProps) {
  return (
    <button
      className={clsx(
        "pkts-input-select-option",
        disabled && "pkts-disabled",
        selected && "pkts-selected",
        className,
      )}
      type="button"
      role="option"
      aria-selected={selected}
      value={value ?? (children as string)}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e as any);
      }}
    >
      {showIcon && (selected ? <Check /> : <Square />)}
      <span className="pkts-input-select-option-label">{children}</span>
    </button>
  );
}

PktsInputSelectOption.displayName = "PktsInputSelectOption";

export default PktsInputSelectOption;
