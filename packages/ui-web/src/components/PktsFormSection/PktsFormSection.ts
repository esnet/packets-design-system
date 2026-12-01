import { SlottedComponent } from "../../lib/SlottedComponent";
import type { PktsFormSectionProps } from "./PktsFormSection.types";

export class PktsFormSection
  extends SlottedComponent
  implements PktsFormSectionProps
{
  static tagName = "pkts-form-section";

  static get observedAttributes(): string[] {
    return ["title", "use-column-layout", "readonly", "border", "background"];
  }

  get title(): string {
    return this.getAttribute("title") ?? "";
  }

  set title(value: string) {
    this.setAttribute("title", value);
  }

  get useColumnLayout(): boolean {
    const value = this.getAttribute("use-column-layout");
    return value !== null && value !== "false";
  }

  set useColumnLayout(value: boolean) {
    this.toggleAttribute("use-column-layout", value);
  }

  get readonly(): boolean {
    return this.hasAttribute("readonly");
  }

  set readonly(value: boolean) {
    this.toggleAttribute("readonly", value);
  }

  get border(): boolean {
    return this.hasAttribute("border");
  }

  set border(value: boolean) {
    this.toggleAttribute("border", value);
  }

  get background(): 'none' | 'surface-1' | 'surface-2' {
    const value = this.getAttribute("background");
    if (value === 'none' || value === 'surface-2') return value;
    return 'surface-1';
  }

  set background(value: 'none' | 'surface-1' | 'surface-2') {
    this.setAttribute("background", value);
  }

  private sectionEl?: HTMLElement;
  private titleSlotEl?: HTMLDivElement;
  private formSlotEl?: HTMLDivElement;
  private titleEl?: HTMLHeadingElement;

  private readonlyControls = new Set<HTMLElement>();
  private childrenObserver?: MutationObserver;

  connectedCallback(): void {
    super.connectedCallback();

    this.syncReadonlyControls();

    if (!this.childrenObserver) {
      this.childrenObserver = new MutationObserver(() => {
        this.syncReadonlyControls();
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
    _name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue !== newValue) {
      this.render();
    }
  }

  protected _renderInitial(): void {
    this.innerHTML = `
      <section class="pkts-form-section">
        <div class="title-slot"></div>
        <div class="form-slot">
          <slot></slot>
        </div>
      </section>
    `;

    this.sectionEl = this.querySelector(".pkts-form-section")!;
    this.titleSlotEl = this.querySelector(".title-slot")!;
    this.formSlotEl = this.querySelector(".form-slot")!;

    this.render();
  }

  protected render(): void {
    if (
      !this.sectionEl ||
      !this.titleSlotEl ||
      !this.formSlotEl
    ) {
      return;
    }

    const useGrid = this.useColumnLayout;
    const title = this.title;

    this.sectionEl.classList.toggle("pkts-form-section--border", this.border);
    const bg = this.background;
    this.sectionEl.classList.toggle("pkts-form-section--bg-none", bg === 'none');
    this.sectionEl.classList.toggle("pkts-form-section--bg-surface-1", bg === 'surface-1');
    this.sectionEl.classList.toggle("pkts-form-section--bg-surface-2", bg === 'surface-2');
    this.sectionEl.classList.toggle("packets-grid", useGrid);
    this.titleSlotEl.classList.toggle(
      "grid-col-3",
      useGrid && Boolean(title),
    );
    this.formSlotEl.classList.toggle(
      "grid-col-9",
      useGrid && Boolean(title),
    );
    this.formSlotEl.classList.toggle(
      "grid-col-12",
      useGrid && !title,
    );

    this.titleSlotEl.hidden = !title;

    if (!title) {
      this.titleEl?.remove();
      this.titleEl = undefined;
    } else {
      if (!this.titleEl) {
        this.titleEl = document.createElement("h4");
        this.titleSlotEl.append(this.titleEl);
      }

      this.titleEl.textContent = title;
    }

    this.syncReadonlyControls();
  }

  private syncReadonlyControls(): void {
    // These are the generated form controls, such as
    // <pkts-form-input-text> and <pkts-form-input-select>.
    const controls = [...this.querySelectorAll<HTMLElement>("*")].filter(
      (element) => element.localName.startsWith("pkts-form-input-"),
    );

    if (this.readonly) {
      for (const control of controls) {
        if (!control.hasAttribute("readonly")) {
          control.setAttribute("readonly", "");
          this.readonlyControls.add(control);
        }
      }

      return;
    }

    // Only undo readonly attributes added by this section.
    for (const control of this.readonlyControls) {
      control.removeAttribute("readonly");
    }

    this.readonlyControls.clear();
  }
}

customElements.define(
  PktsFormSection.tagName,
  PktsFormSection,
);