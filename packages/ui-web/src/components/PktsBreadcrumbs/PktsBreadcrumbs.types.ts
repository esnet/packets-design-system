export interface PktsBreadcrumbItem {
  href: string;
  children: string;
}

export interface PktsBreadcrumbsProps {
  /** Array of breadcrumb items, each with an href and label (children). The last item renders as plain text (current page). */
  breadcrumbs: PktsBreadcrumbItem[];
}
