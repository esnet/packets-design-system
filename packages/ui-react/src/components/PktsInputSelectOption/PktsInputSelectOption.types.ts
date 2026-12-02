import * as React from "react";

export interface PktsInputSelectOptionProps {
  /** The value when this option is selected. Defaults to children when omitted. */
  value?: string;
  /** Display label for the option. Must be a plain string. */
  children: string;
  /** Marks the option as selected. */
  selected?: boolean;
  /** Disables interaction with the option. */
  disabled?: boolean;
  /** When true, renders a check or square icon indicating selection state. Enable in multi-select contexts. */
  showIcon?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}
