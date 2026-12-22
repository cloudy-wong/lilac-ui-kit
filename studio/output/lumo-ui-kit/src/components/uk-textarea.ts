import { UkElement, defineElement } from '../core/uk-element';

let areaSeq = 0;

/** uk-textarea：多行输入，带字符计数、校验与表单关联。 */
export class UkTextarea extends UkElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'placeholder', 'helper', 'error', 'value', 'name', 'required', 'disabled', 'readonly', 'maxlength', 'rows', 'counter', 'invalid', 'hide-label'];
  private uid = `uk-textarea-${++areaSeq}`;
  private textarea: HTMLTextAreaElement | null = null;
  private internals: ElementInternals | null = null;

  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }

  protected styles(): string {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
      .label { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text); }
      .counter { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
      textarea { width: 100%; min-height: 104px; padding: 11px 12px; resize: vertical; border-radius: var(--uk-radius-control); border: 1px solid var(--uk-color-border-strong); background: var(--uk-color-surface); color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-md); line-height: 1.55; transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      textarea::placeholder { color: var(--uk-color-text-muted); opacity: 1; }
      textarea:hover:not(:disabled) { border-color: var(--uk-color-primary); }
      textarea:focus { outline: 0; border-color: var(--uk-color-primary); box-shadow: var(--uk-focus-ring); }
      textarea[data-invalid] { border-color: var(--uk-color-danger); box-shadow: 0 0 0 3px var(--uk-danger-soft); }
      textarea:disabled { background: var(--uk-color-surface-alt); opacity: 0.72; cursor: not-allowed; }
      .msg { font-size: var(--uk-text-xs); line-height: 1.45; color: var(--uk-color-text-muted); }
      .msg.error { color: var(--uk-color-danger); font-weight: 500; }
      :host([hide-label]) .label-row { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
      @media (prefers-reduced-motion: reduce) { textarea { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="field" part="field">
      <div class="label-row">
        <label class="label" part="label" for="${this.uid}"></label>
        <span class="counter" part="counter" hidden></span>
      </div>
      <textarea part="textarea" id="${this.uid}"></textarea>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }

  protected onMount(): void {
    this.textarea = this.q<HTMLTextAreaElement>('textarea');
    const ta = this.textarea;
    if (!ta) return;
    ta.value = this.attr('value');
    ta.addEventListener('input', () => {
      this.emit('uk-input', { value: ta.value, name: this.attr('name') });
      this.internals?.setFormValue(ta.value);
      this.updateCounter();
      this.updateValidity();
    });
    ta.addEventListener('change', () => this.emit('uk-change', { value: ta.value, name: this.attr('name') }));
    this.update();
  }

  get value(): string { return this.textarea?.value ?? this.attr('value'); }
  set value(next: string) {
    const val = next ?? '';
    if (this.textarea) this.textarea.value = val;
    this.internals?.setFormValue(val);
    this.updateCounter();
  }
  get name(): string { return this.attr('name'); }

  formResetCallback(): void { this.value = this.attr('value'); }
  focus(options?: FocusOptions): void { this.textarea?.focus(options); }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'value' && this.textarea && this.textarea.value !== (value ?? '')) {
      this.textarea.value = value ?? '';
      this.internals?.setFormValue(value ?? '');
    }
    this.update();
  }

  private updateCounter(): void {
    const ta = this.textarea;
    const counter = this.q<HTMLElement>('.counter');
    if (!ta || !counter) return;
    const max = Number(this.attr('maxlength', '0')) || 0;
    const show = this.flag('counter') || max > 0;
    counter.hidden = !show;
    counter.textContent = max > 0 ? `${ta.value.length} / ${max}` : `${ta.value.length} 字`;
  }

  private updateValidity(): void {
    const ta = this.textarea;
    if (!ta || !this.internals) return;
    const error = this.attr('error');
    if (error) this.internals.setValidity({ customError: true }, error, ta);
    else if (this.flag('required') && !ta.value.trim()) this.internals.setValidity({ valueMissing: true }, '请填写此字段', ta);
    else this.internals.setValidity({}, '', ta);
  }

  private update(): void {
    const ta = this.textarea;
    if (!ta || !this.isConnected) return;
    ta.name = this.attr('name');
    ta.placeholder = this.attr('placeholder');
    ta.required = this.flag('required');
    ta.disabled = this.flag('disabled');
    ta.readOnly = this.flag('readonly');
    const max = Number(this.attr('maxlength', '0')) || 0;
    if (max > 0) ta.maxLength = max; else ta.removeAttribute('maxlength');
    ta.rows = Number(this.attr('rows', '3')) || 3;
    const error = this.attr('error');
    const invalid = Boolean(error) || this.flag('invalid');
    ta.toggleAttribute('data-invalid', invalid);
    ta.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    ta.setAttribute('aria-describedby', `${this.uid}-msg`);
    const label = this.q<HTMLElement>('.label');
    if (label) label.textContent = this.attr('label', '多行输入');
    const msg = this.q<HTMLElement>('.msg');
    if (msg) {
      msg.textContent = error || this.attr('helper');
      msg.hidden = !msg.textContent;
      msg.classList.toggle('error', Boolean(error));
    }
    this.updateCounter();
    this.updateValidity();
  }
}

defineElement('uk-textarea', UkTextarea);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
