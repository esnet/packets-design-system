import * as React from "react";
import clsx from "clsx";
import { PktsInputRadioProps } from "./PktsInputRadio.types";

const PktsInputRadio: React.FC<PktsInputRadioProps> = ({
  className,
  ...props
}) => {
  return (
    <div className={clsx("pkts-input-radio", className)}>
      <input type="radio" {...props} />
    </div>
  );
};

PktsInputRadio.displayName = "PktsInputRadio";

export default PktsInputRadio;
