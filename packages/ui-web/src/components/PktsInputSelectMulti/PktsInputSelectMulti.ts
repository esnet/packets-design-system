import type { PktsInputSelectMultiOption } from "./PktsInputSelectMulti.types";

interface NormalizedOption {
  value: string;
  label: string;
}

let nextId = 0;

function boldTokenInLabel(el: HTMLElement, text: string, token: string): void {
  if (!token) {
    el.textContent = text;
    return;
  }
  const index = text.toLowerCase().indexOf(token.toLowerCase());
  if (index === -1) {
    el.textContent = text;
    return;
  }
  const strong = document.createElement("strong");
  strong.textContent = text.slice(index, index + token.length);
  el.replaceChildren(
    document.createTextNode(text.slice(0, index)),
    strong,
    document.createTextNode(text.slice(index + token.length)),
  );
}

function normalizeOptions(value: unknown): NormalizedOption[] {
  if (!Array.isArray(value)) return [];

  const normalized: NormalizedOption[] = [];

  for (const item of value) {
    if (
      typeof item === "string" ||
      typeof item === "number" ||
      typeof item === "boolean"
    ) {
      const text = String(item);
      normalized.push({ value: text, label: text });
      continue;
    }

    if (!item || typeof item !== "object") continue;

    const option = item as Record<string, unknown>;
    const rawValue = option.value ?? option.const;
    const rawLabel = option.label ?? option.title ?? rawValue;

    if (rawValue === null || rawValue === undefined) continue;

    normalized.push({
      value: String(rawValue),
      label: String(rawLabel ?? ""),
    });
  }

  return normalized;
}

export class PktsInputSelectMulti extends HTMLElement {
  static tagName = "pkts-input-select-multi";

  static get observedAttributes(): string[] {
    return [
      "value",
      "placeholder",
      "variant",
      "disabled",
      "error",
      "loading",
      "options",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "aria-invalid",
    ];
  }

  private readonly _listboxId = `pkts-input-select-multi-options-${++nextId}`;

  private _jsonOptions: NormalizedOption[] = [];
  private _slottedOptions: NormalizedOption[] = [];
  private _filteredOptions: NormalizedOption[] = [];

  private get _options(): NormalizedOption[] {
    return [...this._slottedOptions, ...this._jsonOptions];
  }
  private _selectedValues: string[] = [];
  private _open = false;
  private _filterQuery = "";
  private _activeIndex = -1;

  private _containerEl?: HTMLDivElement;
  private _inputBoxEl?: HTMLDivElement;
  private _chipGroupEl?: HTMLElement;
  private _searchEl?: HTMLInputElement;
  private _actionBtnEl?: HTMLButtonElement;
  private _dropdownEl?: HTMLDivElement;

  get value(): string[] {
    return [...this._selectedValues];
  }

  set value(values: string[]) {
    this._selectedValues = Array.isArray(values) ? [...values] : [];
    this._syncChips();
    this._renderDropdown();
  }

