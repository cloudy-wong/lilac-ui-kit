import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon } from '../core/icons';

let selectSeq = 0;

/** lilac-select：基于原生 select 的增强封装，支持 label/helper/error、表单关联与动态 options。 */
export class LilacSelect extends LilacElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'placeholder', 'helper', 'error', 'name', 'value', 'disabled', 'required', 'invalid', 'size', 'hide-label'];
  private uid = `lilac-select-${++selectSeq}`;
  private select: HTMLSelectElement | null = null;
  private internals: ElementInternals | null = null;
  private _options: Array<{ label: string; value: string; disabled?: boolean }> | null = null;

  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }

  protected styles(): string {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label { font-size: var(--lilac-text-sm); font-weight: 600; color: var(--lilac-color-text); }
      .label .req { color: var(--lilac-color-danger); margin-left: 2px; }
      .wrap { position: relative; display: flex; align-items: center; }
      select { appearance: none; -webkit-appearance: none; width: 100%; min-height: 44px; padding: 0 38px 0 12px; border-radius: var(--lilac-radius-control); border: 1px solid var(--lilac-color-border-strong); background: var(--lilac-color-surface); color: var(--lilac-color-text); font: inherit; font-size: var(--lilac-text-md); line-height: 1.4; cursor: pointer; transition: border-color var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      select:hover:not(:disabled) { border-color: var(--lilac-color-primary); }
      select:focus-visible { outline: 0; border-color: var(--lilac-color-primary); box-shadow: var(--lilac-focus-ring); }
      select:disabled { background: var(--lilac-color-surface-alt); opacity: 0.72; cursor: not-allowed; }
      select[data-invalid] { border-color: var(--lilac-color-danger); box-shadow: 0 0 0 3px var(--lilac-danger-soft); }
      .chevron { position: absolute; right: 12px; color: var(--lilac-color-text-muted); pointer-events: none; display: inline-flex; }
      .msg { font-size: var(--lilac-text-xs); line-height: 1.45; color: var(--lilac-color-text-muted); }
      .msg.error { color: var(--lilac-color-danger); font-weight: 500; }
      :host([size="sm"]) select { min-height: 38px; font-size: var(--lilac-text-sm); }
      :host([hide-label]) .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
      @media (prefers-reduced-motion: reduce) { select { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="field" part="field">
      <label class="label" part="label" for="${this.uid}"><span class="label-text"></span><span class="req" aria-hidden="true">*</span></label>
      <div class="wrap">
        <select part="select" id="${this.uid}"></select>
        <span class="chevron" aria-hidden="true">${icon('chevron-down', 18)}</span>
      </div>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }

  protected onMount(): void {
    this.select = this.q<HTMLSelectElement>('select');
    const sel = this.select;
    if (!sel) return;
    this.populate();
    sel.addEventListener('change', () => {
      this.internals?.setFormValue(sel.value);
      this.emit('lilac-change', { value: sel.value, name: this.attr('name') });
    });
    this.update();
  }

  get options(): Array<{ label: string; value: string; disabled?: boolean }> {
    return this._options ?? this.readLightOptions();
  }
  set options(list) {
    this._options = list ?? [];
    if (this.select) { this.populate(); this.update(); }
  }
  get value(): string { return this.select?.value ?? this.attr('value'); }
  set value(next: string) {
    if (this.select) {
      this.select.value = next ?? '';
      this.internals?.setFormValue(this.select.value);
    }
  }

  private readLightOptions(): Array<{ label: string; value: string; disabled?: boolean }> {
    return Array.from(this.querySelectorAll('option')).map((opt) => ({
      label: opt.textContent?.trim() || opt.value,
      value: opt.getAttribute('value') ?? opt.textContent?.trim() ?? '',
      disabled: opt.hasAttribute('disabled')
    }));
  }

  private populate(): void {
    const sel = this.select;
    if (!sel) return;
    const opts = this.options;
    const ph = this.attr('placeholder');
    const parts: string[] = [];
    if (ph) parts.push(`<option value="" disabled>${escapeHtml(ph)}</option>`);
    opts.forEach((o) => parts.push(`<option value="${escapeHtml(o.value)}"${o.disabled ? ' disabled' : ''}>${escapeHtml(o.label)}</option>`));
    sel.innerHTML = parts.join('');
    const wanted = this.attr('value');
    if (wanted && opts.some((o) => o.value === wanted)) sel.value = wanted;
    else if (!ph && opts.length > 0) sel.value = opts[0].value;
  }

  formResetCallback(): void { this.value = this.attr('value'); }

  attributeChangedCallback(name: string): void {
    if (name === 'value' && this.select) {
      const wanted = this.attr('value');
      if (wanted) this.select.value = wanted;
      this.internals?.setFormValue(this.select.value);
    }
    this.update();
  }

  private update(): void {
    const sel = this.select;
    if (!sel || !this.isConnected) return;
    sel.name = this.attr('name');
    sel.disabled = this.flag('disabled');
    sel.required = this.flag('required');
    const error = this.attr('error');
    const invalid = Boolean(error) || this.flag('invalid');
    sel.toggleAttribute('data-invalid', invalid);
    sel.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    sel.setAttribute('aria-describedby', `${this.uid}-msg`);
    const label = this.q<HTMLElement>('.label-text');
    if (label) label.textContent = this.attr('label', '请选择');
    const req = this.q<HTMLElement>('.req');
    if (req) req.hidden = !this.flag('required');
    const msg = this.q<HTMLElement>('.msg');
    if (msg) {
      msg.textContent = error || this.attr('helper');
      msg.hidden = !msg.textContent;
      msg.classList.toggle('error', Boolean(error));
    }
    if (this.internals) {
      if (error) this.internals.setValidity({ customError: true }, error, sel);
      else if (this.flag('required') && !sel.value) this.internals.setValidity({ valueMissing: true }, '请选择一项', sel);
      else this.internals.setValidity({}, '', sel);
      this.internals.setFormValue(sel.value);
    }
  }
}

defineElement('lilac-select', LilacSelect);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
