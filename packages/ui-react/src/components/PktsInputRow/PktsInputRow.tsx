import * as React from "react";
import clsx from "clsx";
import { PktsInputRowProps } from "./PktsInputRow.types";
import PktsTooltip from "../PktsTooltip";

export function PktsInputRow({
  label,
  children,
  errorMessage,
  successMessage,
  warningMessage,
  required = false,
  disabled = false,
  labelPlacement = "top",
  tooltip,
  ...rest
}: PktsInputRowProps) {
  const labelEl = (
    <div className={clsx("pkts-input-label", disabled && "pkts-disabled")}>
      {label}
    </div>
  );

  const header = tooltip ? (
    <div className="pkts-input-row-header">
      {labelEl}
      <PktsTooltip description={tooltip} />
    </div>
  ) : labelEl;

  const statusText = errorMessage || successMessage || warningMessage;
  const statusType = errorMessage
    ? "pkts-error"
    : successMessage
      ? "pkts-success"
      : "pkts-warning";

  const footer = (required || statusText) ? (
    <div className="pkts-input-row-footer">
      <span className="input-message">{required ? "Required" : ""}</span>
      {statusText && (
        <span className={`input-message pkts-input-row-status ${statusType}`}>
          {statusText}
        </span>
      )}
    </div>
  ) : null;

  return (
    <div
      {...rest}
      className={clsx(
        "pkts-input-row",
        labelPlacement === "top" && "pkts-label-top",
        labelPlacement === "left" && "pkts-label-left",
        labelPlacement === "right" && "pkts-label-right",
        labelPlacement === "bottom" && "pkts-label-bottom",
        rest.className,
      )}
    >
      {header}
      {children}
      {footer}
    </div>
  );
}

PktsInputRow.displayName = "PktsInputRow";

export default PktsInputRow;
