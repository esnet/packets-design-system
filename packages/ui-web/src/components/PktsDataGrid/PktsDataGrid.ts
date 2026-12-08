export interface GridColumnDefinition {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  type?: string;
  options?: { value: string; label: string }[];
}

export type PktsDataGridVariant = "default" | "branded" | "simple";
export type InteractionType = "cell" | "row" | "column";

type SortDirection = "ASC" | "DESC" | "NONE";
type Scope = { originalIndex: number; col: string } | null;

// Map column type → input tag name. Unknown types fall back to pkts-input-text.
const INPUT_TAG: Record<string, string> = {
  text: "pkts-input-text",
  number: "pkts-input-number",
  date: "pkts-input-date",
  select: "pkts-input-select",
  email: "pkts-input-email",
  password: "pkts-input-password",
  search: "pkts-input-search",
};
function inputTag(type?: string): string {
  return (type && INPUT_TAG[type]) || "pkts-input-text";
}

function inScope(
  scope: Scope,
  originalIndex: number,
  col: string,
  type: InteractionType,
): boolean {
  if (!scope) return false;
  if (type === "cell")
    return scope.originalIndex === originalIndex && scope.col === col;
  if (type === "row") return scope.originalIndex === originalIndex;
  if (type === "column") return scope.col === col;
  return false;
}

function sortRows(
  data: Record<string, unknown>[],
  sortState: Record<string, SortDirection>,
): { row: Record<string, unknown>; originalIndex: number }[] {
  const indexed = data.map((row, i) => ({ row, originalIndex: i }));
  const sortCol = Object.keys(sortState).find((k) => sortState[k] !== "NONE");
  if (!sortCol) return indexed;
  return [...indexed].sort((a, b) => {
    const av = a.row[sortCol];
    const bv = b.row[sortCol];
    const dir = sortState[sortCol] === "ASC" ? 1 : -1;
    return av < bv ? -dir : av > bv ? dir : 0;
  });
}

export class PktsDataGrid extends HTMLElement {
  static tagName = "pkts-data-grid";

  static get observedAttributes() {
    return ["columns", "data", "sortable", "variant", "interaction-type"];
  }

  private _columns?: GridColumnDefinition[];
  private _data?: Record<string, unknown>[];
  private _variant?: PktsDataGridVariant;
  private _interactionType: InteractionType = "cell";
  private _sortState: Record<string, SortDirection> = {};
  private _hover: Scope = null;
  private _pressed: Scope = null;
  private _active: Scope = null;
  // Tracks values edited since initial render; keyed by originalIndex → { col: value }
  private _editedValues = new Map<number, Record<string, string>>();

  // -------------------------------------------------------------------------
  // Property accessors
  // -------------------------------------------------------------------------

  get columns(): GridColumnDefinition[] | undefined {
    return this._columns;
  }
  set columns(v: GridColumnDefinition[] | undefined) {
    this._columns = v;
    v
      ? this.setAttribute("columns", JSON.stringify(v))
      : this.removeAttribute("columns");
  }

  get data(): Record<string, unknown>[] | undefined {
    return this._data;
  }
  set data(v: Record<string, unknown>[] | undefined) {
    this._data = v;
    v
      ? this.setAttribute("data", JSON.stringify(v))
      : this.removeAttribute("data");
  }

  get sortable(): boolean {
    return this.hasAttribute("sortable");
  }
  set sortable(v: boolean) {
    v ? this.setAttribute("sortable", "") : this.removeAttribute("sortable");
  }

  get variant(): PktsDataGridVariant | undefined {
    return this._variant;
  }
  set variant(v: PktsDataGridVariant | undefined) {
    this._variant = v;
    v && v !== "default"
      ? this.setAttribute("variant", v)
      : this.removeAttribute("variant");
  }

  get interactionType(): InteractionType {
    return this._interactionType;
  }
  set interactionType(v: InteractionType) {
    this._interactionType = v;
    this.setAttribute("interaction-type", v);
  }

  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------

  connectedCallback(): void {
    this.addEventListener("mouseover", this._onMouseOver);
    this.addEventListener("mouseout", this._onMouseOut);
    this.addEventListener("mousedown", this._onMouseDown);
    this.addEventListener("keydown", this._onKeyDown);
    this.addEventListener("change", this._onInputChange);
    // Click on table cells activates scope; click on sort headers is handled
    // inside render(). We use capture=false so normal click order applies.
    this.addEventListener("click", this._onClick);
    document.addEventListener("mouseup", this._onDocMouseUp);
    document.addEventListener("click", this._onDocClick);
    this.render();
  }

