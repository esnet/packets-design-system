import React, { FC, useState } from "react";
import { PktsTreeProps } from "./PktsTree.types";
import { PktsTreeLeaf } from "./partials";
import clsx from "clsx";
import { PktsIcon } from "../PktsIcon";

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
        <PktsIcon
          name={isOpen ? "chevron-down" : "chevron-right"}
          size="control"
          className="icon accordion-indicator"
          onClick={_toggle}
        />
        {icon ? (
          <span
            className="pkts-icon icon groupIcon"
            data-size="control"
            onClick={_onIconClick as React.MouseEventHandler<HTMLSpanElement>}
          >
            {React.createElement(icon)}
          </span>
        ) : (
          <PktsIcon
            name="folder"
            size="control"
            className="icon groupIcon"
            onClick={_onIconClick as React.MouseEventHandler<HTMLSpanElement>}
          />
        )}
        {!!content && <div>{content}</div>}
      </section>
      {isOpen && <ul className="list">{children}</ul>}
    </div>
  );
};

PktsTree.displayName = "PktsTree";
PktsTree.PktsTreeLeaf = PktsTreeLeaf;

export default PktsTree;
