type FormInputElement = HTMLElement & {
  value?: unknown;
};

type MessageAttribute = "error" | "success";

const ROW_ATTRIBUTES = [
  "label",
  "description",
  "tooltip",
  "error",
  "success",
  "label-placement",
] as const;

const INPUT_ATTRIBUTES = [
  "name",
  "placeholder",
  "variant",
  "value",
  "type",
  "min",
  "max",
  "step",
  "options",
  "autocomplete",
  "required",
  "disabled",
  "readonly",
  "checked",
] as const;

const ROW_ATTRIBUTE_SET = new Set<string>(ROW_ATTRIBUTES);

let nextId = 0;

function getMessage(
  element: HTMLElement,
  attribute: MessageAttribute,
  fallback: string,
): string | null {
  const value = element.getAttribute(attribute);

  if (value === null || value === "false") {
    return null;
  }

  if (value === "" || value === "true") {
    return fallback;
  }

  return value;
}

function getLabelPlacement(element: HTMLElement): string {
  const value = element.getAttribute("label-placement");

  return value === "left" ||
    value === "right" ||
    value === "bottom"
    ? value
    : "top";
}

/**
 * Creates a form-wrapped version of an existing pkts-input-* component.
 *
 * Example:
 * createFormControlClass("pkts-input-text") can be registered as
 * <pkts-form-input-text>.
 */
