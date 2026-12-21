import { PktsInputTextArea } from '../PktsInputTextArea/PktsInputTextArea';

export class PktsInputTextAreaJson extends PktsInputTextArea {
  static tagName = 'pkts-input-text-area-json';

  private _jsonError = false;
  private _jsonTextareaEl: HTMLTextAreaElement | null = null;
  private _statusEl: HTMLElement | null = null;
  private _formatBtnEl: HTMLElement | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this._initJsonLayer();
    this._validateJson();
  }

  private _initJsonLayer(): void {
    this._jsonTextareaEl = this.querySelector('textarea');
    if (!this._jsonTextareaEl) return;

    const toolbar = document.createElement('div');
    toolbar.className = 'pkts-input-text-area-json__toolbar';

    this._statusEl = document.createElement('span');
    this._statusEl.className = 'input-message';
    this._statusEl.setAttribute('aria-live', 'polite');

    this._formatBtnEl = document.createElement('pkts-button');
    this._formatBtnEl.setAttribute('variant', 'minimal');
    this._formatBtnEl.setAttribute('size', 'xsmall');
    this._formatBtnEl.setAttribute('label', 'Format JSON');
    this._formatBtnEl.setAttribute('disabled', '');
    this._formatBtnEl.addEventListener('click', () => this._formatJson());

    toolbar.appendChild(this._statusEl);
    toolbar.appendChild(this._formatBtnEl);

    const divider = document.createElement('pkts-divider');
    divider.className = 'compact';
    const container = this.querySelector('.pkts-input-text-area');
    container?.appendChild(divider);
    container?.appendChild(toolbar);

    this._jsonTextareaEl.addEventListener('input', () => this._validateJson());
  }

  private _validateJson(): void {
    const val = this._jsonTextareaEl?.value ?? '';

    if (!val.trim()) {
      this._setJsonStatus(null);
      return;
    }

    try {
      JSON.parse(val);
      this._setJsonStatus('valid');
    } catch {
      this._setJsonStatus('invalid');
    }
  }

  private _setJsonStatus(state: 'valid' | 'invalid' | null): void {
    this._jsonError = state === 'invalid';

    if (this._statusEl) {
      this._statusEl.textContent =
        state === 'valid'   ? 'Valid JSON'   :
        state === 'invalid' ? 'Invalid JSON' :
        '';
      this._statusEl.className = [
        'input-message',
        state === 'valid'   ? 'pkts-success' :
        state === 'invalid' ? 'pkts-error'   : '',
      ].filter(Boolean).join(' ');
    }

    if (this._formatBtnEl) {
      if (state === 'valid') {
        this._formatBtnEl.removeAttribute('disabled');
      } else {
        this._formatBtnEl.setAttribute('disabled', '');
      }
    }

    // Directly toggle the error class to avoid triggering attributeChangedCallback
    // (which would cause render() to reset the textarea value mid-typing)
    const container = this.querySelector('.pkts-input-text-area');
    container?.classList.toggle('pkts-error', this._jsonError);
  }

  private _formatJson(): void {
    if (!this._jsonTextareaEl) return;

    try {
      const parsed = JSON.parse(this._jsonTextareaEl.value);
      const formatted = JSON.stringify(parsed, null, 2);
      this._jsonTextareaEl.value = formatted;
      this.setAttribute('value', formatted);
      this.dispatchEvent(new Event('change', { bubbles: true }));
    } catch {
      // button is disabled when content is invalid; this path is unreachable in normal use
    }
  }

  protected render(): void {
    super.render();
    // Re-apply JSON error class after parent render resets the container's className
    if (this._jsonError) {
      this.querySelector('.pkts-input-text-area')?.classList.add('pkts-error');
    }
  }
}

customElements.define(PktsInputTextAreaJson.tagName, PktsInputTextAreaJson);
