import * as React from "react";
import { PktsAlertProps } from "./PktsAlert.types";

import { clsx } from "clsx";
import { X } from "lucide-react";
import PktsIconButton from "../PktsIconButton";
import { PktsIcon } from "../PktsIcon";

const VARIANT_ICON: Record<string, string> = {
  info: "info",
  success: "circle-check",
  warning: "triangle-alert",
  error: "circle-x",
};

/**
 * ESAlert Component
 *
 * Display message with different variants for success, error, warning, or info alerts.
 *
 * @param {PktsAlertProps} props
 * @returns {React.FunctionComponent}
 */
const PktsAlert: React.FC<PktsAlertProps> = ({
  title,
  variant = "info",
  children,
  onClickClose,
}) => {
  return (
    <div className={clsx("pkts-alert", `pkts-${variant}`)}>
      <aside className="icon">
        <PktsIcon name={VARIANT_ICON[variant] ?? "info"} size="standalone" />
      </aside>
      <div className="content">
        <h5 className="title">{title}</h5>
        {children}
      </div>
        {onClickClose && (
          <PktsIconButton variant="simple" size="small" className="close-button" onClick={onClickClose}>
            <X/>
          </PktsIconButton>
        )}
    </div>
  );
};

PktsAlert.displayName = "PktsAlert";

export default PktsAlert;
