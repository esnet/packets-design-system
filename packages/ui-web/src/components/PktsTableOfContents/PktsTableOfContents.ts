import { SectionLink } from "./PktsTableOfContents.types";

export class PktsTableOfContents extends HTMLElement {
  static tagName = "pkts-table-of-contents";
  static observedAttributes = ["title", "sections", "is-sticky"];

  private _sections: SectionLink[] = [];
  private initialized = false;

  get sections(): SectionLink[] {
    return this._sections;
  }

  set sections(value: SectionLink[]) {
    this._sections = value;
    if (this.initialized) this.render();
  }

  connectedCallback(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.render();
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal === newVal) return;
    if (name === "sections" && newVal) {
      try {
        this._sections = JSON.parse(newVal);
      } catch {
        this._sections = [];
      }
    }
    if (this.initialized) this.render();
  }

  private render(): void {
    const title = this.getAttribute("title") ?? "Table of Contents";
    const isSticky = this.hasAttribute("is-sticky");

    const nav = document.createElement("nav");
    nav.className = ["pkts-table-of-contents", isSticky ? "pkts-sticky" : ""]
      .filter(Boolean)
      .join(" ");

    const heading = document.createElement("h6");
    heading.textContent = title;
    nav.appendChild(heading);

    const ul = document.createElement("ul");
    this._sections.forEach((section) => {
      const li = document.createElement("li");
      if (section.active) li.classList.add("active");
      const a = document.createElement("a");
      a.classList.add('branded')
      a.href = section.href;
      a.target = section.target ?? "_top";
      a.textContent = section.children;
      li.appendChild(a);
      ul.appendChild(li);
    });
    nav.appendChild(ul);

    this.innerHTML = "";
    this.appendChild(nav);
  }
}

customElements.define(PktsTableOfContents.tagName, PktsTableOfContents);
