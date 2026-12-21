import { SlottedComponent } from "../../lib/SlottedComponent";
import { PktsIconButtonProps } from "./PktsIconButton.types";

export class PktsIconButton
  extends SlottedComponent
  implements PktsIconButtonProps
{
  static tagName = "pkts-icon-button";
  static get observedAttributes() {
    return ["class", "variant", "size", "disabled", "square"];
  }

  get variant():
    | "default"
    | "branded"
    | "fancy"
    | "destructive"
    | "borderless"
    | "minimal"
    | "simple"
    | "destructive" {
    return (this.getAttribute("variant") as any) ?? "secondary";
  }
  set variant(
    v:  "default" | "branded" | "fancy" | "destructive" | "borderless" | "minimal" | "simple",
  ) {
    this.setAttribute("variant", v ?? "secondary");
  }

  get size(): "xsmall" | "small" | "medium" | "large" {
    return (this.getAttribute("size") as any) ?? "medium";
  }
  set size(v: "xsmall" | "small" | "medium" | "large") {
    this.setAttribute("size", v);
  }


  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    v ? this.setAttribute("disabled", "") : this.removeAttribute("disabled");
  }

  get square(): boolean {
    return this.hasAttribute("square");
  }
  set square(v: boolean) {
    v ? this.setAttribute("square", "") : this.removeAttribute("square");
  }

  private buttonEl!: HTMLButtonElement;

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
    this.innerHTML = `
            <button type="button" ${this.disabled ? "disabled" : ""}>
                <slot></slot>
            </button>
        `;

    this.buttonEl = this.querySelector("button")!;
  }

  protected render(): void {
    if (!this.buttonEl) return;

    const sizeClass =
      this.size === "xsmall" ? "pkts-xsmall" :
      (this.getAttribute("size") === "badge" ? "pkts-badge" :
      this.size === "small" ? "pkts-small" :
      this.size === "large" ? "pkts-large" :
      "");

    this.buttonEl.className = [
      "pkts-icon-button",
      `pkts-${this.variant}`,
      sizeClass,
      this.square ? "pkts-square" : "",
      this.getAttribute("class") || "",
    ]
      .filter(Boolean)
      .join(" ");

    if (this.disabled) {
      this.buttonEl.setAttribute("disabled", "");
    } else {
      this.buttonEl.removeAttribute("disabled");
    }

    const iconSize =
      this.size === "large" ? "standalone" :
      this.size === "small" ? "control" :
      (this.size === "xsmall" || this.getAttribute("size") === "badge") ? "badge" :
      "inline";
    this.querySelectorAll("pkts-icon").forEach((el) =>
      el.setAttribute("size", iconSize),
    );
  }
}

customElements.define(PktsIconButton.tagName, PktsIconButton);
