import * as React from "react";

export interface PktsInputRadioProps extends React.ComponentPropsWithRef<"input"> {
  /** Visual style variant. */
  variant?: "default" | "branded";
  /** Whether the radio input is checked. */
  checked?: boolean;
  /** Whether the radio input is disabled. */
  disabled?: boolean;
  /** Groups related radio inputs together so only one can be selected at a time. */
  name?: string;
  /** The value submitted with the form when this radio input is checked. */
  value?: string;
  /** Additional utility class names. */
  className?: string;
  /** Text rendered as a <label> element paired with the radio input. */
  label?: string;
}
