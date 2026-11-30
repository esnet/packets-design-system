export interface PktsInputSelectOption {
  value: string;
  label: string;
}

export interface PktsInputSelectProps {
  options?: PktsInputSelectOption[];
  value?: string;
  placeholder?: string;
  variant?: "default" | "branded";
  disabled?: boolean;
  error?: boolean;
  readonly?: boolean;
}
