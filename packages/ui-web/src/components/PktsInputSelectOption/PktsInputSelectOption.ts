export class PktsInputSelectOption extends HTMLElement {
  static tagName = "pkts-input-select-option";
  static observedAttributes = ["value", "disabled", "selected", "show-icon"];

  private _btn: HTMLButtonElement | null = null;
  private _initialized = false;

  get value(): string {
    return this.getAttribute("value") ?? this.textContent?.trim() ?? "";
  }

  set value(v: string) {
    this.setAttribute("value", v);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(v: boolean) {
    this.toggleAttribute("disabled", v);
  }

  get selected(): boolean {
    return this.hasAttribute("selected");
  }

  set selected(v: boolean) {
    this.toggleAttribute("selected", v);
  }

  get showIcon(): boolean {
    return this.hasAttribute("show-icon");
  }

  set showIcon(v: boolean) {
    this.toggleAttribute("show-icon", v);
  }

  connectedCallback(): void {
    if (!this._initialized) {
      this._initialize();
      this._initialized = true;
    }
    this._render();
  }

  attributeChangedCallback(
    _name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal !== newVal && this._initialized) this._render();
  }

  private _initialize(): void {
    const label = this.textContent?.trim() ?? "";
    this.innerHTML = "";

    this._btn = document.createElement("button");
    this._btn.type = "button";
    this._btn.setAttribute("role", "option");

    const labelEl = document.createElement("span");
    labelEl.className = "pkts-input-select-option-label";
    labelEl.textContent = label;

    this._btn.appendChild(labelEl);
    this.appendChild(this._btn);

    this._btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!this.disabled) {
        this.dispatchEvent(
          new CustomEvent("pkts-option-select", {
            bubbles: true,
            composed: true,
            detail: { value: this.value, label },
          }),
        );
      }
    });
  }

  private _render(): void {
    if (!this._btn) return;

    this._btn.className = [
      "pkts-input-select-option",
      this.disabled ? "pkts-disabled" : "",
      this.selected ? "pkts-selected" : "",
    ]
      .filter(Boolean)
      .join(" ");

    this._btn.setAttribute("aria-selected", String(this.selected));
    this._btn.toggleAttribute("disabled", this.disabled);
    this._btn.setAttribute("value", this.value);

    // Sync icon — check/square before the label span
    const existing = this._btn.querySelector("pkts-icon");
    if (this.showIcon) {
      if (!existing) {
        const icon = document.createElement("pkts-icon");
        icon.setAttribute("name", this.selected ? "check" : "square");
        icon.setAttribute("size", "badge");
        icon.setAttribute("aria-hidden", "true");
        this._btn.insertBefore(icon, this._btn.firstChild);
      } else {
        existing.setAttribute("name", this.selected ? "check" : "square");
      }
    } else {
      existing?.remove();
    }
  }
}

customElements.define(PktsInputSelectOption.tagName, PktsInputSelectOption);
