export interface PktsChipProps {
  variant?: "default" | "outlined";
  rounded?: boolean;
  disabled?: boolean;
  deletable?: boolean;
  /** When true, enables hover, pressed, and selected interaction states. When false or omitted, the chip is purely visual and does not respond to mouse. */
  interactable?: boolean;
  onDelete?: () => void;
}
