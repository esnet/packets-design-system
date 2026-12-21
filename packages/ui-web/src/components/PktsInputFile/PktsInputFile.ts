import { PktsIcon } from "../PktsIcon/PktsIcon";
import { PktsIconButton } from "../PktsIconButton/PktsIconButton";
import { PktsButton } from "../PktsButton/PktsButton";
import { PktsInputFileProps } from "./PktsInputFile.types";

/**
 * File input with drag-and-drop zone or button-triggered selection.
 * Use `type="button"` for a compact inline trigger,
 * or `type="drop-zone"` (default) for a full drop target.
 */
export class PktsInputFile extends HTMLElement implements PktsInputFileProps {
  static tagName = "pkts-input-file";

  static get observedAttributes() {
    return [
      "type",
      "variant",
      "label",
      "show-filenames",
      "max-files",
      "accept",
      "multiple",
      "disabled",
    ];
  }

  private _files: File[] = [];
  private _connected = false;
  private _inputEl: HTMLInputElement | null = null;

  get type(): "button" | "drop-zone" {
    return (this.getAttribute("type") as "button" | "drop-zone") ?? "drop-zone";
  }
  set type(v: "button" | "drop-zone") {
    this.setAttribute("type", v);
  }

  get variant(): "default" | "branded" {
    return (this.getAttribute("variant") as "default" | "branded") ?? "default";
  }
  set variant(v: "default" | "branded") {
    this.setAttribute("variant", v ?? "default");
  }

  get label(): string {
    return this.getAttribute("label") ?? "";
  }
  set label(v: string) {
    this.setAttribute("label", v ?? "");
  }

  // Defaults to true; pass show-filenames="false" to hide
  get showFilenames(): boolean {
    return this.getAttribute("show-filenames") !== "false";
  }
  set showFilenames(v: boolean) {
    this.setAttribute("show-filenames", v ? "true" : "false");
  }

  get maxFiles(): number {
    const val = parseInt(this.getAttribute("max-files") ?? "", 10);
    return isNaN(val) ? Infinity : val;
  }
  set maxFiles(v: number) {
    isFinite(v)
      ? this.setAttribute("max-files", String(v))
      : this.removeAttribute("max-files");
  }

  get accept(): string {
    return this.getAttribute("accept") ?? "";
  }
  set accept(v: string) {
    this.setAttribute("accept", v ?? "");
  }

  get multiple(): boolean {
    return this.hasAttribute("multiple") || this.maxFiles > 1;
  }
  set multiple(v: boolean) {
    v ? this.setAttribute("multiple", "") : this.removeAttribute("multiple");
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(v: boolean) {
    v ? this.setAttribute("disabled", "") : this.removeAttribute("disabled");
  }

  connectedCallback(): void {
    this._connected = true;
    this._render();
  }

  attributeChangedCallback(
    _name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal !== newVal && this._connected) this._render();
  }

  private _render(): void {
    const maxFiles = this.maxFiles;
    const multipleAttr = this.multiple ? "multiple" : "";
    const acceptAttr = this.accept ? `accept="${this.accept}"` : "";
    const disabledAttr = this.disabled ? "disabled" : "";
    const disabledClass = this.disabled ? "pkts-disabled" : "";
    const filenamesHtml = this.showFilenames
      ? this._buildFilenamesHtml(maxFiles)
      : "";

    if (this.type === "button") {
      const btnVariant = this.variant === "branded" ? "branded" : "tertiary";
      const btnLabel = this.label || "Browse Files";
      this.innerHTML = `
        <div class="pkts-input-file-wrapper">
          <input class="pkts-input-file-hidden" type="file" ${multipleAttr} ${acceptAttr} ${disabledAttr} />
          <div class="pkts-input-file-button-row">
            <${PktsButton.tagName} class="pkts-input-file-btn" variant="${btnVariant}" ${disabledAttr}>
              <${PktsIcon.tagName} name="Upload" size="1em"></${PktsIcon.tagName}>
              ${btnLabel}
            </${PktsButton.tagName}>
            ${filenamesHtml}
          </div>
        </div>
      `;
    } else {
      const labelText =
        this.label || "Click to select files or drag and drop files here";
      this.innerHTML = `
        <div class="pkts-input-file-wrapper">
          <input class="pkts-input-file-hidden" type="file" ${multipleAttr} ${acceptAttr} ${disabledAttr} />
          <div class="pkts-input-file ${this.variant} ${disabledClass}">
            <${PktsIcon.tagName} name="Upload"></${PktsIcon.tagName}>
            <span>${labelText}</span>
          </div>
          ${filenamesHtml}
        </div>
      `;
    }

    this._inputEl = this.querySelector("input");
    this._attachListeners();
  }

