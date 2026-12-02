import type { PktsInputSelectOption } from "./PktsInputSelect.types";

interface NormalizedOption {
  value: string;
  label: string;
}

let nextSelectId = 0;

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

export class PktsInputSelect extends HTMLElement {
  static tagName = "pkts-input-select";

  static get observedAttributes(): string[] {
    return [
      "value",
      "placeholder",
      "variant",
      "disabled",
      "error",
      "readonly",
      "options",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "aria-invalid",
    ];
  }

  private readonly _listboxId =
    `pkts-select-options-${++nextSelectId}`;

  private _jsonOptions: NormalizedOption[] = [];
  private _slottedOptions: NormalizedOption[] = [];
  private _filteredOptions: NormalizedOption[] = [];

  private get _options(): NormalizedOption[] {
    return [...this._slottedOptions, ...this._jsonOptions];
  }
  private _open = false;
  private _filterQuery = "";

  // -1 means no option is keyboard-active.
  private _activeIndex = -1;

  private _containerEl?: HTMLDivElement;
  private _inputBoxEl?: HTMLDivElement;
  private _searchEl?: HTMLInputElement;
  private _actionBtnEl?: HTMLElement;
  private _actionIconEl?: HTMLElement;
  private _readonlyEl?: HTMLDivElement;
  private _dropdownEl?: HTMLDivElement;

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", value ?? "");
  }

  get placeholder(): string {
    return this.getAttribute("placeholder") ?? "Select…";
  }

  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }

  get variant(): "default" | "branded" {
    return this.getAttribute("variant") === "branded"
      ? "branded"
      : "default";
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

  get readonly(): boolean {
    return this.hasAttribute("readonly");
  }

  set readonly(value: boolean) {
    this.toggleAttribute("readonly", value);
  }

  get options(): PktsInputSelectOption[] {
    return this._options.map((option) => ({ ...option })) as PktsInputSelectOption[];
  }

  set options(value: PktsInputSelectOption[]) {
    this._jsonOptions = normalizeOptions(value);
    this.render();
  }

  connectedCallback(): void {
    if (!this._containerEl) {
      this._readSlottedOptions();
      this._renderInitial();
    }

    const optionsAttribute = this.getAttribute("options");

    if (optionsAttribute !== null) {
      this._parseOptionsAttribute(optionsAttribute);
    }

    document.addEventListener(
      "pointerdown",
      this._onDocumentPointerDown,
    );

    this.render();
  }

  disconnectedCallback(): void {
    document.removeEventListener(
      "pointerdown",
      this._onDocumentPointerDown,
    );
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;

    if (name === "options") {
      this._parseOptionsAttribute(newValue);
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
      console.warn(
        "pkts-input-select: options must be a JSON array.",
      );
      this._jsonOptions = [];
    }
  }

  private _renderInitial(): void {
    this.innerHTML = `
      <div class="pkts-input-select">
        <div class="pkts-input-select-input-box">
          <input
            type="search"
            class="pkts-input-select-search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-controls="${this._listboxId}"
            autocomplete="off"
          >

          <pkts-icon-button
            type="button"
            class="pkts-input-select-action"
            aria-label="Show options"
            variant="simple"
          >
            <pkts-icon
              name="chevron-down"
              aria-hidden="true"
            ></pkts-icon>
          </pkts-icon-button>
        </div>

        <div
          class="pkts-input-select-readonly"
          hidden
        ></div>

        <div
          id="${this._listboxId}"
          class="pkts-input-select-dropdown"
          role="listbox"
          aria-hidden="true"
          inert
        ></div>
      </div>
    `;

    this._containerEl =
      this.querySelector(".pkts-input-select")!;
    this._inputBoxEl =
      this.querySelector(".pkts-input-select-input-box")!;
    this._searchEl =
      this.querySelector(".pkts-input-select-search")!;
    this._actionBtnEl =
      this.querySelector(".pkts-input-select-action")!;
    this._actionIconEl =
      this._actionBtnEl.querySelector("pkts-icon")!;
    this._readonlyEl =
      this.querySelector(".pkts-input-select-readonly")!;
    this._dropdownEl =
      this.querySelector(".pkts-input-select-dropdown")!;

    this._searchEl.addEventListener("click", this._onSearchClick);
    this._searchEl.addEventListener("input", this._onSearchInput);
    this._searchEl.addEventListener("keydown", this._onKeydown);
    this._actionBtnEl.addEventListener("click", this._onActionClick);
  }

  private _onSearchClick = (): void => {
    if (this.disabled || this.readonly || !this._searchEl) return;

    if (!this._open) {
      // Show all options without clearing the selected value.
      this._openDropdown("");
    }
  };

  private _onSearchInput = (): void => {
    if (this.disabled || this.readonly || !this._searchEl) return;

    // Typing filters options without changing the selection.
    this._openDropdown(this._searchEl.value);
  };

  private _onActionClick = (): void => {
    if (this.disabled || this.readonly || !this._searchEl) return;

    if (this.value) {
      // X clears the selection and opens the full dropdown.
      this._setValueFromUser("");
      this._searchEl.value = "";
      this._openDropdown("");
      this._searchEl.focus();
      return;
    }

    if (this._open) {
      this._closeDropdown();
    } else {
      this._openDropdown("");
      this._searchEl.focus();
    }
  };

  private _onDocumentPointerDown = (
    event: PointerEvent,
  ): void => {
    const target = event.target;

    if (target instanceof Node && !this.contains(target)) {
      this._closeDropdown();
    }
  };

  private _onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled || this.readonly || !this._searchEl) return;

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
          nextIndex = event.key === "ArrowDown"
            ? 0
            : count - 1;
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
          this._setActiveIndex(
            this._filteredOptions.length - 1,
          );
        }
        break;

      case "Enter":
        if (this._open) {
          event.preventDefault();

          const activeOption =
            this._filteredOptions[this._activeIndex];

          if (activeOption) {
            this._selectOption(activeOption);
          }
        }
        break;

      case "Escape":
        if (this._open) {
          event.preventDefault();
          this._closeDropdown();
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

    // Selected and keyboard-active are separate states.
    this._activeIndex = -1;

    this._renderDropdown();
    this._syncActionButton();
  }

  private _closeDropdown(): void {
    if (!this._open) return;

    this._open = false;
    this._filterQuery = "";
    this._activeIndex = -1;

    this._renderDropdown();
    this._syncDisplayedValue();
    this._syncActionButton();
  }

  private _selectOption(option: NormalizedOption): void {
    this._setValueFromUser(option.value);
    this._closeDropdown();
    this._searchEl?.focus();
  }

  private _setValueFromUser(value: string): void {
    const previousValue = this.value;

    this.value = value;

    if (previousValue !== value) {
      this.dispatchEvent(
        new CustomEvent("change", {
          bubbles: true,
          composed: true,
          detail: { value },
        }),
      );
    }
  }

  private _syncDisplayedValue(): void {
    if (!this._searchEl || this._open) return;

    const selected = this._options.find(
      (option) => option.value === this.value,
    );

    this._searchEl.value = selected?.label ?? "";
  }

  private _renderReadonlyValue(): void {
    if (!this._readonlyEl) return;

    this._readonlyEl.replaceChildren();

    if (!this.readonly) return;

    const selected = this._options.find(
      (option) => option.value === this.value,
    );

    // Fall back to the raw value if it isn't in the options array.
    const label = selected?.label ?? this.value;

    if (!label) return;

    if (this.variant === "branded") {
      const chip = document.createElement("pkts-chip");
      chip.textContent = label;
      this._readonlyEl.append(chip);
    } else {
      const text = document.createElement("span");
      text.className = "pkts-input-select-readonly-text";
      text.textContent = label;
      this._readonlyEl.append(text);
    }
  }

  private _syncActionButton(): void {
    const hasSelection = Boolean(this.value);

    this._actionIconEl?.setAttribute(
      "name",
      hasSelection ? "x" : "chevron-down",
    );

    this._actionBtnEl?.setAttribute(
      "aria-label",
      hasSelection
        ? "Clear selection"
        : this._open
          ? "Hide options"
          : "Show options",
    );
  }

  private _setActiveIndex(index: number): void {
    this._activeIndex = index;
    this._updateActiveOption();
  }

  private _updateActiveOption(): void {
    if (!this._searchEl || !this._dropdownEl) return;

    const options =
      this._dropdownEl.querySelectorAll<HTMLElement>(
        '[role="option"]',
      );

    options.forEach((option, index) => {
      option.classList.toggle(
        "pkts-active",
        index === this._activeIndex,
      );
    });

    const activeOption = options[this._activeIndex];

    if (activeOption) {
      this._searchEl.setAttribute(
        "aria-activedescendant",
        activeOption.id,
      );

      activeOption.scrollIntoView({ block: "nearest" });
    } else {
      this._searchEl.removeAttribute(
        "aria-activedescendant",
      );
    }
  }

  private _renderDropdown(): void {
    if (!this._dropdownEl || !this._searchEl) return;

    // Readonly removes the entire interactive dropdown.
    // Otherwise, leave it rendered so the flex height can animate.
    this._dropdownEl.hidden = this.readonly;
    this._dropdownEl.classList.toggle(
      "pkts-open",
      this._open && !this.readonly,
    );
    this._dropdownEl.toggleAttribute(
      "inert",
      !this._open || this.readonly,
    );
    this._dropdownEl.setAttribute(
      "aria-hidden",
      String(!this._open || this.readonly),
    );

    this._searchEl.setAttribute(
      "aria-expanded",
      String(this._open && !this.readonly),
    );

    if (!this._open || this.readonly) {
      this._searchEl.removeAttribute(
        "aria-activedescendant",
      );
      return;
    }

    this._dropdownEl.replaceChildren();

    if (this._filteredOptions.length === 0) {
      const empty = document.createElement("span");
      empty.className = "pkts-input-select-no-options";
      empty.textContent = "No options available";

      this._dropdownEl.append(empty);
      this._searchEl.removeAttribute(
        "aria-activedescendant",
      );
      return;
    }

    this._filteredOptions.forEach((option, index) => {
      const isSelected = option.value === this.value;

      const div = document.createElement("div");
      div.id = `${this._listboxId}-option-${index}`;
      div.className = isSelected
        ? "pkts-input-select-option pkts-selected"
        : "pkts-input-select-option";
      div.setAttribute("role", "option");
      div.setAttribute("aria-selected", String(isSelected));
      div.tabIndex = -1;

      const labelEl = document.createElement("span");
      labelEl.className = "pkts-input-select-option-label";
      labelEl.textContent = option.label;

      div.append(labelEl);

      div.addEventListener("click", () => {
        this._selectOption(option);
      });

      this._dropdownEl!.append(div);
    });

    this._updateActiveOption();
  }

  protected render(): void {
    if (
      !this._containerEl ||
      !this._inputBoxEl ||
      !this._searchEl ||
      !this._actionBtnEl ||
      !this._actionIconEl ||
      !this._readonlyEl ||
      !this._dropdownEl
    ) {
      return;
    }

    this._containerEl.className = [
      "pkts-input-select",
      this.variant === "branded" ? "pkts-branded" : "",
      this.error ? "pkts-error" : "",
      this.disabled ? "pkts-disabled" : "",
      this.readonly ? "pkts-readonly" : "",
    ]
      .filter(Boolean)
      .join(" ");

    if (this.disabled || this.readonly) {
      this._closeDropdown();
    }

    this._inputBoxEl.hidden = this.readonly;
    this._readonlyEl.hidden = !this.readonly;

    this._searchEl.disabled = this.disabled;
    this._searchEl.readOnly = this.readonly;
    this._searchEl.placeholder = this.placeholder;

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

    this._actionBtnEl.toggleAttribute(
      "disabled",
      this.disabled || this.readonly,
    );

    this._syncActionButton();
    this._syncDisplayedValue();
    this._renderReadonlyValue();

    if (this._open) {
      this._filteredOptions = this._options.filter((option) =>
        option.label.toLowerCase().includes(this._filterQuery),
      );

      if (this._activeIndex >= this._filteredOptions.length) {
        this._activeIndex = -1;
      }
    }

    // Also updates `hidden` when switching into or out of readonly.
    this._renderDropdown();
  }
}

customElements.define(
  PktsInputSelect.tagName,
  PktsInputSelect,
);