  disconnectedCallback(): void {
    this.removeEventListener("mouseover", this._onMouseOver);
    this.removeEventListener("mouseout", this._onMouseOut);
    this.removeEventListener("mousedown", this._onMouseDown);
    this.removeEventListener("keydown", this._onKeyDown);
    this.removeEventListener("change", this._onInputChange);
    this.removeEventListener("click", this._onClick);
    document.removeEventListener("mouseup", this._onDocMouseUp);
    document.removeEventListener("click", this._onDocClick);
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal === newVal) return;
    if (name === "columns" && newVal) {
      try {
        this._columns = JSON.parse(newVal);
      } catch {
        console.error("pkts-data-grid: failed to parse columns JSON");
      }
    } else if (name === "data" && newVal) {
      try {
        this._data = JSON.parse(newVal);
        this._editedValues.clear();
      } catch {
        console.error("pkts-data-grid: failed to parse data JSON");
      }
    } else if (name === "variant") {
      this._variant = (newVal as PktsDataGridVariant) || undefined;
    } else if (name === "interaction-type" && newVal) {
      this._interactionType = newVal as InteractionType;
    }
    this.render();
  }

  // -------------------------------------------------------------------------
  // Event handlers (all delegated from the host element)
  // -------------------------------------------------------------------------

  private _getCell(
    target: EventTarget | null,
  ): { originalIndex: number; col: string } | null {
    const td = (target as Element)?.closest?.(
      "td[data-col]",
    ) as HTMLElement | null;
    if (!td) return null;
    const originalIndex = parseInt(td.dataset.originalIndex ?? "-1", 10);
    const col = td.dataset.col ?? "";
    if (isNaN(originalIndex) || !col) return null;
    return { originalIndex, col };
  }

  private _onMouseOver = (e: MouseEvent): void => {
    const cell = this._getCell(e.target);
    if (!cell) return;
    this._hover = cell;
    this._updateCellStates();
  };

  private _onMouseOut = (e: MouseEvent): void => {
    const related = e.relatedTarget as Element | null;
    if (!related || !this.contains(related)) {
      this._hover = null;
      this._updateCellStates();
    }
    // If moving to another cell inside the grid, the next mouseover will update hover.
  };

  private _onMouseDown = (e: MouseEvent): void => {
    const cell = this._getCell(e.target);
    if (!cell) return;
    this._pressed = cell;
    this._updateCellStates();
  };

  private _onDocMouseUp = (): void => {
    if (this._pressed) {
      this._pressed = null;
      this._updateCellStates();
    }
  };

  private _onClick = (e: MouseEvent): void => {
    // Sort header clicks are handled via delegated listeners set up in render().
    // Here we only handle body cell activation.
    const cell = this._getCell(e.target);
    if (!cell) return;
    this._active = cell;
    this._updateCellStates();
  };

  private _onDocClick = (e: MouseEvent): void => {
    if (!this.contains(e.target as Node)) {
      this._active = null;
      this._updateCellStates();
    }
  };

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      this._active = null;
      this._updateCellStates();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      const cell = this._getCell(e.target);
      if (cell) {
        this._active = cell;
        this._updateCellStates();
        e.preventDefault();
      }
    }
  };

  private _onInputChange = (e: Event): void => {
    const target = e.target as HTMLElement;
    const cell = this._getCell(target);
    if (!cell) return;
    const value = String((target as HTMLInputElement).value ?? "");
    const row = this._editedValues.get(cell.originalIndex) ?? {};
    this._editedValues.set(cell.originalIndex, { ...row, [cell.col]: value });
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: { rowIndex: cell.originalIndex, key: cell.col, value },
        bubbles: true,
      }),
    );
  };

  // -------------------------------------------------------------------------
  // State update (no re-render; patches data attributes on existing <td>s)
  // -------------------------------------------------------------------------

  private _updateCellStates(): void {
    const type = this._interactionType;
    const tds = this.querySelectorAll(
      "td[data-col]",
    ) as NodeListOf<HTMLElement>;
    tds.forEach((td) => {
      const originalIndex = parseInt(td.dataset.originalIndex ?? "-1", 10);
      const col = td.dataset.col ?? "";
      const isHover = inScope(this._hover, originalIndex, col, type);
      const isPressed = inScope(this._pressed, originalIndex, col, type);
      const isActive = inScope(this._active, originalIndex, col, type);
      td.toggleAttribute("data-hover", isHover);
      td.toggleAttribute("data-pressed", isPressed);
      td.toggleAttribute("data-active", isActive);
      // Toggle readonly on the wrapper custom element attribute…
      const inputEl = td.firstElementChild as HTMLElement | null;
      if (inputEl) {
        isActive
          ? inputEl.removeAttribute("readonly")
          : inputEl.setAttribute("readonly", "");
      }
      // …and directly on any native inputs inside it. PktsInputText.render()
      // only *adds* attributes to its inner <input>, never removes them, so
      // removing readonly from the wrapper alone leaves the native input stuck.
      (td.querySelectorAll("input, select, textarea") as NodeListOf<HTMLInputElement>).forEach(
        (el) => { el.readOnly = !isActive; },
      );
    });
  }

  // -------------------------------------------------------------------------
  // Sort
  // -------------------------------------------------------------------------

  private _handleSort(columnKey: string): void {
    Object.keys(this._sortState).forEach((k) => {
      if (k !== columnKey) this._sortState[k] = "NONE";
    });
    const cur = this._sortState[columnKey] || "NONE";
    this._sortState[columnKey] = cur === "ASC" ? "DESC" : "ASC";
    this.render();
    this.dispatchEvent(
      new CustomEvent("sort-change", {
        detail: { sortState: { ...this._sortState } },
        bubbles: true,
      }),
    );
  }

  private _renderSortIcon(direction: SortDirection): string {
    if (direction === "ASC") {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h4"/><path d="M11 8h7"/><path d="M11 12h10"/></svg>`;
    }
    if (direction === "DESC") {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="M11 12h4"/><path d="M11 16h7"/><path d="M11 20h10"/></svg>`;
    }
    // NONE — ChevronsUpDown: indicates the column is sortable but unsorted
    return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>`;
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  private _variantClass(): string {
    if (this._variant === "branded") return " pkts-branded";
    if (this._variant === "simple") return " pkts-simple";
    return "";
  }

  protected render(): void {
    if (!this._columns || !this._data) {
      this.innerHTML = `<table class="pkts-data-table pkts-data-grid${this._variantClass()}"></table>`;
      return;
    }

    const type = this._interactionType;
    const rows = sortRows(this._data, this._sortState);

    // Header
    const headerCells = this._columns
      .map((col) => {
        const dir = this._sortState[col.key] || "NONE";
        const isSortable = this.sortable && col.sortable !== false;
        const widthStyle = col.width ? ` style="width:${col.width}"` : "";
        const sortAttr = isSortable
          ? ` data-sort-key="${col.key}" style="cursor:pointer"`
          : "";
        const sortIcon =
          isSortable
            ? `<span class="pkts-data-table-sort-icon">${this._renderSortIcon(dir as SortDirection)}</span>`
            : "";
        return `<th${widthStyle}><div class="labelWrapper"${sortAttr}>${col.label}${sortIcon}</div></th>`;
      })
      .join("");

    // Body
    const bodyRows = rows
      .map(({ row, originalIndex }) => {
        const cells = this._columns!.map((col) => {
          const isActive = inScope(this._active, originalIndex, col.key, type);
          const isHover = inScope(this._hover, originalIndex, col.key, type);
          const isPressed = inScope(
            this._pressed,
            originalIndex,
            col.key,
            type,
          );
          const editedVal =
            this._editedValues.get(originalIndex)?.[col.key];
          const value = String(
            editedVal ?? (row[col.key] ?? ""),
          ).replace(/"/g, "&quot;");
          const tag = inputTag(col.type);
          const readonlyAttr = isActive ? "" : " readonly";
          const dataHover = isHover ? " data-hover" : "";
          const dataPressed = isPressed ? " data-pressed" : "";
          const dataActive = isActive ? " data-active" : "";
          return `<td data-original-index="${originalIndex}" data-col="${col.key}" data-parent="${col.label}" tabindex="0"${dataHover}${dataPressed}${dataActive}><${tag} value="${value}"${readonlyAttr}></${tag}></td>`;
        });
        return `<tr>${cells.join("")}</tr>`;
      })
      .join("");

    this.innerHTML = `<table class="pkts-data-table pkts-data-grid${this._variantClass()}"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>`;

    // Attach sort click handlers after render
    if (this.sortable) {
      this.querySelectorAll("[data-sort-key]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation(); // prevent _onClick from treating this as a cell click
          const key = (el as HTMLElement).dataset.sortKey!;
          this._handleSort(key);
        });
      });
    }
  }
}

customElements.define(PktsDataGrid.tagName, PktsDataGrid);
