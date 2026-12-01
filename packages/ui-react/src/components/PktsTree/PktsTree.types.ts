import React from "react";

export interface PktsTreeProps {
  content?: React.ReactNode;
  children: React.ReactNode;
  initiallyOpen?: boolean;
  active?: boolean;
  disabled?: boolean;
  alwaysOpen?: boolean;
  icon?: React.ElementType;
  className?: string;
  onIconClick?: (_e: React.MouseEvent<HTMLInputElement>) => void;
}

export interface PktsTreeLeafProps {
  children: React.ReactNode;
  isSublist?: boolean;
  active?: boolean;
  disabled?: boolean;
  icon?: React.ElementType;
  className?: string;
}
