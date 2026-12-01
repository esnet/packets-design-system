import { SlottedComponent } from "../../lib/SlottedComponent";
import { PktsCommaSeperatedListProps } from "./PktsCommaSeperatedList.types";

export class PktsCommaSeperatedList
  extends SlottedComponent
  implements PktsCommaSeperatedListProps
{
  static tagName = "pkts-comma-seperated-list";

  static get observedAttributes() {
    return ["class", "items"];
  }

  get items(): string[] {
    try {
      return JSON.parse(this.getAttribute("items") ?? "[]");
    } catch {
      return [];
    }
  }

  set items(value: string[]) {
    this.setAttribute("items", JSON.stringify(value));
  }

  private containerEl!: HTMLUListElement;

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) this.render();
  }

  protected _renderInitial(): void {
    this.innerHTML = `
      <ul class="pkts-comma-seperated-list">
        <slot></slot>
      </ul>
    `;

    this.containerEl = this.querySelector("ul")!;
  }

  protected render(): void {
    if (!this.containerEl) return;

    this.containerEl.className = [
      "pkts-comma-seperated-list",
      this.getAttribute("class") || "",
    ]
      .filter(Boolean)
      .join(" ");

    const items = this.items;
    if (items.length > 0) {
      this.containerEl.innerHTML = items
        .map((item) => `<li class="comma-separated-list-item">${item}</li>`)
        .join("");
    }
  }
}

customElements.define(PktsCommaSeperatedList.tagName, PktsCommaSeperatedList);
