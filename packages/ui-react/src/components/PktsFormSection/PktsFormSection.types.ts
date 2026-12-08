import React from "react";

export interface PktsFormSectionProps {
  title?: string;
  descriptionSlot?: React.ReactNode;
  children: React.ReactNode;
  useColumnLayout?: boolean;
  border?: boolean;
  background?: "none" | "surface-1" | "surface-2";
}
