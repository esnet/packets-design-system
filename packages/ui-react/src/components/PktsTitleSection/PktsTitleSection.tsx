import React from "react";
import { PktsTitleSectionProps } from "./PktsTitleSection.types";
import PktsModule from "../PktsModule";
import { PktsIcon } from "../PktsIcon";

/**
 * ESTitleSection Component
 *
 * Composable component for page regulating
 * the layouts of titles and subtitles.
 *
 * @param {PktsTitleSectionProps} props
 * @returns {React.ReactElement}
 */
const PktsTitleSection: React.FC<PktsTitleSectionProps> = ({
  children,
  title,
  subtitle,
  icon,
  iconTarget = "title",
  iconPosition = "end",
}) => {
  const titleIcon = icon && iconTarget === "title" && (
    <PktsIcon name={icon} size="inline" aria-hidden />
  );
  const subtitleIcon = icon && iconTarget === "subtitle" && (
    <PktsIcon name={icon} size="badge" aria-hidden />
  );

  return (
    <PktsModule className="pkts-title-section">
      {title && (
        <h1 className="title display">
          {iconPosition === "start" && titleIcon}
          {title}
          {iconPosition === "end" && titleIcon}
        </h1>
      )}
      {subtitle && (
        <h4 className="subtitle">
          {iconPosition === "start" && subtitleIcon}
          {subtitle}
          {iconPosition === "end" && subtitleIcon}
        </h4>
      )}
      {children}
    </PktsModule>
  );
};

PktsTitleSection.displayName = "PktsTitleSection";

export default PktsTitleSection;
// TODO: ensure this works
