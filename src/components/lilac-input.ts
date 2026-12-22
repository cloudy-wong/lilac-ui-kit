import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon } from '../core/icons';

let fieldSeq = 0;

/** lilac-input：表单关联输入框，支持 label、helper、error、clear、prefix/suffix 与校验。 */
export class LilacInput extends LilacElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'placeholder', 'helper', 'error', 'value', 'type', 'name', 'required', 'disabled', 'readonly', 'clearable', 'size', 'invalid', 'hide-label'];
  private uid = `lilac-input-${++fieldSeq}`;
  private input: HTMLInputElement | null = null;
  private verbatim = false;

  protected styles(): string {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label { font-size: var(--lilac-text-sm); font-weight: 600; color: var(--lilac-color-text); line-height: 1.35; }
      .label .req { color: var(--lilac-color-danger); margin-left: 2px; }
      .control { position: relative; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; border-radius: var(--lilac-radius-control); background: var(--lilac-color-surface); border: 1px solid var(--lilac-color-border-strong); transition: border-color var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard), background-color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .control:hover { border-color: var(--lilac-color-primary); }
      .control:focus-within { border-color: var(--lilac-color-primary); box-shadow: var(--lilac-focus-ring); }
      :host([invalid]) .control, .control[data-invalid] { border-color: var(--lilac-color-danger); box-shadow: 0 0 0 3px var(--lilac-danger-soft); }
      .control[data-disabled] { background: var(--lilac-surface-alt, var(--lilac-color-surface-alt)); opacity: 0.72; cursor: not-allowed; }
      input { flex: 1; min-width: 0; height: 42px; border: 0; outline: 0; background: transparent; color: var(--lilac-color-text); font-size: var(--lilac-text-md); line-height: 1.4; }
      input::placeholder { color: var(--lilac-color-text-muted); opacity: 1; }
      input:disabled { cursor: not-allowed; }
      .affix { display: inline-flex; align-items: center; color: var(--lilac-color-text-muted); font-size: var(--lilac-text-sm); flex: none; }
      .affix:empty { display: none; }
      .clear { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: var(--lilac-color-text-muted); flex: none; }
      .clear:hover { background: var(--lilac-neutral-soft); color: var(--lilac-color-text); }
      .msg { font-size: var(--lilac-text-xs); line-height: 1.45; color: var(--lilac-color-text-muted); }
      .msg.error { color: var(--lilac-color-danger); font-weight: 500; }
      :host([size="sm"]) .control { min-height: 38px; padding: 0 10px; }
      :host([size="sm"]) input { height: 36px; font-size: var(--lilac-text-sm); }
      .field[data-invalid] input { caret-color: var(--lilac-color-danger); }
      .field[data-invalid] { animation: lilac-shake-subtle 180ms var(--lilac-ease-standard) 1; }
      @keyframes lilac-shake-subtle { 0%,100% { transform: translateX(0); } 33% { transform: translateX(-2px); } 66% { transform: translateX(2px); } }
      :host([hide-label]) .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .field[data-invalid] { animation: none; } .control { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="field" part="field">
      <label class="label" part="label" for="${this.uid}"><span class="label-text"></span><span class="req" aria-hidden="true">*</span></label>
      <div class="control" part="control">
        <span class="affix" part="prefix"><slot name="prefix"></slot></span>
        <input part="input" id="${this.uid}" autocomplete="off" />
        <button class="clear" part="clear" type="button" hidden aria-label="清除输入">${icon('x', 16)}</button>
        <span class="affix" part="suffix"><slot name="suffix"></slot></span>
      </div>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }

  protected onMount(): void {
    this.input = this.q<HTMLInputElement>('input');
    const input = this.input;
    if (!input) return;
    const initial = this.attr('value');
    if (initial) input.value = initial;
    input.addEventListener('input', () => {
      this.emit('lilac-input', { value: input.value, name: this.attr('name') });
      this.syncClear();
      this.internals?.setFormValue(input.value);
    });
    input.addEventListener('change', () => {
      this.emit('lilac-change', { value: input.value, name: this.attr('name') });
    });
    this.q<HTMLButtonElement>('.clear')?.addEventListener('click', () => {
      input.value = '';
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.emit('lilac-clear', { name: this.attr('name') });
    });
    this.update();
  }

  get value(): string { return this.input?.value ?? this.attr('value'); }
  set value(next: string) {
    this.verbatim = true;
    const val = next ?? '';
    if (this.input) this.input.value = val;
    this.internals?.setFormValue(val);
    this.syncClear();
    this.verbatim = false;
  }
  get name(): string { return this.attr('name'); }
  get disabled(): boolean { return this.flag('disabled'); }
  set disabled(v: boolean) { this.setFlag('disabled', v); }
  get invalid(): boolean { return this.flag('invalid'); }
  set invalid(v: boolean) { this.setFlag('invalid', v); }

  formResetCallback(): void { this.value = this.attr('value'); }
  focus(options?: FocusOptions): void { this.input?.focus(options); }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'value' && this.input && !this.verbatim) {
      this.input.value = value ?? '';
      this.internals?.setFormValue(value ?? '');
    }
    this.update();
  }

  private syncClear(): void {
    const btn = this.q<HTMLButtonElement>('.clear');
    if (!btn) return;
    const hasValue = Boolean(this.input?.value);
    btn.hidden = !(this.flag('clearable') && hasValue && !this.flag('disabled') && !this.flag('readonly'));
  }

  private update(): void {
    const input = this.input;
    if (!input || !this.isConnected) return;
    input.type = this.attr('type', 'text');
    input.name = this.attr('name');
    input.placeholder = this.attr('placeholder');
    input.required = this.flag('required');
    input.disabled = this.flag('disabled');
    input.readOnly = this.flag('readonly');
    const error = this.attr('error');
    const invalid = Boolean(error) || this.flag('invalid');
    const label = this.q<HTMLElement>('.label-text');
    if (label) label.textContent = this.attr('label', '输入框');
    const req = this.q<HTMLElement>('.req');
    if (req) req.hidden = !this.flag('required');
    const field = this.q<HTMLElement>('.field');
    if (field) field.toggleAttribute('data-invalid', invalid);
    const control = this.q<HTMLElement>('.control');
    control?.toggleAttribute('data-disabled', this.flag('disabled'));
    const msg = this.q<HTMLElement>('.msg');
    if (msg) {
      msg.textContent = error || this.attr('helper');
      msg.hidden = !msg.textContent;
      msg.classList.toggle('error', Boolean(error));
    }
    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    input.setAttribute('aria-describedby', `${this.uid}-msg`);
    if (this.flag('required')) input.setAttribute('aria-required', 'true');
    if (this.internals) {
      if (error) this.internals.setValidity({ customError: true }, error, input);
      else if (this.flag('required') && !input.value) this.internals.setValidity({ valueMissing: true }, '请填写此字段', input);
      else this.internals.setValidity({}, '', input);
    }
    this.syncClear();
  }

  private internals: ElementInternals | null = null;
  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }
}

defineElement('lilac-input', LilacInput);
export { escapeHtml };

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
