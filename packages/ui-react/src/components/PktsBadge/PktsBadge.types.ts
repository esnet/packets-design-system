import React from "react";

export type PktsBadgeVariant = "default" | "grape" | "teal" | "berry" | "orange";

export interface PktsBadgeProps {
  children?: React.ReactNode;
  className?: string;
  variant?: PktsBadgeVariant;
  offset?: boolean;
  outline?: boolean;
}
