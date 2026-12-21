import { PktsTreeLeafProps } from "./PktsTreeLeaf.types";

export class PktsTreeLeaf extends HTMLElement implements PktsTreeLeafProps {
  static tagName = "pkts-tree-leaf";
  static observedAttributes = ["is-sublist", "active", "disabled"];

  private initialized = false;
  private slotChildren: Node[] = [];

  get isSublist(): boolean {
    return this.getAttribute("is-sublist") !== "false";
  }

  get active(): boolean {
    return this.hasAttribute("active");
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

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

  attributeChangedCallback(): void {
    if (this.initialized) this.render();
  }

  private initialize(): void {
    if (this.initialized) return;
    this.slotChildren = Array.from(this.childNodes);
    this.initialized = true;
    this.render();
  }

  private _makeIcon(name: string, extraClass: string): HTMLElement {
    // const wrapper = document.createElement("div");
    // wrapper.className = `icon ${extraClass}`;
    const icon = document.createElement("pkts-icon");
    icon.setAttribute("name", name);
    icon.setAttribute("size", "control");
    icon.setAttribute("class", `icon ${extraClass}`);
    return icon;
  }

  private render(): void {
    this.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = [
      "pkts-tree-leaf",
      this.isSublist ? "isSublist" : "",
      this.active ? "active" : "",
      this.disabled ? "disabled" : "",
    ]
      .filter(Boolean)
      .join(" ");

    if (this.isSublist) {
      wrapper.appendChild(this._makeIcon("corner-down-right", "sublistIcon"));
    }

    const contentWrapper = document.createElement("section");
    contentWrapper.className = "content-wrapper";

    contentWrapper.appendChild(this._makeIcon("file", "leafIcon"));

    const content = document.createElement("section");
    content.className = "content";
    this.slotChildren.forEach((child) => content.appendChild(child));
    contentWrapper.appendChild(content);

    wrapper.appendChild(contentWrapper);
    this.appendChild(wrapper);
  }
}

customElements.define(PktsTreeLeaf.tagName, PktsTreeLeaf);
