import { PktsInputRowProps, PktsInputRowLabelPlacement } from "./PktsInputRow.types";

const VALID_PLACEMENTS: PktsInputRowLabelPlacement[] = ["top", "left", "right", "bottom"];

export class PktsInputRow extends HTMLElement implements PktsInputRowProps {
  static tagName = "pkts-input-row";

  static get observedAttributes() {
    return [
      "label",
      "label-placement",
      "required",
      "disabled",
      "tooltip",
      "error-message",
      "success-message",
      "warning-message",
    ];
  }

  get label(): string {
    return this.getAttribute("label") ?? "";
  }
  set label(v: string) {
    this.setAttribute("label", v);
  }

  get labelPlacement(): PktsInputRowLabelPlacement {
    const val = this.getAttribute("label-placement") as PktsInputRowLabelPlacement;
    return VALID_PLACEMENTS.includes(val) ? val : "top";
  }
  set labelPlacement(v: PktsInputRowLabelPlacement) {
    this.setAttribute("label-placement", v);
  }

  get required(): boolean {
    return this.hasAttribute("required");
  }
  set required(v: boolean) {
    this.toggleAttribute("required", v);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    this.toggleAttribute("disabled", v);
  }

  get tooltip(): string {
    return this.getAttribute("tooltip") ?? "";
  }
  set tooltip(v: string) {
    if (v) this.setAttribute("tooltip", v);
    else this.removeAttribute("tooltip");
  }

  get errorMessage(): string {
    return this.getAttribute("error-message") ?? "";
  }
  set errorMessage(v: string) {
    if (v) this.setAttribute("error-message", v);
    else this.removeAttribute("error-message");
  }

  get successMessage(): string {
    return this.getAttribute("success-message") ?? "";
  }
  set successMessage(v: string) {
    if (v) this.setAttribute("success-message", v);
    else this.removeAttribute("success-message");
  }

  get warningMessage(): string {
    return this.getAttribute("warning-message") ?? "";
  }
  set warningMessage(v: string) {
    if (v) this.setAttribute("warning-message", v);
    else this.removeAttribute("warning-message");
  }

  private _inputNodes: Node[] = [];
  private initialized = false;

  connectedCallback(): void {
    if (this.initialized) return;

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.initialize(), {
        once: true,
      });
      return;
    }

    this.initialize();
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal === newVal || !this.initialized) return;

    // Re-capture user's input nodes, excluding generated header/label/footer
    this._inputNodes = Array.from(this.childNodes).filter((node) => {
      if (node instanceof Element) {
        return (
          !node.classList.contains("pkts-input-label") &&
          !node.classList.contains("pkts-input-row-header") &&
          !node.classList.contains("pkts-input-row-footer")
        );
      }
      return false;
    });

    this.render();
  }

  private initialize(): void {
    if (this.initialized) return;
    this._inputNodes = Array.from(this.childNodes);
    this.initialized = true;
    this.render();
  }

  private render(): void {
    if (!this.initialized) return;

    // The host element is the flex container
    this.className = `pkts-input-row pkts-label-${this.labelPlacement}`;

    // Label element
    const labelEl = document.createElement("div");
    labelEl.className = "pkts-input-label";
    if (this.disabled) labelEl.classList.add("pkts-disabled");
    labelEl.appendChild(document.createTextNode(this.label));

    // Header: wraps label + tooltip when tooltip is set, otherwise just label
    let headerNode: Node;
    if (this.tooltip) {
      const header = document.createElement("div");
      header.className = "pkts-input-row-header";

      header.appendChild(labelEl);

      const tooltipEl = document.createElement("pkts-tooltip");
      tooltipEl.setAttribute("description", this.tooltip);
      header.appendChild(tooltipEl);

      headerNode = header;
    } else {
      headerNode = labelEl;
    }

    // Footer: required message (left) + status message (right)
    const statusText = this.errorMessage || this.successMessage || this.warningMessage;
    const statusType = this.errorMessage
      ? "pkts-error"
      : this.successMessage
        ? "pkts-success"
        : "pkts-warning";

    const children: Node[] = [headerNode, ...this._inputNodes];

    if (this.required || statusText) {
      const footer = document.createElement("div");
      footer.className = "pkts-input-row-footer";

      // Left slot — always rendered so space-between anchors the right slot correctly
      const leftMsg = document.createElement("span");
      leftMsg.className = "input-message";
      leftMsg.textContent = this.required ? "Required" : "";
      footer.appendChild(leftMsg);

      // Right slot
      if (statusText) {
        const statusMsg = document.createElement("span");
        statusMsg.className = `input-message pkts-input-row-status ${statusType}`;
        statusMsg.textContent = statusText;
        footer.appendChild(statusMsg);
      }

      children.push(footer);
    }

    this.replaceChildren(...children);
  }
}

customElements.define(PktsInputRow.tagName, PktsInputRow);
