import { SlottedComponent } from "../../lib/SlottedComponent";

export class PktsTabs extends SlottedComponent {
  static tagName = "pkts-tabs";

  static get observedAttributes() {
    return ["class", "variant", "branded"];
  }

  get variant(): "default" | "bordered" {
    return this.getAttribute("variant") === "bordered"
      ? "bordered"
      : "default";
  }

  set variant(value: "default" | "bordered") {
    this.setAttribute("variant", value);
  }

  private containerEl!: HTMLDivElement;
  private childrenObserver?: MutationObserver;

  connectedCallback(): void {
    super.connectedCallback();

    this.syncBrandedTabs();

    if (!this.childrenObserver) {
      this.childrenObserver = new MutationObserver(() => {
        this.syncBrandedTabs();
      });
    }

    this.childrenObserver.observe(this, {
      childList: true,
      subtree: true,
    });
  }

  disconnectedCallback(): void {
    this.childrenObserver?.disconnect();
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
      <div class="pkts-tabs">
        <slot></slot>
      </div>
    `;

    this.containerEl = this.querySelector("div")!;
    this.render();
  }

  protected render(): void {
    if (!this.containerEl) return;

    this.containerEl.className = [
      "pkts-tabs",
      this.getAttribute("class") || "",
      this.variant === "bordered" ? "pkts-has-border" : "",
    ]
      .filter(Boolean)
      .join(" ");

    this.syncBrandedTabs();
  }

  private syncBrandedTabs(): void {
    const tabs = [
      ...this.querySelectorAll<HTMLElement>(".pkts-tab, pkts-tab"),
    ];
  }
}

customElements.define(PktsTabs.tagName, PktsTabs);
