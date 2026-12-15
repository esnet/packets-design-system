import React, { useState } from "react";
import PktsIconButton from "../PktsIconButton";
import { PktsIcon } from "../PktsIcon";
import type { PktsCopyToClipboardProps } from "./PktsCopyToClipboard.types";

/**
 * PktsCopyToClipboard
 *
 * An icon button that reads the text content of a target element by ID and copies it to the
 * clipboard. Shows a check icon for 1 second on successful copy.
 *
 * @param {PktsCopyToClipboardProps} props
 * @returns {React.ReactElement}
 */
export function PktsCopyToClipboard({
  targetId,
  variant = "borderless",
  size,
  disabled,
  onCopy,
  ...props
}: PktsCopyToClipboardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const target = document.getElementById(targetId);
    const text = target?.textContent ?? "";

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }

    onCopy?.(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  };

  return (
    <PktsIconButton
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      variant={variant}
      size={size}
      disabled={disabled}
      onClick={handleCopy}
      {...props}
    >
      <PktsIcon name={copied ? "check" : "copy"} />
    </PktsIconButton>
  );
}

PktsCopyToClipboard.displayName = "PktsCopyToClipboard";

export default PktsCopyToClipboard;
