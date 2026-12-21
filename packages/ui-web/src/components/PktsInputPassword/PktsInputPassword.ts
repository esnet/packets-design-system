import { PktsInputText } from "../PktsInputText/PktsInputText";
import { PktsIcon } from "../PktsIcon/PktsIcon";
import { PktsIconButton } from "../PktsIconButton/PktsIconButton";
import { PktsButtonGroup } from "../PktsButtonGroup/PktsButtonGroup";
import { PktsInputPasswordProps } from "./PktsInputPassword.types";

export class PktsInputPassword extends PktsInputText implements PktsInputPasswordProps {
  static tagName = "pkts-input-password";

  private _hidden = true;
  private _eyeBtn!: HTMLElement;
  private _clearBtn!: HTMLElement;

  connectedCallback(): void {
    this._actionButtonsHtml = `
            <${PktsButtonGroup.tagName} class="action-buttons">
                <${PktsIconButton.tagName} id='eyeBtn' variant='simple' size='badge' aria-label='Show password'><${PktsIcon.tagName} name='eye'></${PktsIcon.tagName}></${PktsIconButton.tagName}>
                <${PktsIconButton.tagName} id='clearBtn' variant='simple' size='badge' aria-label='Clear'><${PktsIcon.tagName} name='x'></${PktsIcon.tagName}></${PktsIconButton.tagName}>
            </${PktsButtonGroup.tagName}>
            `;
    super.connectedCallback();
    this._eyeBtn = this.querySelector("#eyeBtn")!;
    this._clearBtn = this.querySelector("#clearBtn")!;
    this._attachAdditionalListeners();
  }

  disconnectedCallback(): void {
    this._eyeBtn.removeEventListener("click", this._toggleVisibility);
    this._clearBtn.removeEventListener("click", this._onXClick);
  }

  private _attachAdditionalListeners(): void {
    this._eyeBtn.addEventListener("click", this._toggleVisibility);
    this._clearBtn.addEventListener("click", this._onXClick);
  }

  private _toggleVisibility = (): void => {
    this._hidden = !this._hidden;
    this.inputEl.type = this._hidden ? "password" : "text";
    this._updateEyeIcon();
  };

  private _onXClick = () => {
    this.inputEl.value = "";
  };

  private _updateEyeIcon(): void {
    this._eyeBtn?.querySelector(PktsIcon.tagName)?.setAttribute("name", this._hidden ? "eye" : "eye-off");
    this._eyeBtn?.setAttribute("aria-label", this._hidden ? "Show password" : "Hide password");
  }

  protected render(): void {
    super.render();
    this.inputEl?.setAttribute("type", `${this._hidden ? "password" : "text"}`);
    this.containerEl?.classList.add("pkts-input-password");
  }
}

customElements.define(PktsInputPassword.tagName, PktsInputPassword);
