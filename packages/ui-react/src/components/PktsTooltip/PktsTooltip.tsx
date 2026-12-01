import React from "react";
import { PktsTooltipProps, PktsTooltipPosition } from "./PktsTooltip.types";
import { Info, X } from "lucide-react";

const DEFAULT_ANCHOR = <Info size={16} />;
const GAP = 6;

function computePopupStyle(
  position: PktsTooltipPosition,
  anchorRect: DOMRect,
  wrapperRect: DOMRect
): React.CSSProperties {
  const relTop = anchorRect.top - wrapperRect.top;
  const relBottom = anchorRect.bottom - wrapperRect.top;
  const relLeft = anchorRect.left - wrapperRect.left;
  const relRight = anchorRect.right - wrapperRect.left;
  const style: React.CSSProperties = { transform: "none" };

  if (position.startsWith("top-")) {
    style.bottom = wrapperRect.height - relTop + GAP;
    if (position === "top-right") {
      style.right = wrapperRect.width - relRight;
    } else if (position === "top-left") {
      style.left = relLeft;
    } else {
      style.left = relLeft + anchorRect.width / 2;
      style.transform = "translateX(-50%)";
    }
  } else if (position.startsWith("bottom-")) {
    style.top = relBottom + GAP;
    if (position === "bottom-right") {
      style.right = wrapperRect.width - relRight;
    } else if (position === "bottom-left") {
      style.left = relLeft;
    } else {
      style.left = relLeft + anchorRect.width / 2;
      style.transform = "translateX(-50%)";
    }
  } else {
    // right-*
    style.left = relRight + GAP;
    if (position === "right-top") {
      style.top = relTop;
    } else if (position === "right-bottom") {
      style.bottom = wrapperRect.height - relBottom;
    } else {
      style.top = relTop + anchorRect.height / 2;
      style.transform = "translateY(-50%)";
    }
  }

  return style;
}

export function PktsTooltip({
  position = "top-right",
  tooltipTitle,
  showTitle = true,
  description,
  showDismiss = false,
  showLearnMore = false,
  anchor = DEFAULT_ANCHOR,
  id,
  onDismiss,
  onLearnMore,
}: PktsTooltipProps) {
  const [visible, setVisible] = React.useState(false);
  const [popupStyle, setPopupStyle] = React.useState<React.CSSProperties>({});
  const uidRef = React.useRef(`tooltip-${Math.random().toString(16).slice(4)}`);
  const ariaId = id ?? uidRef.current;
  const anchorRef = React.useRef<HTMLSpanElement>(null);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    if (visible && anchorRef.current && wrapperRef.current) {
      setPopupStyle(
        computePopupStyle(
          position,
          anchorRef.current.getBoundingClientRect(),
          wrapperRef.current.getBoundingClientRect()
        )
      );
    }
  }, [visible, position]);

  return (
    <div
      ref={wrapperRef}
      className={`pkts-tooltip pkts-position-${position}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        className="pkts-tooltip-anchor"
        ref={anchorRef}
        aria-describedby={ariaId}
      >
        {anchor}
      </span>
      <div
        className={`pkts-tooltip-popup${visible ? "" : " pkts-hidden"}`}
        role="tooltip"
        id={ariaId}
        style={popupStyle}
      >
        <div className="pkts-tooltip-top">
          {showTitle && tooltipTitle && (
            <span className="pkts-tooltip-title">{tooltipTitle}</span>
          )}
          {showDismiss && (
            <button
              className="pkts-tooltip-close"
              aria-label="Dismiss tooltip"
              onClick={(e) => {
                e.stopPropagation();
                setVisible(false);
                onDismiss?.();
              }}
            >
              <X size={12} />
            </button>
          )}
        </div>
        {description && (
          <div className="pkts-tooltip-text">{description}</div>
        )}
        {showLearnMore && (
          <button
            className="pkts-tooltip-learn-more"
            onClick={(e) => {
              e.stopPropagation();
              onLearnMore?.();
            }}
          >
            Learn more
          </button>
        )}
      </div>
    </div>
  );
}

PktsTooltip.displayName = "PktsTooltip";

export default PktsTooltip;
