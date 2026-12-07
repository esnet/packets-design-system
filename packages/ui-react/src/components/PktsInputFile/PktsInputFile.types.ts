export interface PktsInputFileProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  type?: "button" | "drop-zone";
  variant?: "default" | "branded";
  label?: string;
  showFilenames?: boolean;
  maxFiles?: number;
}
