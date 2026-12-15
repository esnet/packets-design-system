export interface PktsCopyToClipboardProps extends Partial<HTMLElement> {
  /** ID of the element whose text content will be copied to the clipboard. */
  targetId?: string;
  /** Variant that affects color styling. Defaults to "borderless". */
  variant?: "default" | "branded" | "fancy" | "destructive" | "borderless" | "minimal" | "simple";
  /** Size of the icon button. */
  size?: "small" | "medium" | "large";
  /** Whether the button is disabled. */
  disabled?: boolean;
}
