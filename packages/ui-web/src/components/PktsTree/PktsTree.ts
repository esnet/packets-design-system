import { PktsTreeProps } from "./PktsTree.types";

export class PktsTree extends HTMLElement implements PktsTreeProps {
  static tagName = "pkts-tree";
  static observedAttributes = [
    "content",
    "initially-open",
    "active",
    "always-open",
    "disabled",
  ];

  private initialized = false;
  private slotChildren: Node[] = [];
  private list: HTMLElement | null = null;
  private chevron: HTMLElement | null = null;
  private folderIcon: HTMLElement | null = null;
  private _isOpen = false;

  get content(): string {
    return this.getAttribute("content") ?? "";
  }

  get initiallyOpen(): boolean {
    return this.getAttribute("initially-open") !== "false";
  }

  get active(): boolean {
    return this.hasAttribute("active");
  }

  get alwaysOpen(): boolean {
    return this.hasAttribute("always-open");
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
    this._isOpen = this.alwaysOpen || this.initiallyOpen;
    this.initialized = true;
    this.render();
  }

  private _makeIcon(name: string, extraClass: string): HTMLElement {
    const icon = document.createElement("pkts-icon");
    icon.setAttribute("name", name);
    icon.setAttribute("size", "control");
    icon.setAttribute("class", `icon ${extraClass}`);
    return icon;
  }

  private render(): void {
    if (this.alwaysOpen) this._isOpen = true;

    this.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = [
      "pkts-tree",
      this.active ? "active" : "",
      this.disabled ? "disabled" : "",
    ]
      .filter(Boolean)
      .join(" ");

    // Section row
    const section = document.createElement("section");
    section.className = "section-row";

    // Accordion chevron — swaps name on toggle instead of rotating
    this.chevron = this._makeIcon(
      this._isOpen ? "chevron-down" : "chevron-right",
      "accordion-indicator",
    );
    if (!this.alwaysOpen && !this.disabled) {
      this.chevron.addEventListener("click", () => this._toggle());
    }
    section.appendChild(this.chevron);

    const contentWrapper = document.createElement("section");
    contentWrapper.className = "content-wrapper";

    // Folder icon — swaps to folder-open when expanded
    this.folderIcon = this._makeIcon(this._isOpen ? "folder-open" : "folder", "groupIcon");
    if (!this.disabled) {
      this.folderIcon.addEventListener("click", () => this._toggle());
    }
    contentWrapper.appendChild(this.folderIcon);

    // Content label
    const content = document.createElement("section");
    content.className = "content";
    if (this.content) {
      const contentDiv = document.createElement("div");
      contentDiv.textContent = this.content;
      content.appendChild(contentDiv);
    }
    contentWrapper.appendChild(content);

    section.appendChild(contentWrapper);
    wrapper.appendChild(section);

    // Children list
    this.list = document.createElement("ul");
    this.list.className = "list";
    this.list.style.display = this._isOpen ? "" : "none";
    this.slotChildren.forEach((child) => this.list!.appendChild(child));
    wrapper.appendChild(this.list);

    this.appendChild(wrapper);
  }

  private _toggle(): void {
    if (this.alwaysOpen || this.disabled) return;
    this._isOpen = !this._isOpen;
    if (this.chevron) {
      this.chevron.setAttribute("name", this._isOpen ? "chevron-down" : "chevron-right");
    }
    if (this.folderIcon) {
      this.folderIcon.setAttribute("name", this._isOpen ? "folder-open" : "folder");
    }
    if (this.list) {
      this.list.style.display = this._isOpen ? "" : "none";
    }
  }
}

customElements.define(PktsTree.tagName, PktsTree);
