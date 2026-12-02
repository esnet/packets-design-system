export interface SectionLink {
  href: string;
  children: string;
  target?: string;
  active?: boolean;
}

export interface PktsTableOfContentsProps {
  title?: string;
  sections?: SectionLink[];
  isSticky?: boolean;
}
