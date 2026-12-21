export type PktsTooltipPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left"
  | "right-top"
  | "right-center"
  | "right-bottom";

export interface PktsTooltipProps {
  /** Popup placement relative to the anchor. Defaults to top-right. */
  position?: PktsTooltipPosition;
  /** Bold title shown at the top of the tooltip popup. */
  tooltipTitle?: string;
  /** When present, shows the title. Defaults to true. */
  showTitle?: boolean;
  /** Body text displayed inside the tooltip popup. */
  description?: string;
  /** When present, shows a dismiss (×) button. Fires pkts-close on click. */
  showDismiss?: boolean;
  /** When present, shows a Learn more link. Fires pkts-learn-more on click. */
  showLearnMore?: boolean;
  /** href for the Learn more link. Defaults to "#". */
  learnMoreHref?: string;
  /** Custom ID for the tooltip popup used for aria-describedby on the anchor. */
  tooltipId?: string;
}
