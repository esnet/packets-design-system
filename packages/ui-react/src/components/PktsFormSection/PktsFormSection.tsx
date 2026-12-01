import React, { FC } from "react";
import clsx from "clsx";
import { PktsFormSectionProps } from "./PktsFormSection.types";

const PktsFormSection: FC<PktsFormSectionProps> = ({
  title = "",
  descriptionSlot,
  useColumnLayout = true,
  border = false,
  background = "surface-1",
  children,
  ...other
}) => {
  const hasTitle = Boolean(title);

  return (
    <section
      className={clsx(
        "pkts-form-section",
        useColumnLayout && "packets-grid",
        border && "pkts-form-section--border",
        background === "none" && "pkts-form-section--bg-none",
        background === "surface-1" && "pkts-form-section--bg-surface-1",
        background === "surface-2" && "pkts-form-section--bg-surface-2",
      )}
      {...other}
    >
      <div
        className={clsx("title-slot", useColumnLayout && hasTitle && "grid-col-3")}
        hidden={!hasTitle}
      >
        {hasTitle && <h4>{title}</h4>}
        {descriptionSlot}
      </div>
      <div
        className={clsx(
          "form-slot",
          useColumnLayout && hasTitle && "grid-col-9",
          useColumnLayout && !hasTitle && "grid-col-12",
        )}
      >
        {children}
      </div>
    </section>
  );
};

PktsFormSection.displayName = "PktsFormSection";

export default PktsFormSection;
