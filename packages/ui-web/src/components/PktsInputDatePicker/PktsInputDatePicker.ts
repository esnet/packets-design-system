import type {
  PktsInputDatePickerProps,
  PktsInputDatePickerTimeSettings,
  PktsInputDatePickerDateSettings,
} from "./PktsInputDatePicker.types";

export class PktsInputDatePicker
  extends HTMLElement
  implements PktsInputDatePickerProps
{
  static tagName = "pkts-input-date-picker";

  static get observedAttributes() {
    return ["type", "value", "range-end-value"];
  }

  get type(): "date" | "time" | "datetime" | "daterange" {
    return (this.getAttribute("type") as any) ?? "daterange";
  }
  set type(v: "date" | "time" | "datetime" | "daterange") {
    this.setAttribute("type", v ?? "daterange");
  }

  get value(): Date | undefined {
    const val = this.getAttribute("value");
    return val ? new Date(val) : undefined;
  }
  set value(v: Date | undefined) {
    if (v) {
      this.setAttribute("value", v.toISOString());
    } else {
      this.removeAttribute("value");
    }
  }

  get rangeEndValue(): Date | undefined {
    const val = this.getAttribute("range-end-value");
    return val ? new Date(val) : undefined;
  }
  set rangeEndValue(v: Date | undefined) {
    if (v) {
      this.setAttribute("range-end-value", v.toISOString());
    } else {
      this.removeAttribute("range-end-value");
    }
  }

  public timeSettings?: PktsInputDatePickerTimeSettings;
  public dateSettings?: PktsInputDatePickerDateSettings;

  constructor() {
    super();
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ) {
    if (oldVal !== newVal) {
      // Re-render when type changes (different child layout needed).
      // For value/range-end-value, update child props in-place to avoid
      // destroying the picker-date component's selection state.
      if (!this.querySelector(".pkts-input-date-picker") || name === "type") {
        this.render();
      } else {
        // Update child component properties directly without re-rendering
        const datePickerEl = this.querySelector(
          "pkts-input-date-picker-date",
        ) as any;
        const timePickerEl = this.querySelector(
          "pkts-input-date-picker-time",
        ) as any;

        if (datePickerEl) {
          if (name === "value" && this.value) {
            datePickerEl.value = this.value;
          }
          if (name === "range-end-value" && this.rangeEndValue) {
            datePickerEl.rangeEndValue = this.rangeEndValue;
          }
        }

        if (timePickerEl && name === "value" && this.value) {
          timePickerEl.value = this.value;
        }
      }
    }
  }

  protected render(): void {
    const type = this.type;
    const className = ["pkts-input-date-picker"];

    // Build the inner content based on type
    let innerContent = "";

    switch (type) {
      case "time":
        innerContent = `<pkts-input-date-picker-time></pkts-input-date-picker-time>`;
        break;
      case "datetime":
        innerContent = `
          <pkts-input-date-picker-date></pkts-input-date-picker-date>
          <pkts-input-date-picker-time></pkts-input-date-picker-time>
        `;
        break;
      case "daterange":
        innerContent = `<pkts-input-date-picker-date is-date-range="true"></pkts-input-date-picker-date>`;
        break;
      case "date":
      default:
        innerContent = `<pkts-input-date-picker-date></pkts-input-date-picker-date>`;
        break;
    }

    this.innerHTML = `<div class="${className.join(" ")}">${innerContent}</div>`;

    // Pass props to child components
    this._updateChildComponents();
  }

  private _updateChildComponents(): void {
    const datePickerEl = this.querySelector(
      "pkts-input-date-picker-date",
    ) as any;
    const timePickerEl = this.querySelector(
      "pkts-input-date-picker-time",
    ) as any;

    if (datePickerEl) {
      datePickerEl.value = this.value;
      datePickerEl.rangeEndValue = this.rangeEndValue;
      datePickerEl.settings = this.dateSettings;

      // Listen for changes from date picker
      datePickerEl.addEventListener("change", (e: CustomEvent) => {
        this.value = e.detail.value;
        this.dispatchEvent(
          new CustomEvent("change", {
            detail: { value: e.detail.value },
            bubbles: true,
          }),
        );
      });

      datePickerEl.addEventListener("range-end-change", (e: CustomEvent) => {
        this.rangeEndValue = e.detail.rangeEndValue;
        this.dispatchEvent(
          new CustomEvent("range-end-change", {
            detail: { rangeEndValue: e.detail.rangeEndValue },
            bubbles: true,
          }),
        );
      });
    }

    if (timePickerEl) {
      // Settings must be set before value: the value setter triggers a synchronous
      // render via attributeChangedCallback, so settings must already be in place.
      timePickerEl.settings = this.timeSettings;
      timePickerEl.value = this.value;

      // Listen for changes from time picker
      timePickerEl.addEventListener("change", (e: CustomEvent) => {
        this.value = e.detail.value;
        this.dispatchEvent(
          new CustomEvent("change", {
            detail: { value: e.detail.value },
            bubbles: true,
          }),
        );
      });
    }
  }
}

customElements.define(PktsInputDatePicker.tagName, PktsInputDatePicker);
