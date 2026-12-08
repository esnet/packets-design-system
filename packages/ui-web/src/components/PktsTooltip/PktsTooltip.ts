import { PktsTooltipProps, PktsTooltipPosition } from "./PktsTooltip.types";

const VALID_POSITIONS: PktsTooltipPosition[] = [
  "top-right", "top-center", "top-left",
  "bottom-right", "bottom-center", "bottom-left",
  "right-top", "right-center", "right-bottom",
];

export class PktsTooltip extends HTMLElement implements PktsTooltipProps {
  static tagName = "pkts-tooltip";

  static get observedAttributes() {
    return [
      "position",
      "tooltip-title",
      "show-title",
      "description",
      "show-dismiss",
      "show-learn-more",
      "tooltip-id",
    ];
  }

  get position(): PktsTooltipPosition {
    const val = this.getAttribute("position") as PktsTooltipPosition;
    return VALID_POSITIONS.includes(val) ? val : "top-right";
  }
  set position(v: PktsTooltipPosition) {
    this.setAttribute("position", v);
  }

  get tooltipTitle(): string {
    return this.getAttribute("tooltip-title") ?? "";
  }
  set tooltipTitle(v: string) {
    if (v) this.setAttribute("tooltip-title", v);
    else this.removeAttribute("tooltip-title");
  }

  get showTitle(): boolean {
    return this.hasAttribute("show-title");
  }
  set showTitle(v: boolean) {
    this.toggleAttribute("show-title", v);
  }

  get description(): string {
    return this.getAttribute("description") ?? "";
  }
  set description(v: string) {
    if (v) this.setAttribute("description", v);
    else this.removeAttribute("description");
  }

  get showDismiss(): boolean {
    return this.hasAttribute("show-dismiss");
  }
  set showDismiss(v: boolean) {
    this.toggleAttribute("show-dismiss", v);
  }

  get showLearnMore(): boolean {
    return this.hasAttribute("show-learn-more");
  }
  set showLearnMore(v: boolean) {
    this.toggleAttribute("show-learn-more", v);
  }

  get tooltipId(): string {
    return this.getAttribute("tooltip-id") ?? "";
  }
  set tooltipId(v: string) {
    if (v) this.setAttribute("tooltip-id", v);
    else this.removeAttribute("tooltip-id");
  }

  private _uid = `tooltip-${Math.random().toString(16).slice(4)}`;
  private _popupEl: HTMLDivElement | null = null;
  private _initialized = false;

  connectedCallback(): void {
    if (!this._initialized) {
      this._initialized = true;
      this.addEventListener("mouseenter", this._show);
      this.addEventListener("mouseleave", this._hide);
    }
    this.render();
  }

  attributeChangedCallback(
    _name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal === newVal || !this._initialized) return;
    this.render();
  }

  private _show = (): void => {
    this._popupEl?.classList.remove("pkts-hidden");
  };

  private _hide = (): void => {
    this._popupEl?.classList.add("pkts-hidden");
  };

  private render(): void {
    const id = this.tooltipId || this._uid;

    // Host carries position class
    this.className = `pkts-tooltip pkts-position-${this.position}`;

    // Anchor — default info icon
    const anchorDiv = document.createElement("div");
    anchorDiv.className = "pkts-tooltip-anchor";
    anchorDiv.setAttribute("aria-describedby", id);

    const icon = document.createElement("pkts-icon");
    icon.setAttribute("name", "info");
    icon.setAttribute("size", "inline");
    anchorDiv.appendChild(icon);

    // Popup (hidden by default)
    const popup = document.createElement("div");
    popup.className = "pkts-tooltip-popup pkts-hidden";
    popup.setAttribute("role", "tooltip");
    popup.setAttribute("id", id);

    // Top row: title + optional dismiss button
    const top = document.createElement("div");
    top.className = "pkts-tooltip-top";

    if (this.showTitle && this.tooltipTitle) {
      const titleEl = document.createElement("span");
      titleEl.className = "pkts-tooltip-title";
      titleEl.textContent = this.tooltipTitle;
      top.appendChild(titleEl);
    }

    if (this.showDismiss) {
      const closeBtn = document.createElement("button");
      closeBtn.className = "pkts-tooltip-close";
      closeBtn.setAttribute("aria-label", "Dismiss tooltip");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._hide();
        this.dispatchEvent(new CustomEvent("pkts-close", { bubbles: true }));
      });
      top.appendChild(closeBtn);
    }

    popup.appendChild(top);

    // Body text
    const textEl = document.createElement("div");
    textEl.className = "pkts-tooltip-text";
    textEl.textContent = this.description;
    popup.appendChild(textEl);

    // Learn more button
    if (this.showLearnMore) {
      const learnMore = document.createElement("button");
      learnMore.className = "pkts-tooltip-learn-more";
      learnMore.textContent = "Learn more";
      learnMore.addEventListener("click", (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent("pkts-learn-more", { bubbles: true }));
      });
      popup.appendChild(learnMore);
    }

    this._popupEl = popup;
    this.replaceChildren(anchorDiv, popup);
  }
}

customElements.define(PktsTooltip.tagName, PktsTooltip);
