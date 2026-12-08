import * as React from "react";
import clsx from "clsx";
import { PktsInputRadioProps } from "./PktsInputRadio.types";

const PktsInputRadio: React.FC<PktsInputRadioProps> = ({
  className,
  label,
  id,
  ...props
}) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  return (
    <div className={clsx("pkts-input-radio", className)}>
      <input type="radio" id={inputId} {...props} />
      {label && <label htmlFor={inputId}>{label}</label>}
    </div>
  );
};

PktsInputRadio.displayName = "PktsInputRadio";

export default PktsInputRadio;
