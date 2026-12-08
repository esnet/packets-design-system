import { PktsInputText } from "../PktsInputText/PktsInputText";
import { PktsInputDatePicker } from "../PktsInputDatePicker/PktsInputDatePicker";
import type {
  PktsInputDatePickerTimeSettings,
  PktsInputDatePickerDateSettings,
} from "../PktsInputDatePicker/PktsInputDatePicker.types";
import { PktsInputDateProps } from "./PktsInputDate.types";

const CALENDAR_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
  <line x1="16" y1="2" x2="16" y2="6"></line>
  <line x1="8" y1="2" x2="8" y2="6"></line>
  <line x1="3" y1="10" x2="21" y2="10"></line>
</svg>`;

/** Map component type → native input type attribute */
function toNativeInputType(type: string): string {
  if (type === "time") return "time";
  if (type === "datetime") return "datetime-local";
  if (type === "daterange") return "text";
  return "date";
}

/** Date → YYYY-MM-DD (for input[type=date]) */
function toDateString(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Date → HH:MM (for input[type=time]) */
function toTimeString(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Date → YYYY-MM-DDTHH:MM (for input[type=datetime-local]) */
function toDateTimeString(d: Date): string {
  return `${toDateString(d)}T${toTimeString(d)}`;
}

/** input value string → Date (returns undefined when empty/invalid) */
function parseInputValue(val: string, type: string): Date | undefined {
  if (!val) return undefined;
  if (type === "time") {
    const [hh, mm] = val.split(":").map(Number);
    const d = new Date();
    d.setHours(hh, mm, 0, 0);
    return isNaN(d.getTime()) ? undefined : d;
  }
  const d = new Date(type === "datetime" ? val : `${val}T00:00:00`);
  return isNaN(d.getTime()) ? undefined : d;
}

export class PktsInputDate extends PktsInputText implements PktsInputDateProps {
  static tagName = "pkts-input-date";

  static get observedAttributes() {
    return [...PktsInputText.observedAttributes, "type"];
  }

  get type(): "date" | "time" | "datetime" | "daterange" {
    return (this.getAttribute("type") as "date" | "time" | "datetime" | "daterange") ?? "date";
  }
  set type(v: "date" | "time" | "datetime" | "daterange") {
    this.setAttribute("type", v ?? "date");
  }

  /** Range start value — used when type="daterange" */
  get valueStart(): Date | undefined {
    const v = this.getAttribute("value-start");
    return v ? new Date(v) : undefined;
  }
  set valueStart(v: Date | undefined) {
    if (v) this.setAttribute("value-start", v.toISOString());
    else this.removeAttribute("value-start");
  }

  /** Range end value — used when type="daterange" */
  get valueEnd(): Date | undefined {
    const v = this.getAttribute("value-end");
    return v ? new Date(v) : undefined;
  }
  set valueEnd(v: Date | undefined) {
    if (v) this.setAttribute("value-end", v.toISOString());
    else this.removeAttribute("value-end");
  }

  public timeSettings?: PktsInputDatePickerTimeSettings;
  public dateSettings?: PktsInputDatePickerDateSettings;

  private _calendarBtn!: HTMLElement;
  private _pickerEl!: HTMLElement;
  private _pickerOpen = false;

  connectedCallback(): void {
    this._actionButtonsHtml = `
      <div class="action-buttons">
        <div id="calendarBtn">${CALENDAR_SVG}</div>
      </div>
    `;
    super.connectedCallback();

    // Append picker as a sibling to the input container, inside this host element
    this._pickerEl = document.createElement(PktsInputDatePicker.tagName);
    this._pickerEl.setAttribute("hidden", "");
    this.appendChild(this._pickerEl);

    this._calendarBtn = this.querySelector("#calendarBtn")!;
    this._attachDateListeners();
  }

  disconnectedCallback(): void {
    document.removeEventListener("click", this._handleOutsideClick);
  }

  private _attachDateListeners(): void {
    this._calendarBtn.addEventListener("click", (e: Event) => {
      e.stopPropagation();
      this._togglePicker();
    });

    this._pickerEl.addEventListener("change", (e: Event) => {
      const { value } = (e as CustomEvent).detail as { value: Date };
      if (this.type === "daterange") {
        this.valueStart = value;
        this._syncRangeDisplay();
        this.dispatchEvent(
          new CustomEvent("change", {
            detail: { valueStart: this.valueStart, valueEnd: this.valueEnd },
            bubbles: true,
          }),
        );
      } else {
        const formatted = this._formatForInput(value);
        this.inputEl.value = formatted;
        this.setAttribute("value", formatted);
        this._setPickerOpen(false);
        this.dispatchEvent(
          new CustomEvent("change", { detail: { value }, bubbles: true }),
        );
      }
    });

    this._pickerEl.addEventListener("range-end-change", (e: Event) => {
      const { rangeEndValue } = (e as CustomEvent).detail as { rangeEndValue: Date };
      this.valueEnd = rangeEndValue;
      this._syncRangeDisplay();
      this.dispatchEvent(
        new CustomEvent("change", {
          detail: { valueStart: this.valueStart, valueEnd: this.valueEnd },
          bubbles: true,
        }),
      );
    });

    document.addEventListener("click", this._handleOutsideClick);
  }

  private _syncRangeDisplay(): void {
    const start = this.valueStart ? toDateString(this.valueStart) : "";
    const end = this.valueEnd ? toDateString(this.valueEnd) : "";
    this.inputEl.value = start && end ? `${start} – ${end}` : start || end;
  }

  private _handleOutsideClick = (e: Event): void => {
    if (!this.contains(e.target as Node)) {
      this._setPickerOpen(false);
    }
  };

  private _togglePicker(): void {
    this._setPickerOpen(!this._pickerOpen);
  }

  private _setPickerOpen(open: boolean): void {
    this._pickerOpen = open;
    if (!this._pickerEl) return;

    if (open) {
      this._pickerEl.setAttribute("type", this.type);

      if (this.type === "daterange") {
        if (this.valueStart) (this._pickerEl as any).value = this.valueStart;
        if (this.valueEnd) (this._pickerEl as any).rangeEndValue = this.valueEnd;
      } else {
        const current = parseInputValue(this.inputEl.value, this.type);
        if (current) (this._pickerEl as any).value = current;
      }

      if (this.timeSettings) (this._pickerEl as any).timeSettings = this.timeSettings;
      if (this.dateSettings) (this._pickerEl as any).dateSettings = this.dateSettings;

      this._pickerEl.removeAttribute("hidden");
    } else {
      this._pickerEl.setAttribute("hidden", "");
    }
  }

  private _formatForInput(date: Date): string {
    switch (this.type) {
      case "time": return toTimeString(date);
      case "datetime": return toDateTimeString(date);
      default: return toDateString(date);
    }
  }

  protected render(): void {
    super.render();
    if (!this.inputEl) return;

    this.inputEl.setAttribute("type", toNativeInputType(this.type));
    this.containerEl?.classList.add("pkts-input-date");
  }
}

customElements.define(PktsInputDate.tagName, PktsInputDate);
