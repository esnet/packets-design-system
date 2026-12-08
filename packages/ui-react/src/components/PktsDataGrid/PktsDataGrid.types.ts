import { PktsInputSelectOption } from "../PktsInputSelectOption";

export type PktsDataGridVariant = "default" | "branded" | "simple";
export type InteractionType = "cell" | "row" | "column";

export interface GridColumnDefinition {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  /** Maps to a pkts-input-* React component. Unknown types fall back to PktsInputText. */
  type?: "text" | "number" | "email" | "password" | "search" | "select";
  /** Options for type="select" columns. */
  options?: PktsInputSelectOption[];
}

export interface PktsDataGridChangeDetail {
  /** Index in the original data array, independent of sort order. */
  rowIndex: number;
  key: string;
  value: string;
}

export interface PktsDataGridProps {
  data?: Record<string, unknown>[];
  columns?: GridColumnDefinition[];
  sortable?: boolean;
  variant?: PktsDataGridVariant;
  interactionType?: InteractionType;
  onChange?: (_detail: PktsDataGridChangeDetail) => void;
}
