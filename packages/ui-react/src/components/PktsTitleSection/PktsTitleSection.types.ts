import * as React from "react";

export type PktsTitleSectionIconTarget = "title" | "subtitle";
export type PktsTitleSectionIconPosition = "start" | "end";

export type PktsTitleSectionProps = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  icon?: string;
  iconTarget?: PktsTitleSectionIconTarget;
  iconPosition?: PktsTitleSectionIconPosition;
};
