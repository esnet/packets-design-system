import * as React from "react";

type PktsCopyToClipboardVariant =
  | "default"
  | "branded"
  | "fancy"
  | "destructive"
  | "borderless"
  | "minimal"
  | "simple";

export interface PktsCopyToClipboardProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "children"> {
  /** ID of the element whose text content will be copied to the clipboard. */
  targetId: string;
  /** Variant that affects color styling. Defaults to "borderless". */
  variant?: PktsCopyToClipboardVariant;
  /** Size of the icon button. */
  size?: "small" | "medium" | "large";
  /** Called after a successful clipboard write, receiving the copied text. */
  // eslint-disable-next-line no-unused-vars
  onCopy?: (text: string) => void;
}
