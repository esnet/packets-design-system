import { PktsBreadcrumbItem, PktsBreadcrumbsProps } from "./PktsBreadcrumbs.types";

export class PktsBreadcrumbs extends HTMLElement implements PktsBreadcrumbsProps {
  static tagName = "pkts-breadcrumbs";

  static get observedAttributes() {
    return ["breadcrumbs"];
  }

  get breadcrumbs(): PktsBreadcrumbItem[] {
    try {
      return JSON.parse(this.getAttribute("breadcrumbs") ?? "[]");
    } catch {
      return [];
    }
  }
  set breadcrumbs(v: PktsBreadcrumbItem[]) {
    this.setAttribute("breadcrumbs", JSON.stringify(v));
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(
    _name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal !== newVal) this.render();
  }

  private render(): void {
    const items = this.breadcrumbs;

    const ul = document.createElement("ul");
    ul.className = "pkts-breadcrumbs";

    items.forEach((item, index) => {
      const li = document.createElement("li");
      const isLast = index === items.length - 1;

      if (isLast) {
        // Current page — no link
        li.textContent = item.children;
      } else {
        const a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.children;
        li.appendChild(a);
      }

      ul.appendChild(li);
    });

    this.replaceChildren(ul);
  }
}

customElements.define(PktsBreadcrumbs.tagName, PktsBreadcrumbs);
