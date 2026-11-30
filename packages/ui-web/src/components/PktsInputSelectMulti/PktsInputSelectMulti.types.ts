export interface PktsInputSelectMultiOption {
  value: string;
  label: string;
}

export interface PktsInputSelectMultiProps {
  options?: PktsInputSelectMultiOption[];
  value?: string[];
  placeholder?: string;
  variant?: "default" | "branded";
  disabled?: boolean;
  error?: boolean;
}
