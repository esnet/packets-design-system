import React, { FC } from "react";
import clsx from "clsx";
import { PktsTreeLeafProps } from "../PktsTree.types";
import { FileIcon, CornerDownRightIcon } from "lucide-react";

const PktsTreeLeaf: FC<PktsTreeLeafProps> = ({
  children,
  isSublist = false,
  active = false,
  disabled = false,
  icon,
  className = "",
}) => {
  const LeafIcon = isSublist ? CornerDownRightIcon : (icon || FileIcon);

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
        <div className={clsx("icon", isSublist ? "sublistIcon" : "leafIcon")}>
          <LeafIcon />
        </div>
        <section className="content">{children}</section>
      </section>
    </div>
  );
};

PktsTreeLeaf.displayName = "PktsTreeLeaf";

export default PktsTreeLeaf;