  private _buildFilenamesHtml(maxFiles: number): string {
    if (!this._files.length) {
      const maxLabel = isFinite(maxFiles)
        ? ` (max ${maxFiles} file${maxFiles > 1 ? "s" : ""})`
        : "";
      return `
        <div class="pkts-input-file-filenames">
          <div class="pkts-input-file-filename-item">No File Chosen${maxLabel}</div>
        </div>
      `;
    }

    const items = this._files
      .map(
        (f, i) => `
        <div class="pkts-input-file-filename-item">
          <span>${f.name}</span>
          <${PktsIconButton.tagName}
            class="pkts-input-file-filename-trash"
            variant="simple"
            size="badge"
            aria-label="Remove file"
            data-index="${i}"
          ><${PktsIcon.tagName} name="trash-2"></${PktsIcon.tagName}></${PktsIconButton.tagName}>
        </div>
      `,
      )
      .join("");
    return `<div class="pkts-input-file-filenames">${items}</div>`;
  }

  private _refreshFilenames(): void {
    const existing = this.querySelector(".pkts-input-file-filenames");
    const html = this._buildFilenamesHtml(this.maxFiles);
    if (existing) {
      existing.outerHTML = html;
    } else {
      const target =
        this.querySelector(".pkts-input-file-button-row") ??
        this.querySelector(".pkts-input-file-wrapper");
      target?.insertAdjacentHTML("beforeend", html);
    }
    this._attachFilenameListeners();
  }

  private _attachListeners(): void {
    if (!this._inputEl || this.disabled) return;

    this._inputEl.addEventListener("change", () => {
      const files = this._inputEl?.files;
      if (!files || files.length > this.maxFiles) return;
      this._files = Array.from(files);
      if (this.showFilenames) this._refreshFilenames();
      this.dispatchEvent(new Event("change", { bubbles: true }));
    });

    if (this.type === "button") {
      const btn = this.querySelector(PktsButton.tagName);
      btn?.addEventListener("click", () => this._inputEl?.click());
    } else {
      const zone = this.querySelector(".pkts-input-file") as HTMLElement;
      zone?.addEventListener("click", () => this._inputEl?.click());
      zone?.addEventListener("dragover", (e) =>
        (e as DragEvent).preventDefault(),
      );
      zone?.addEventListener("drop", (e) => {
        const de = e as DragEvent;
        de.preventDefault();
        const transferred = de.dataTransfer?.files;
        if (!transferred || transferred.length > this.maxFiles) return;
        if (this._inputEl) this._inputEl.files = transferred;
        this._files = Array.from(transferred);
        if (this.showFilenames) this._refreshFilenames();
        this.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }

    this._attachFilenameListeners();
  }

  private _attachFilenameListeners(): void {
    this.querySelector(".pkts-input-file-filenames")?.addEventListener(
      "click",
      (e) => {
        const icon = (e.target as HTMLElement).closest(
          "[data-index]",
        ) as HTMLElement | null;
        if (!icon) return;
        const idx = parseInt(icon.getAttribute("data-index") ?? "", 10);
        if (!isNaN(idx)) this._removeFile(idx);
      },
    );
  }

  private _removeFile(index: number): void {
    this._files = this._files.filter((_, i) => i !== index);
    const dt = new DataTransfer();
    this._files.forEach((f) => dt.items.add(f));
    if (this._inputEl) this._inputEl.files = dt.files;
    if (this.showFilenames) this._refreshFilenames();
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

customElements.define(PktsInputFile.tagName, PktsInputFile);