  get placeholder(): string {
    return this.getAttribute("placeholder") ?? "Select options…";
  }

  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }

  get variant(): "default" | "branded" {
    return this.getAttribute("variant") === "branded" ? "branded" : "default";
  }

  set variant(value: "default" | "branded") {
    this.setAttribute("variant", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }

  get error(): boolean {
    return this.hasAttribute("error");
  }

  set error(value: boolean) {
    this.toggleAttribute("error", value);
  }

  get loading(): boolean {
    return this.hasAttribute("loading");
  }

  set loading(value: boolean) {
    this.toggleAttribute("loading", value);
  }

  get options(): PktsInputSelectMultiOption[] {
    return this._options.map((o) => ({ ...o }));
  }

  set options(value: PktsInputSelectMultiOption[]) {
    this._jsonOptions = normalizeOptions(value);
    this.render();
  }

  connectedCallback(): void {
    if (!this._containerEl) {
      this._readSlottedOptions();
      this._renderInitial();
    }

    const optionsAttr = this.getAttribute("options");
    if (optionsAttr !== null) {
      this._parseOptionsAttribute(optionsAttr);
    }

    const valueAttr = this.getAttribute("value");
    if (valueAttr !== null) {
      this._parseValueAttribute(valueAttr);
    }

    document.addEventListener("pointerdown", this._onDocumentPointerDown);
    this.render();
  }

  disconnectedCallback(): void {
    document.removeEventListener("pointerdown", this._onDocumentPointerDown);
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;

    if (name === "options") {
      this._parseOptionsAttribute(newValue);
    } else if (name === "value") {
      this._parseValueAttribute(newValue);
    }

    this.render();
  }

  private _readSlottedOptions(): void {
    this._slottedOptions = Array.from(
      this.querySelectorAll("pkts-input-select-option"),
    ).map((el) => ({
      value: el.getAttribute("value") ?? el.textContent?.trim() ?? "",
      label: el.textContent?.trim() ?? "",
    }));
  }

  private _parseOptionsAttribute(value: string | null): void {
    if (!value) {
      this._jsonOptions = [];
      return;
    }

    try {
      this._jsonOptions = normalizeOptions(JSON.parse(value));
    } catch {
      console.warn("pkts-input-select-multi: options must be a JSON array.");
      this._jsonOptions = [];
    }
  }

  private _parseValueAttribute(value: string | null): void {
    if (!value) {
      this._selectedValues = [];
      return;
    }

    try {
      const parsed = JSON.parse(value);
      this._selectedValues = Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      this._selectedValues = [];
    }
  }

  private _renderInitial(): void {
    this.innerHTML = `
      <div class="pkts-input-select-multi">
        <div class="pkts-input-select-multi-input-box">
          <pkts-chip-group class="pkts-input-select-multi-chips-wrapper"></pkts-chip-group>

          <input
            type="text"
            class="pkts-input-select-multi-search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-controls="${this._listboxId}"
            autocomplete="off"
          />

          <button
            type="button"
            class="pkts-input-select-multi-action"
            aria-label="Show options"
          >
            <pkts-icon name="chevron-down" aria-hidden="true"></pkts-icon>
          </button>
        </div>

        <div
          id="${this._listboxId}"
          class="pkts-input-select-multi-dropdown"
          role="listbox"
          aria-multiselectable="true"
          aria-hidden="true"
          inert
        ></div>
      </div>
    `;

    this._containerEl = this.querySelector(".pkts-input-select-multi")!;
    this._inputBoxEl = this.querySelector(
      ".pkts-input-select-multi-input-box",
    )!;
    this._chipGroupEl = this.querySelector(
      "pkts-chip-group.pkts-input-select-multi-chips-wrapper",
    )!;
    this._searchEl = this.querySelector(".pkts-input-select-multi-search")!;
    this._actionBtnEl = this.querySelector(
      ".pkts-input-select-multi-action",
    )!;
    this._dropdownEl = this.querySelector(
      ".pkts-input-select-multi-dropdown",
    )!;

    this._searchEl.addEventListener("click", this._onSearchClick);
    this._searchEl.addEventListener("input", this._onSearchInput);
    this._searchEl.addEventListener("keydown", this._onKeydown);
    this._actionBtnEl.addEventListener("click", this._onActionClick);
  }

  private _onSearchClick = (): void => {
    if (this.disabled || !this._searchEl) return;

    if (!this._open) {
      this._openDropdown(this._searchEl.value);
    }
  };

  private _onSearchInput = (): void => {
    if (this.disabled || !this._searchEl) return;

    this._openDropdown(this._searchEl.value);
  };

  private _onActionClick = (): void => {
    if (this.disabled || !this._searchEl) return;

    if (this._open) {
      this._closeDropdown();
    } else {
      this._openDropdown("");
      this._searchEl.focus();
    }
  };

  private _onDocumentPointerDown = (event: PointerEvent): void => {
    const target = event.target;

    if (target instanceof Node && !this.contains(target)) {
      this._closeDropdown();
    }
  };

  private _onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled || !this._searchEl) return;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();

        if (!this._open) {
          this._openDropdown("");
        }

        const count = this._filteredOptions.length;
        if (count === 0) return;

        let nextIndex: number;

        if (this._activeIndex === -1) {
          nextIndex = event.key === "ArrowDown" ? 0 : count - 1;
        } else if (event.key === "ArrowDown") {
          nextIndex = (this._activeIndex + 1) % count;
        } else {
          nextIndex = (this._activeIndex - 1 + count) % count;
        }

        this._setActiveIndex(nextIndex);
        break;
      }

      case "Home":
        if (this._open && this._filteredOptions.length > 0) {
          event.preventDefault();
          this._setActiveIndex(0);
        }
        break;

      case "End":
        if (this._open && this._filteredOptions.length > 0) {
          event.preventDefault();
          this._setActiveIndex(this._filteredOptions.length - 1);
        }
        break;

      case "Enter":
        if (this._open) {
          event.preventDefault();
          const activeOption = this._filteredOptions[this._activeIndex];
          if (activeOption) {
            this._toggleOption(activeOption);
          }
        }
        break;

      case "Escape":
        if (this._open) {
          event.preventDefault();
          this._closeDropdown();
        }
        break;

      case "Backspace":
        if (!this._searchEl.value && this._selectedValues.length > 0) {
          event.preventDefault();
          const last = this._selectedValues[this._selectedValues.length - 1];
          this._removeValue(last);
        }
        break;

      case "Tab":
        this._closeDropdown();
        break;
    }
  };

  private _openDropdown(filter: string): void {
    this._open = true;
    this._filterQuery = filter.trim().toLowerCase();

    this._filteredOptions = this._options.filter((option) =>
      option.label.toLowerCase().includes(this._filterQuery),
    );

    this._activeIndex = -1;

    this._renderDropdown();
    this._syncActionButton();
  }

  private _closeDropdown(): void {
    if (!this._open) return;

    this._open = false;
    this._filterQuery = "";
    this._activeIndex = -1;

    if (this._searchEl) {
      this._searchEl.value = "";
    }

    this._renderDropdown();
    this._syncActionButton();
  }

  private _toggleOption(option: NormalizedOption): void {
    const index = this._selectedValues.indexOf(option.value);

    if (index === -1) {
      this._selectedValues = [...this._selectedValues, option.value];
    } else {
      this._selectedValues = this._selectedValues.filter(
        (v) => v !== option.value,
      );
    }

    this._dispatchChange();
    this._syncChips();
    this._renderDropdown();
    this._searchEl?.focus();
  }

  private _removeValue(value: string): void {
    this._selectedValues = this._selectedValues.filter((v) => v !== value);
    this._dispatchChange();
    this._syncChips();
    this._renderDropdown();
  }

  private _dispatchChange(): void {
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { value: [...this._selectedValues] },
      }),
    );
  }

  private _syncChips(): void {
    if (!this._chipGroupEl || !this._searchEl) return;

    // Target the inner div that pkts-chip-group renders (SlottedComponent pattern)
    const chipContainer =
      this._chipGroupEl.querySelector(".pkts-chip-group") ?? this._chipGroupEl;

    chipContainer.querySelectorAll("pkts-chip").forEach((c) => c.remove());

    for (const val of this._selectedValues) {
      const option = this._options.find((o) => o.value === val);
      const label = option?.label ?? val;

      // Set textContent BEFORE appending so SlottedComponent saves it as slot content
      const chip = document.createElement("pkts-chip");
      chip.textContent = label;
      chip.setAttribute("deletable", "");
      if (this.disabled) chip.setAttribute("disabled", "");

      chip.addEventListener("delete", (e) => {
        e.stopPropagation();
        if (!this.disabled) this._removeValue(val);
      });

      chipContainer.appendChild(chip);
    }

    this._searchEl.placeholder =
      this._selectedValues.length === 0 ? this.placeholder : "";
  }

  private _syncActionButton(): void {
    const iconEl = this._actionBtnEl?.querySelector("pkts-icon");
    iconEl?.setAttribute("name", this._open ? "chevron-up" : "chevron-down");
    this._actionBtnEl?.setAttribute(
      "aria-label",
      this._open ? "Hide options" : "Show options",
    );
  }

  private _setActiveIndex(index: number): void {
    this._activeIndex = index;
    this._updateActiveOption();
  }

  private _updateActiveOption(): void {
    if (!this._searchEl || !this._dropdownEl) return;

    const options =
      this._dropdownEl.querySelectorAll<HTMLElement>('[role="option"]');

    options.forEach((option, index) => {
      option.classList.toggle("pkts-active", index === this._activeIndex);
    });

    const activeOption = options[this._activeIndex];

    if (activeOption) {
      this._searchEl.setAttribute(
        "aria-activedescendant",
        activeOption.id,
      );
      activeOption.scrollIntoView({ block: "nearest" });
    } else {
      this._searchEl.removeAttribute("aria-activedescendant");
    }
  }

  private _renderDropdown(): void {
    if (!this._dropdownEl || !this._searchEl) return;

    this._dropdownEl.classList.toggle(
      "pkts-open",
      this._open && !this.disabled,
    );
    this._dropdownEl.toggleAttribute(
      "inert",
      !this._open || this.disabled,
    );
    this._dropdownEl.setAttribute(
      "aria-hidden",
      String(!this._open || this.disabled),
    );

    this._searchEl.setAttribute(
      "aria-expanded",
      String(this._open && !this.disabled),
    );

    if (!this._open || this.disabled) {
      this._searchEl.removeAttribute("aria-activedescendant");
      return;
    }

    this._dropdownEl.replaceChildren();

    // Result info
    const resultInfo = document.createElement("span");
    resultInfo.className = "pkts-input-select-multi-result-info";

    if (this.loading) {
      resultInfo.textContent = "Loading...";
      this._dropdownEl.append(resultInfo);
      this._searchEl.removeAttribute("aria-activedescendant");
      return;
    }

    if (this._options.length === 0) {
      resultInfo.textContent = "No options available.";
      this._dropdownEl.append(resultInfo);
      this._searchEl.removeAttribute("aria-activedescendant");
      return;
    }

    if (!this._filterQuery) {
      resultInfo.textContent =
        "Showing all results. Type in the input above to search results.";
    } else {
      resultInfo.textContent = `${this._filteredOptions.length} result${this._filteredOptions.length !== 1 ? "s" : ""} for "${this._filterQuery}"`;
    }

    this._dropdownEl.append(resultInfo);

    if (this._filteredOptions.length === 0) {
      this._searchEl.removeAttribute("aria-activedescendant");
      return;
    }

    const optionsWrapper = document.createElement("div");
    optionsWrapper.className = "pkts-input-select-multi-dropdown-options";

    this._filteredOptions.forEach((option, index) => {
      const isSelected = this._selectedValues.includes(option.value);

      const div = document.createElement("div");
      div.id = `${this._listboxId}-option-${index}`;
      div.className = isSelected
        ? "pkts-input-option pkts-selected"
        : "pkts-input-option";
      div.setAttribute("role", "option");
      div.setAttribute("aria-selected", String(isSelected));
      div.tabIndex = -1;

      const iconEl = document.createElement("pkts-icon");
      iconEl.setAttribute("name", isSelected ? "check" : "square");
      iconEl.setAttribute("aria-hidden", "true");

      const labelEl = document.createElement("span");
      labelEl.className = "pkts-input-option-label";
      boldTokenInLabel(labelEl, option.label, this._filterQuery);

      div.append(iconEl, labelEl);

      div.addEventListener("click", () => {
        this._toggleOption(option);
      });

      optionsWrapper.append(div);
    });

    this._dropdownEl.append(optionsWrapper);
    this._updateActiveOption();
  }

  protected render(): void {
    if (
      !this._containerEl ||
      !this._inputBoxEl ||
      !this._chipGroupEl ||
      !this._searchEl ||
      !this._actionBtnEl ||
      !this._dropdownEl
    ) {
      return;
    }

    this._containerEl.className = [
      "pkts-input-select-multi",
      this.variant === "branded" ? "pkts-branded" : "",
      this.error ? "pkts-error" : "",
      this.disabled ? "pkts-disabled" : "",
    ]
      .filter(Boolean)
      .join(" ");

    if (this.disabled) {
      this._closeDropdown();
    }

    this._searchEl.disabled = this.disabled;

    for (const name of [
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "aria-invalid",
    ]) {
      const value = this.getAttribute(name);

      if (value === null) {
        this._searchEl.removeAttribute(name);
      } else {
        this._searchEl.setAttribute(name, value);
      }
    }

    this._actionBtnEl.disabled = this.disabled;
    this._syncActionButton();
    this._syncChips();

    if (this._open) {
      this._filteredOptions = this._options.filter((option) =>
        option.label.toLowerCase().includes(this._filterQuery),
      );

      if (this._activeIndex >= this._filteredOptions.length) {
        this._activeIndex = -1;
      }
    }

    this._renderDropdown();
  }
}

customElements.define(PktsInputSelectMulti.tagName, PktsInputSelectMulti);
