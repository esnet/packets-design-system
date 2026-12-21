import * as React from "react";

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
  /** When true, shows the title. Defaults to true. */
  showTitle?: boolean;
  /** Body text or content displayed inside the tooltip popup. */
  description?: React.ReactNode;
  /** When true, shows a dismiss (×) button. */
  showDismiss?: boolean;
  /** When true, shows a Learn more link. */
  showLearnMore?: boolean;
  /** href for the Learn more link. Defaults to "#". */
  learnMoreHref?: string;
  /** Anchor element that triggers the tooltip. Defaults to an info icon. */
  anchor?: React.ReactNode;
  /** ID for the tooltip popup, used for aria-describedby on the anchor. */
  id?: string;
  /** Called when the dismiss button is clicked. */
  onDismiss?: () => void;
  /** Called when the Learn more button is clicked. */
  onLearnMore?: () => void;
}
