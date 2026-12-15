import { SlottedComponent } from "../../lib/SlottedComponent";
import { PktsButtonProps } from "./PktsButton.types";

export class PktsButton extends SlottedComponent implements PktsButtonProps {
  static tagName = "pkts-button";
  static get observedAttributes() {
    return [
      "class",
      "label",
      "variant",
      "type",
      "size",
      "fill",
      "disabled",
      "as",
      "href",
    ];
  }

  get class() {
    return this.getAttribute("class") ?? "";
  }
  set class(v: string) {
    this.setAttribute("class", v);
  }

  get label() {
    return this.getAttribute("label") ?? "";
  }
  set label(v: string) {
    this.setAttribute("label", v);
  }

  get variant():
    | "default"
    | "branded"
    | "gradient"
    | "destructive"
    | "success"
    | "minimal"
    | "access"
    | "borderless" {
    return (this.getAttribute("variant") as any) ?? "secondary";
  }
  set variant(
    v: "default" | "branded" | "gradient" | "destructive" | "success" | "minimal"| "access"| "borderless",
  ) {
    this.setAttribute("variant", v ?? "secondary");
  }

  get type(): "button" | "submit" | "reset" {
    return (this.getAttribute("type") as any) ?? "button";
  }
  set type(v: "button" | "submit" | "reset") {
    this.setAttribute("type", v);
  }

  get size(): "xsmall" | "small" | "medium" | "large" {
    return (this.getAttribute("size") as any) ?? "medium";
  }
  set size(v: "xsmall" | "small" | "medium" | "large") {
    this.setAttribute("size", v);
  }

  get fill() {
    return this.hasAttribute("fill");
  }
  set fill(v: boolean) {
    v ? this.setAttribute("fill", "") : this.removeAttribute("fill");
  }

  get disabled() {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    v ? this.setAttribute("disabled", "") : this.removeAttribute("disabled");
  }

  get as(): "button" | "a" {
    return (this.getAttribute("as") as any) ?? "button";
  }
  set as(v: "button" | "a") {
    this.setAttribute("as", v);
  }

  get href() {
    return this.getAttribute("href") ?? "";
  }
  set href(v: string) {
    this.setAttribute("href", v);
  }

  get onClick(): ((e: Event) => void) | undefined {
    return this._onClick;
  }
  set onClick(fn: ((e: Event) => void) | undefined) {
    if (fn && typeof fn === "function") {
      this._onClick = fn;
    }
  }

  protected buttonEl!: HTMLButtonElement | HTMLAnchorElement;
  protected childEl!: HTMLSlotElement;
  private _onClick?: (e: Event) => void;

  constructor() {
    super();
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) this.render();
  }

  protected _renderInitial(): void {
    const tag = this.as || "button";

    this.innerHTML = `
            <${tag} type='${this.type}' class="pkts-button">
                <slot></slot>
            </${tag}>
        `;
    this.buttonEl = this.querySelector(tag)!;
    this.childEl = this.querySelector("slot")!;
  }

  protected attachAttributes(): void {
    // tag-specific attributes
    if (this.as === "a") {
      const aEl = this.buttonEl as HTMLAnchorElement;
      if (this.href) aEl.href = this.href;
      if (this.disabled) {
        aEl.setAttribute("aria-disabled", "true");
        aEl.removeAttribute("href");
      } else {
        aEl.removeAttribute("aria-disabled");
      }
    } else {
      const btnEl = this.buttonEl as HTMLButtonElement;
      btnEl.type = this.type;
      if (this.disabled) btnEl.disabled = true;
      else btnEl.disabled = false;
    }
  }

  protected attachClickHandler(): void {
    if (!this.buttonEl || !this._onClick) return;
    this.buttonEl.removeEventListener("click", this._onClick);
    this.buttonEl.addEventListener("click", this._onClick);
  }

  protected render(): void {
    if (!this.buttonEl) return;

    const variant = this.variant;
    const fill = this.fill ? "pkts-fill" : "pkts-nofill";
    const size = this.size ? `pkts-${this.size}` : "";

    this.buttonEl.className = [
      "pkts-button",
      `pkts-${variant}`,
      fill,
      size,
      this.class,
    ]
      .filter(Boolean)
      .join(" ");

    // If label attribute is set and slot still exists, replace it with text
    if (this.label && this.buttonEl.querySelector("slot")) {
      const slot = this.buttonEl.querySelector("slot");
      if (slot) {
        slot.replaceWith(document.createTextNode(this.label));
      }
    }

    const iconSize =
      this.size === "large" ? "standalone" :
      this.size === "small" || this.size === "xsmall" ? "control" :
      "inline";
    this.querySelectorAll("pkts-icon").forEach((el) =>
      el.setAttribute("size", iconSize),
    );

    this.attachAttributes();
    this.attachClickHandler();
  }
}

customElements.define(PktsButton.tagName, PktsButton);
