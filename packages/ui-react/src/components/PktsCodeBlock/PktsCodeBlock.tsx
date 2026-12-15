import React, { useId } from "react";
import clsx from "clsx";
import type { PktsCodeBlockProps } from "./PktsCodeBlock.types";
import { PktsChip } from "../PktsChip/PktsChip";
import { PktsCopyToClipboard } from "../PktsCopyToClipboard";

/**
 * ESCodeBlock Component
 *
 * Renders blocks of code, with a chip showing code language and a copy button.
 *
 * TODO: Code highlighting based on language.
 *
 * @param {PktsCodeBlockProps} props
 * @returns {React.ReactElement}
 */
export function PktsCodeBlock({
  children,
  language = "code",
  copyable = true,
  comment = false,
  onClickCopy = undefined,
  className,
  ...props
}: PktsCodeBlockProps) {
  const codeId = useId();

  return (
    <pre className={clsx("pkts-code-block", { comment }, className)} {...props}>
      <div className="pkts-code-block-top">
        <PktsChip className="pkts-code-block-lang-chip" rounded>{language}</PktsChip>
        {copyable && (
          <PktsCopyToClipboard
            targetId={codeId}
            variant="simple"
            onCopy={onClickCopy ? () => onClickCopy(children) : undefined}
          />
        )}
      </div>
      <code id={codeId}>{children}</code>
    </pre>
  );
}

PktsCodeBlock.displayName = "PktsCodeBlock";

export default PktsCodeBlock;
