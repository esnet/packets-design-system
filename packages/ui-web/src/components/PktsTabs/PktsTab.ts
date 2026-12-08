import { SlottedComponent } from "../../lib/SlottedComponent";

export class PktsTab extends SlottedComponent {
  static tagName = "pkts-tab";

  static get observedAttributes() {
    return ["active", "variant", "href", "label"];
  }

  get isActive(): boolean {
    return this.hasAttribute("active");
  }

  set isActive(value: boolean) {
    this.toggleAttribute("active", value);
  }

  get variant(): "default" | "branded" {
    return this.getAttribute("variant") === "branded" ? "branded" : "default";
  }

  set variant(value: "default" | "branded") {
    this.setAttribute("variant", value);
  }

  get href(): string {
    return this.getAttribute("href") ?? "";
  }

  set href(value: string) {
    if (value) this.setAttribute("href", value);
    else this.removeAttribute("href");
  }

  get label(): string {
    return this.getAttribute("label") ?? "";
  }

  set label(value: string) {
    if (value) this.setAttribute("label", value);
    else this.removeAttribute("label");
  }

  private aEl!: HTMLAnchorElement;

  protected _renderInitial(): void {
    this.classList.add("pkts-tab");
    this.innerHTML = `<a class="copy"><slot></slot></a>`;
    this.aEl = this.querySelector("a")!;
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) this.render();
  }

  protected render(): void {
    this.classList.toggle("pkts-active", this.isActive);
    this.classList.toggle("pkts-branded", this.variant === "branded");

    if (this.href) this.aEl.setAttribute("href", this.href);
    else this.aEl.removeAttribute("href");

    if (this.label) this.aEl.textContent = this.label;
  }
}

customElements.define(PktsTab.tagName, PktsTab);
