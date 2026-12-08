export type PktsInputRowLabelPlacement = "top" | "left" | "right" | "bottom";

export interface PktsInputRowProps {
  label?: string;
  labelPlacement?: PktsInputRowLabelPlacement;
  required?: boolean;
  disabled?: boolean;
  /** Shows a help icon next to the label with this text as the title. */
  tooltip?: string;
  /** Error message displayed on the right below the input. */
  errorMessage?: string;
  /** Success message displayed on the right below the input. errorMessage takes precedence. */
  successMessage?: string;
  /** Warning message displayed on the right below the input. errorMessage and successMessage take precedence. */
  warningMessage?: string;
}
