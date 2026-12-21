import React, { FC } from "react";
import clsx from "clsx";
import { PktsTreeLeafProps } from "../PktsTree.types";
import { PktsIcon } from "../../PktsIcon";

const PktsTreeLeaf: FC<PktsTreeLeafProps> = ({
  children,
  isSublist = false,
  active = false,
  disabled = false,
  icon,
  className = "",
}) => {
  return (
    <div
      className={clsx(
        "pkts-tree-leaf",
        isSublist && "isSublist",
        active && "active",
        disabled && "disabled",
        className,
      )}
    >
      <section className="content-wrapper">
        {isSublist ? (
          <PktsIcon name="corner-down-right" size="control" className="icon sublistIcon" />
        ) : icon ? (
          <span className="pkts-icon icon leafIcon" data-size="control">
            {React.createElement(icon)}
          </span>
        ) : (
          <PktsIcon name="file" size="control" className="icon leafIcon" />
        )}
        <section className="content">{children}</section>
      </section>
    </div>
  );
};

PktsTreeLeaf.displayName = "PktsTreeLeaf";

export default PktsTreeLeaf;
