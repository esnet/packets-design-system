import React, { FC, useState } from "react";
import { PktsTreeProps } from "./PktsTree.types";
import { PktsTreeLeaf } from "./partials";
import clsx from "clsx";
import { ChevronRightIcon, ChevronDownIcon, FolderIcon } from "lucide-react";

const PktsTree: FC<PktsTreeProps> & {
  PktsTreeLeaf: typeof PktsTreeLeaf;
} = ({
  content,
  children,
  initiallyOpen = true,
  active = false,
  disabled = false,
  alwaysOpen = false,
  icon,
  className = "",
  onIconClick,
}) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen || alwaysOpen);
  const FolderIconComponent = icon || FolderIcon;

  const _toggle = () => {
    if (alwaysOpen || disabled) return;
    setIsOpen((prev) => !prev);
  };

  const _onIconClick = (e: React.MouseEvent<HTMLInputElement>) => {
    _toggle();
    if (typeof onIconClick === "function") onIconClick(e);
  };

  return (
    <div className={clsx("pkts-tree", active && "active", disabled && "disabled", className)}>
      <section className="section-row">
        <div className="icon accordion-indicator" onClick={_toggle}>
          {isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
        </div>
        <div className="icon groupIcon" onClick={_onIconClick}>
          <FolderIconComponent />
        </div>
        {!!content && <div>{content}</div>}
      </section>
      {isOpen && <ul className="list">{children}</ul>}
    </div>
  );
};

PktsTree.displayName = "PktsTree";
PktsTree.PktsTreeLeaf = PktsTreeLeaf;

export default PktsTree;
