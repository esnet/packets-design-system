import { createFormControlClass } from "./PktsFormControl";

const FORM_INPUT_TYPES = [
  "text",
  "email",
  "password",
  "select",
  "search",
  "number",
  "date",
  "checkbox",
  "radio",
  "switch",
] as const;

export function registerFormControls(): void {
  console.log('are you even running')
  for (const type of FORM_INPUT_TYPES) {
    const inputTag = `pkts-input-${type}`;
    const formTag = `pkts-form-input-${type}`;

    if (!customElements.get(formTag)) {
      customElements.define(
        formTag,
        createFormControlClass(inputTag),
      );
    }
  }
}
