import { PktsInputText } from "../PktsInputText/PktsInputText";
import { PktsInputCheckboxProps } from "./PktsInputCheckbox.types";

export class PktsInputCheckbox extends PktsInputText implements PktsInputCheckboxProps {
  static tagName = "pkts-input-checkbox";

  static get observedAttributes() {
    return [...super.observedAttributes, "checked", "variant"];
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }
  set checked(v: boolean) {
    v ? this.setAttribute("checked", "") : this.removeAttribute("checked");
    if (this.inputEl) this.inputEl.checked = v;
  }

  protected _renderInitial(): void {
    this.innerHTML = '<input type="checkbox">';
    this.inputEl = this.querySelector("input")!;
    // No containerEl — the input IS the styled element
    this.containerEl = this.inputEl as unknown as HTMLDivElement;
  }

  protected render(): void {
    if (!this.inputEl) return;

    const variant = this.getAttribute("variant") || "default";
    this.inputEl.className = [
      "pkts-input-checkbox",
      variant === "branded" ? "pkts-branded" : "",
      this.hasAttribute("error") ? "pkts-error" : "",
      this.getAttribute("class") || "",
    ]
      .filter(Boolean)
      .join(" ");

    this.inputEl.type = "checkbox";
    if (this.disabled) this.inputEl.setAttribute("disabled", "");
    else this.inputEl.removeAttribute("disabled");
    if (this.checked) this.inputEl.setAttribute("checked", "");
    else this.inputEl.removeAttribute("checked");
  }
}

customElements.define(PktsInputCheckbox.tagName, PktsInputCheckbox);
