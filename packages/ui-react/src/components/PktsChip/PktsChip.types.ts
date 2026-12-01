import * as React from "react";

export interface PktsChipProps
  extends React.ComponentPropsWithoutRef<"button"> {
  variant?: "default" | "outlined";
  /** When true, enables hover, pressed, and selected interaction states. When false or omitted, the chip is purely visual and does not respond to mouse. */
  interactable?: boolean;
  /** For prepending icons or avatars, ideally using `ESIcon` or `ESAvatar`. */
  prepend?: React.ReactNode;
  /** For appending icons or avatars, ideally using `ESIcon` or `ESAvatar`. */
  append?: React.ReactNode;
  /** Appends an X icon to the label of the chip, and then supersedes onClick as the click handler for the chip as a whole. */
  onDelete?: React.MouseEventHandler<HTMLButtonElement>;
  /** Whether to be fully rounded or rectangular (but with partially rounded corners). Defaults to true. When using with `ESAvatar`, it's recommended to turn this false. */
  rounded?: boolean;
  /* Children text to be rendered as a label for the chip, recommended just to be regular text. */
  children: React.ReactNode;
}
