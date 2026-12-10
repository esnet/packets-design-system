import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { PktsAccordionProps } from "./PktsAccordion.types";
import { ChevronRight } from "lucide-react";

export function PktsAccordion({
  header,
  footer,
  variant = "primary",
  actionButtons,
  open: _open,
  className,
  children,
  ...props
}: PktsAccordionProps) {
  const [open, setOpen] = useState(_open ?? true);
  const bodyRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Keep internal state in sync if the parent changes the 'open' prop
  useEffect(() => {
    if (_open !== undefined) {
      setOpen(_open);
    }
  }, [_open]);

  const contentHeight = () => {
    const content = bodyRef.current?.firstElementChild as HTMLElement | null;
    return content ? content.offsetHeight : 0;
  };

  // Set initial height before first paint — no transition fires
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    body.style.height = open ? `${contentHeight()}px` : "0px";
  }, []);

  // Animate on every open/close toggle
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    body.style.height = open ? `${contentHeight()}px` : "0px";
  }, [open]);

  // Auto-adjust height when content resizes while open
  useEffect(() => {
    const body = bodyRef.current;
    const content = body?.firstElementChild as HTMLElement | null;
    if (!body || !content) return;
    const observer = new ResizeObserver(() => {
      if (openRef.current) {
        body.style.height = `${content.offsetHeight}px`;
      }
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={clsx(
        "pkts-accordion",
        variant && `pkts-${variant}`,
        open && "pkts-open",
        footer && "pkts-has-footer",
        className,
      )}
      {...props}
    >
      <div className="pkts-accordion-header">
        <h5 className="pkts-accordion-heading">
          <button
            aria-expanded={open}
            aria-controls={`accordion-content-${header}`}
            className="pkts-accordion-open-btn"
            onClick={() => setOpen(!open)}
          >
            <ChevronRight />
            {header}
          </button>
        </h5>
        {actionButtons && (
          <div className="pkts-accordion-action-btns">{actionButtons}</div>
        )}
      </div>

      <div className="pkts-accordion-body" ref={bodyRef}>
        <div
          id={`accordion-content-${header}`}
          aria-labelledby={`accordion-header-${header}`}
          className={clsx("pkts-accordion-content", variant === "branded" && "comfortable")}
        >
          {children}
        </div>
      </div>

      {footer && variant !== "inline" && (
        <footer className="pkts-accordion-footer">
          <span>{footer === true ? "" : footer}</span>
        </footer>
      )}
    </div>
  );
}

PktsAccordion.displayName = "PktsAccordion";
export default PktsAccordion;
