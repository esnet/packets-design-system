import React from "react";
import { LinkType } from "../../lib/types";

export interface SectionLinkType extends LinkType {
  active?: boolean;
}

export interface PktsTableOfContentsProps {
  title?: string;
  sections: SectionLinkType[];
  isSticky?: boolean;
  renderSectionLink?: (_link: SectionLinkType) => React.ReactNode;
}
