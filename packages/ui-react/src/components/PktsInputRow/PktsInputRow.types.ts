import * as React from "react";

export type PktsInputRowLabelPlacement = "top" | "left" | "right" | "bottom";

export interface PktsInputRowProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  labelPlacement?: PktsInputRowLabelPlacement;
  required?: boolean;
  disabled?: boolean;
  /** When provided, renders a PktsTooltip next to the label inside a pkts-input-row-header wrapper. */
  tooltip?: string;
  /** Error message displayed on the right below the input. Takes precedence over successMessage and warningMessage. */
  errorMessage?: string;
  /** Success message displayed on the right below the input. */
  successMessage?: string;
  /** Warning message displayed on the right below the input. */
  warningMessage?: string;
  children?: React.ReactNode;
}
