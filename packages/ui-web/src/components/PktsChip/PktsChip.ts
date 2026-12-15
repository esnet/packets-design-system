import { SlottedComponent } from "../../lib/SlottedComponent";
import { PktsChipProps } from "./PktsChip.types";
import { PktsIconButton } from "../PktsIconButton/PktsIconButton";

export class PktsChip extends SlottedComponent implements PktsChipProps {
  static tagName = "pkts-chip";

  static get observedAttributes() {
    return ["variant", "rounded", "disabled", "deletable", "interactable"];
  }

  get variant(): "default" | "outlined" {
    return (this.getAttribute("variant") as any) ?? "default";
  }
  set variant(v: "default" | "outlined") {
    this.setAttribute("variant", v ?? "default");
  }

  get interactable(): boolean {
    return this.hasAttribute("interactable");
  }
  set interactable(v: boolean) {
    v ? this.setAttribute("interactable", "") : this.removeAttribute("interactable");
  }

  get rounded(): boolean {
    return this.hasAttribute("rounded");
  }
  set rounded(v: boolean) {
    v ? this.setAttribute("rounded", "") : this.removeAttribute("rounded");
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    v ? this.setAttribute("disabled", "") : this.removeAttribute("disabled");
  }

  get deletable(): boolean {
    return this.hasAttribute("deletable");
  }
  set deletable(v: boolean) {
    v ? this.setAttribute("deletable", "") : this.removeAttribute("deletable");
  }

  private chipEl!: HTMLSpanElement;
  private deleteIconEl?: HTMLElement;
  onDelete?: () => void;

  constructor() {
    super();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._attachEventListeners();
  }

  disconnectedCallback(): void {
    this.chipEl?.removeEventListener("click", this._handleClick);
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) this.render();
  }

  protected _renderInitial(): void {
    this.innerHTML = `
      <span class="pkts-chip">
        <slot></slot>
      </span>
    `;

    this.chipEl = this.querySelector("span")!;

    if (this.deletable || this.onDelete) {
      this._addDeleteIcon();
    }

    this._attachEventListeners();
  }

  private _addDeleteIcon(): void {
    if (!this.deleteIconEl) {
      this.deleteIconEl = document.createElement(PktsIconButton.tagName);
      this.deleteIconEl.setAttribute("variant", "simple");
      this.deleteIconEl.setAttribute("size", "small");
      this.deleteIconEl.classList.add("delete-icon");
      const icon = document.createElement("pkts-icon");
      icon.setAttribute("name", "x");
      this.deleteIconEl.appendChild(icon);
      this.chipEl.appendChild(this.deleteIconEl);
    }
  }

  private _removeDeleteIcon(): void {
    if (this.deleteIconEl) {
      this.deleteIconEl.remove();
      this.deleteIconEl = undefined;
    }
  }

  private _attachEventListeners(): void {
    if (this.chipEl) {
      this.chipEl.addEventListener("click", this._handleClick);
    }
  }

  private _handleClick = (e: Event) => {
    if (this.disabled) {
      e.preventDefault();
      return;
    }
    if (this.deletable || this.onDelete) {
      this.dispatchEvent(
        new CustomEvent("delete", { bubbles: true, cancelable: true }),
      );

      if (this.onDelete) {
        this.onDelete();
      } else {
        this.remove();
      }
    }
  };

  protected render(): void {
    if (!this.chipEl) return;

    const classes = ["pkts-chip"];

    if (this.variant === "outlined") classes.push("pkts-outlined");
    if (this.rounded) classes.push("pkts-rounded");
    if (this.interactable) classes.push("pkts-interactable");
    if (this.disabled) classes.push("pkts-disabled");

    this.chipEl.className = classes.join(" ");

    if (this.disabled) {
      this.chipEl.setAttribute("aria-disabled", "true");
    } else {
      this.chipEl.removeAttribute("aria-disabled");
    }

    const isInteractive = this.interactable || this.deletable || !!this.onDelete;
    if (isInteractive) {
      this.chipEl.setAttribute("role", "button");
      this.chipEl.setAttribute("tabindex", "0");
    } else {
      this.chipEl.removeAttribute("role");
      this.chipEl.removeAttribute("tabindex");
    }

    if (this.deletable || this.onDelete) {
      this._addDeleteIcon();
    } else {
      this._removeDeleteIcon();
    }
  }
}

customElements.define(PktsChip.tagName, PktsChip);
