export interface PktsInputFileProps extends Partial<HTMLElement> {
  type?: "button" | "drop-zone";
  variant?: "default" | "branded";
  label?: string;
  showFilenames?: boolean;
  maxFiles?: number;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
}
