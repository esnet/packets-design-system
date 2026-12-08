import React from "react";
import clsx from "clsx";
import { PktsTableOfContentsProps, SectionLinkType } from "./PktsTableOfContents.types";

const defaultRenderSectionLink = (link: SectionLinkType) => {
  const { href, children, target = "_top" } = link;
  return (
    <a href={href} target={target} className="branded">
      {children}
    </a>
  );
};

const PktsTableOfContents: React.FC<PktsTableOfContentsProps> = ({
  title = "Table of Contents",
  sections = [],
  isSticky = true,
  renderSectionLink = defaultRenderSectionLink,
}) => {
  return (
    <nav className={clsx("pkts-table-of-contents", isSticky && "pkts-sticky")}>
      <h6>{title}</h6>
      <ul>
        {sections.map((sectionLink, index) => (
          <li
            key={`table-of-contents-section-${index}`}
            className={clsx(sectionLink.active && "active")}
          >
            {renderSectionLink(sectionLink)}
          </li>
        ))}
      </ul>
    </nav>
  );
};

PktsTableOfContents.displayName = "PktsTableOfContents";

export default PktsTableOfContents;
