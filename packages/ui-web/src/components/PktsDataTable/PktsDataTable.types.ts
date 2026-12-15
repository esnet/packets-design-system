export interface ColumnDefinition {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
}

export type PktsDataTableVariant = "default" | "branded" | "simple";

export type SortDirection = "ASC" | "DESC" | "NONE";

export interface PktsDataTableProps {
  columns?: ColumnDefinition[];
  data?: Record<string, unknown>[];
  footer?: Record<string, unknown>[];
  sortable?: boolean;
  variant?: PktsDataTableVariant;
}
