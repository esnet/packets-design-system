import { PktsIconButton } from "../PktsIconButton/PktsIconButton";
import type { PktsCopyToClipboardProps } from "./PktsCopyToClipboard.types";

export class PktsCopyToClipboard extends HTMLElement implements PktsCopyToClipboardProps {
  static tagName = "pkts-copy-to-clipboard";

  static get observedAttributes() {
    return ["target-id", "variant", "size", "disabled"];
  }

  get targetId(): string {
    return this.getAttribute("target-id") ?? "";
  }
  set targetId(v: string) {
    this.setAttribute("target-id", v);
  }

  get variant(): PktsCopyToClipboardProps["variant"] {
    return (this.getAttribute("variant") as PktsCopyToClipboardProps["variant"]) ?? "borderless";
  }
  set variant(v: PktsCopyToClipboardProps["variant"]) {
    this.setAttribute("variant", v ?? "borderless");
  }

  get size(): PktsCopyToClipboardProps["size"] {
    return (this.getAttribute("size") as PktsCopyToClipboardProps["size"]) ?? "medium";
  }
  set size(v: PktsCopyToClipboardProps["size"]) {
    this.setAttribute("size", v ?? "medium");
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    v ? this.setAttribute("disabled", "") : this.removeAttribute("disabled");
  }

  private initialized = false;
  private iconEl?: Element;
  private innerButtonEl?: HTMLButtonElement;
  private iconButtonEl?: Element;
  private copyTimer?: number;

  connectedCallback(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.render();
    this.addEventListener("click", () => this.handleCopy());
  }

  disconnectedCallback(): void {
    window.clearTimeout(this.copyTimer);
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal !== newVal) this.update();
  }

  private render(): void {
    this.innerHTML = `
      <${PktsIconButton.tagName} variant="${this.variant}" size="${this.size}" ${this.disabled ? "disabled" : ""}>
        <pkts-icon name="copy" aria-hidden="true"></pkts-icon>
      </${PktsIconButton.tagName}>
    `;

    this.iconButtonEl = this.querySelector(PktsIconButton.tagName) ?? undefined;
    this.iconEl = this.querySelector("pkts-icon") ?? undefined;

    const innerBtn = this.querySelector<HTMLButtonElement>("button");
    if (innerBtn) {
      this.innerButtonEl = innerBtn;
      innerBtn.setAttribute("aria-label", "Copy to clipboard");
    }
  }

  private update(): void {
    if (!this.initialized) return;
    if (!this.iconButtonEl) return;

    this.iconButtonEl.setAttribute("variant", this.variant ?? "borderless");
    this.iconButtonEl.setAttribute("size", this.size ?? "medium");

    if (this.disabled) {
      this.iconButtonEl.setAttribute("disabled", "");
    } else {
      this.iconButtonEl.removeAttribute("disabled");
    }
  }

  private async handleCopy(): Promise<void> {
    const target = this.targetId ? document.getElementById(this.targetId) : null;
    const text = target?.textContent ?? "";

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }

    this.iconEl?.setAttribute("name", "check");
    this.innerButtonEl?.setAttribute("aria-label", "Copied");

    window.clearTimeout(this.copyTimer);
    this.copyTimer = window.setTimeout(() => {
      this.iconEl?.setAttribute("name", "copy");
      this.innerButtonEl?.setAttribute("aria-label", "Copy to clipboard");
    }, 1000);
  }
}

customElements.define(PktsCopyToClipboard.tagName, PktsCopyToClipboard);
