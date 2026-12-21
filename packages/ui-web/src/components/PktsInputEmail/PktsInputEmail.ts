import { PktsInputText } from "../PktsInputText/PktsInputText";
import { PktsIcon } from "../PktsIcon/PktsIcon";
import { PktsIconButton } from "../PktsIconButton/PktsIconButton";
import { PktsButtonGroup } from "../PktsButtonGroup/PktsButtonGroup";
import { PktsInputEmailProps } from "./PktsInputEmail.types";

export class PktsInputEmail extends PktsInputText implements PktsInputEmailProps {
  static tagName = "pkts-input-email";

  private _clearBtn?: HTMLElement;
  private _actionIcon?: HTMLElement;
  private _onXClickHandler?: () => void;

  get onXClick(): (() => void) | undefined {
    return this._onXClickHandler;
  }
  set onXClick(fn: (() => void) | undefined) {
    if (fn && typeof fn === "function") {
      this._onXClickHandler = fn;
    }
  }

  connectedCallback(): void {
    this._actionButtonsHtml = `
      <${PktsButtonGroup.tagName} class="action-buttons">
        <${PktsIconButton.tagName} id="clearBtn" variant="simple" size="badge" aria-label="Email"><${PktsIcon.tagName} name="mail"></${PktsIcon.tagName}></${PktsIconButton.tagName}>
      </${PktsButtonGroup.tagName}>
    `;

    super.connectedCallback();

    this._clearBtn = this.querySelector<HTMLElement>("#clearBtn")!;
    this._actionIcon =
      this._clearBtn.querySelector(PktsIcon.tagName)!;

    this._clearBtn.addEventListener("click", this._onActionClick);
    this.inputEl.addEventListener("input", this._syncActionIcon);

    this._syncActionIcon();
  }

  disconnectedCallback(): void {
    this._clearBtn?.removeEventListener("click", this._onActionClick);
    this.inputEl?.removeEventListener("input", this._syncActionIcon);
  }

  private _onActionClick = (): void => {
    if (!this.inputEl.value) return;

    this.inputEl.value = "";
    this.inputEl.dispatchEvent(new Event("input", { bubbles: true }));
    this._syncActionIcon();
    this.inputEl.focus();
    this._onXClickHandler?.();
  };

  private _syncActionIcon = (): void => {
    const hasValue = Boolean(this.inputEl?.value);

    this._actionIcon?.setAttribute(
      "name",
      hasValue ? "X" : "mail",
    );

    this._clearBtn?.setAttribute(
      "aria-label",
      hasValue ? "Clear email" : "Email",
    );
  };

  protected render(): void {
    super.render();
    this.containerEl?.classList.add("pkts-input-email");
    this._syncActionIcon();
  }
}

customElements.define(PktsInputEmail.tagName, PktsInputEmail);