export function createFormControlClass(
  inputTagName: string,
): CustomElementConstructor {
  return class PktsGeneratedFormControl extends HTMLElement {
    static get observedAttributes(): string[] {
      return [
        ...ROW_ATTRIBUTES,
        ...INPUT_ATTRIBUTES,
      ];
    }

    private readonly instanceId = ++nextId;

    private wrapperEl?: HTMLDivElement;
    private labelEl?: HTMLLabelElement;
    private controlContainerEl?: HTMLDivElement;
    private descriptionEl?: HTMLDivElement;
    private messageEl?: HTMLDivElement;
    private inputEl?: FormInputElement;
    private inputObserver?: MutationObserver;
    private createdInput = false;

    connectedCallback(): void {
      if (!this.wrapperEl) {
        this.build();
      }

      this.render();

      // Some pkts-input-* components create their native input after
      // this wrapper connects. Recheck labeling when that happens.
      if (this.inputEl && !this.inputObserver) {
        this.inputObserver = new MutationObserver(() => {
          this.updateAccessibility();
        });

        this.inputObserver.observe(this.inputEl, {
          childList: true,
          subtree: true,
        });
      }
    }

    disconnectedCallback(): void {
      this.inputObserver?.disconnect();
      this.inputObserver = undefined;
    }

    attributeChangedCallback(
      name: string,
      oldValue: string | null,
      newValue: string | null,
    ): void {
      if (oldValue === newValue || !this.wrapperEl) {
        return;
      }

      if (!ROW_ATTRIBUTE_SET.has(name)) {
        this.syncInputAttribute(name);
      }

      this.render();
    }

    /**
     * Convenience access to the underlying input component's live value.
     */
    get value(): unknown {
      if (!this.inputEl) {
        return this.getAttribute("value") ?? undefined;
      }

      return "value" in this.inputEl
        ? this.inputEl.value
        : this.inputEl.getAttribute("value");
    }

    set value(value: unknown) {
      if (this.inputEl && "value" in this.inputEl) {
        this.inputEl.value = value;
        return;
      }

      if (value === null || value === undefined) {
        this.removeAttribute("value");
      } else {
        this.setAttribute("value", String(value));
      }
    }

    /**
     * Exposes the underlying pkts-input-* element when callers need
     * input-specific methods or properties.
     */
    get control(): HTMLElement | null {
      return this.inputEl ?? null;
    }

    private build(): void {
      const wrapper = document.createElement("div");
      const label = document.createElement("label");
      const controlContainer = document.createElement("div");
      const description = document.createElement("div");
      const message = document.createElement("div");

      wrapper.className = "pkts-input-row";

      label.className = "pkts-input-label";
      label.id = `pkts-form-label-${this.instanceId}`;

      controlContainer.className = "pkts-input-row-control";

      description.className = "pkts-input-row-description";
      description.id = `pkts-form-description-${this.instanceId}`;
      description.hidden = true;

      message.className = "input-message";
      message.id = `pkts-form-message-${this.instanceId}`;
      message.hidden = true;

      // If an input was explicitly placed inside the form component,
      // preserve that instance. Otherwise create the requested input.
      const existingInput = [...this.children].find(
        (child) => child.localName === inputTagName,
      ) as FormInputElement | undefined;

      const input = existingInput ??
        (document.createElement(inputTagName) as FormInputElement);

      this.createdInput = !existingInput;

      // Moving an authored input preserves its current instance,
      // listeners, and state.
      controlContainer.append(input);
      wrapper.append(
        label,
        controlContainer,
        description,
        message,
      );

      this.append(wrapper);

      this.wrapperEl = wrapper;
      this.labelEl = label;
      this.controlContainerEl = controlContainer;
      this.descriptionEl = description;
      this.messageEl = message;
      this.inputEl = input;

      // Apply attributes present before the wrapper connected.
      for (const attribute of INPUT_ATTRIBUTES) {
        this.syncInputAttribute(attribute);
      }
    }

    private syncInputAttribute(name: string): void {
      if (!this.inputEl) {
        return;
      }

      const value = this.getAttribute(name);

      /*
       * For a generated input, the wrapper owns its input attributes.
       *
       * For an authored child, only override attributes explicitly set
       * on the wrapper. This avoids deleting attributes the caller set
       * directly on the child.
       */
      if (!this.createdInput && value === null) {
        return;
      }

      if (value === null) {
        this.inputEl.removeAttribute(name);
      } else {
        this.inputEl.setAttribute(name, value);
      }
    }

    private render(): void {
      if (
        !this.wrapperEl ||
        !this.labelEl ||
        !this.descriptionEl ||
        !this.messageEl
      ) {
        return;
      }

      this.wrapperEl.className =
        `pkts-input-row pkts-label-${getLabelPlacement(this)}`;

      this.renderLabel();
      this.renderDescription();
      this.renderMessage();
      this.syncInputErrorState();
      this.updateAccessibility();
    }

    private renderLabel(): void {
      if (!this.labelEl) {
        return;
      }

      const label = this.getAttribute("label") ?? "";

      this.labelEl.className = [
        "pkts-input-label",
        this.hasAttribute("disabled") ? "pkts-disabled" : "",
      ]
        .filter(Boolean)
        .join(" ");

      this.labelEl.replaceChildren(
        document.createTextNode(label),
      );

      if (this.hasAttribute("required")) {
        const requiredMark = document.createElement("span");

        requiredMark.className = "pkts-input-required";
        requiredMark.textContent = " *";
        requiredMark.setAttribute("aria-hidden", "true");

        this.labelEl.append(requiredMark);
      }

      const tooltip = this.getAttribute("tooltip");

      // Remove existing header so we can rebuild it
      const existingHeader = this.wrapperEl?.querySelector<HTMLElement>(".pkts-input-row-header");
      if (existingHeader) {
        this.wrapperEl!.insertBefore(this.labelEl, existingHeader);
        existingHeader.remove();
      }

      if (tooltip) {
        const header = document.createElement("div");
        header.className = "pkts-input-row-header";
        this.wrapperEl!.insertBefore(header, this.labelEl);
        header.appendChild(this.labelEl);

        const tooltipEl = document.createElement("pkts-tooltip");
        tooltipEl.setAttribute("description", tooltip);
        header.appendChild(tooltipEl);
      } else {
        this.labelEl.removeAttribute("title");
      }
    }

    private renderDescription(): void {
      if (!this.descriptionEl) {
        return;
      }

      const description = this.getAttribute("description") ?? "";

      this.descriptionEl.textContent = description;
      this.descriptionEl.hidden = !description;
    }

    private renderMessage(): void {
      if (!this.messageEl) {
        return;
      }

      const error = getMessage(this, "error", "Error");
      const success = getMessage(this, "success", "Success");

      this.messageEl.className = "input-message";
      
      if (error !== null) {
        this.messageEl.classList.add("pkts-error");
        this.messageEl.textContent = error;
        this.messageEl.hidden = false;
      } else if (success !== null) {
        this.messageEl.classList.add("pkts-success");
        this.messageEl.textContent = success;
        this.messageEl.hidden = false;
      } else {
        this.messageEl.textContent = "";
        this.messageEl.hidden = true;
      }
    }

    private syncInputErrorState(): void {
      if (!this.inputEl) return;

      const hasError = getMessage(this, "error", "Error") !== null;

      this.inputEl.classList.toggle("pkts-error", hasError);
      this.inputEl.toggleAttribute("error", hasError);
    }

    private updateAccessibility(): void {
      if (
        !this.inputEl ||
        !this.labelEl ||
        !this.descriptionEl ||
        !this.messageEl
      ) {
        return;
      }

      const label = this.getAttribute("label") ?? "";
      const error = getMessage(this, "error", "Error");

      const descriptions = [
        !this.descriptionEl.hidden
          ? this.descriptionEl.textContent ?? ""
          : "",
        !this.messageEl.hidden
          ? this.messageEl.textContent ?? ""
          : "",
      ].filter(Boolean);

      /*
       * Put accessible text on the custom element host. Each
       * pkts-input-* component should forward these attributes to
       * its actual input if it renders in shadow DOM.
       */
      this.inputEl.setAttribute("aria-label", label);

      if (descriptions.length) {
        this.inputEl.setAttribute(
          "aria-description",
          descriptions.join(". "),
        );
      } else {
        this.inputEl.removeAttribute("aria-description");
      }

      if (error !== null) {
        this.inputEl.setAttribute("aria-invalid", "true");
      } else {
        this.inputEl.removeAttribute("aria-invalid");
      }

      /*
       * If the input component renders a native control in light DOM,
       * also associate the visible label and messages directly with it.
       */
      const nativeInput = this.inputEl.querySelector<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >("input, textarea, select");

      if (!nativeInput) {
        this.labelEl.removeAttribute("for");
        return;
      }

      if (!nativeInput.id) {
        nativeInput.id = `pkts-form-input-${this.instanceId}`;
      }

      this.labelEl.htmlFor = nativeInput.id;

      const describedBy = [
        !this.descriptionEl.hidden ? this.descriptionEl.id : "",
        !this.messageEl.hidden ? this.messageEl.id : "",
      ].filter(Boolean);

      if (describedBy.length) {
        nativeInput.setAttribute(
          "aria-describedby",
          describedBy.join(" "),
        );
      } else {
        nativeInput.removeAttribute("aria-describedby");
      }

      if (error !== null) {
        nativeInput.setAttribute("aria-invalid", "true");
      } else {
        nativeInput.removeAttribute("aria-invalid");
      }
    }
  };
}