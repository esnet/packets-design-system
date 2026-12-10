import { SlottedComponent } from "../../lib/SlottedComponent";
import { PktsBadgeProps, PktsBadgeVariant } from "./PktsBadge.types";

export class PktsBadge extends SlottedComponent implements PktsBadgeProps {
  static tagName = "pkts-badge";

  static get observedAttributes() {
    return ["variant", "offset", "outline"];
  }

  private containerEl!: HTMLSpanElement;

  constructor() {
    super();
  }

  get variant(): PktsBadgeVariant | undefined {
    return (this.getAttribute("variant") as PktsBadgeVariant) ?? undefined;
  }
  set variant(v: PktsBadgeVariant | undefined) {
    if (v && v !== "default") this.setAttribute("variant", v);
    else this.removeAttribute("variant");
  }

  get offset(): boolean {
    return this.hasAttribute("offset");
  }
  set offset(v: boolean) {
    this.toggleAttribute("offset", v);
  }

  get outline(): boolean {
    return this.hasAttribute("outline");
  }
  set outline(v: boolean) {
    this.toggleAttribute("outline", v);
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) this.render();
  }

  protected _renderInitial(): void {
    this.innerHTML = `<span class="pkts-badge"><span class="label label-semibold"><slot></slot></span></span>`;
    this.containerEl = this.querySelector(".pkts-badge")!;
  }

  protected render(): void {
    if (!this.containerEl) return;

    this.containerEl.className = [
      "pkts-badge",
      this.variant && `pkts-${this.variant}`,
      this.offset && "pkts-offset",
      this.outline && "pkts-outline",
    ]
      .filter(Boolean)
      .join(" ");
  }
}

customElements.define(PktsBadge.tagName, PktsBadge);
