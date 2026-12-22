import { LilacElement, defineElement } from '../core/lilac-element';

/** lilac-checkbox：原生复选语义 + 自绘勾选，支持 indeterminate 与表单关联。 */
export class LilacCheckbox extends LilacElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'description', 'checked', 'indeterminate', 'disabled', 'invalid', 'name', 'value', 'required'];
  private input: HTMLInputElement | null = null;
  private internals: ElementInternals | null = null;
  private syncing = false;

  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }

  protected styles(): string {
    return `
      :host { display: inline-block; }
      .row { display: inline-flex; align-items: flex-start; gap: 10px; cursor: pointer; min-height: 44px; padding: 10px 0; }
      .row[data-disabled] { cursor: not-allowed; opacity: 0.6; }
      .box { position: relative; width: 20px; height: 20px; flex: none; margin-top: 1px; }
      input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; z-index: 1; }
      .mark { position: absolute; inset: 0; border-radius: 6px; border: 1.5px solid var(--lilac-color-border-strong); background: var(--lilac-color-surface); color: var(--lilac-color-on-primary); display: flex; align-items: center; justify-content: center; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), border-color var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .mark svg { opacity: 0; transform: scale(0.6); transition: opacity var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-emphasized); }
      input:checked + .mark, input:indeterminate + .mark { background: var(--lilac-color-primary); border-color: var(--lilac-color-primary); }
      input:checked + .mark svg, input:indeterminate + .mark .dash { opacity: 1; transform: scale(1); }
      .dash { position: absolute; width: 10px; height: 2px; border-radius: 2px; background: var(--lilac-color-on-primary); opacity: 0; transform: scale(0.6); transition: opacity var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-emphasized); }
      input:indeterminate + .mark .check { opacity: 0; }
      input:focus-visible + .mark { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      .row:hover .mark { border-color: var(--lilac-color-primary); }
      .box[data-invalid] .mark { border-color: var(--lilac-color-danger); }
      input:active + .mark { transform: scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 2px; font-size: var(--lilac-text-md); line-height: 1.4; }
      .label { font-weight: 500; color: var(--lilac-color-text); }
      .desc { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { .mark, .mark svg, .dash { transition: none; } input:active + .mark { transform: none; } }
    `;
  }

  protected template(): string {
    return `<label class="row" part="wrapper"><span class="box" part="box">
      <input type="checkbox" part="input" />
      <span class="mark" part="mark" aria-hidden="true"><svg class="check" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.2 5.6 10.2 11.5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="dash"></span></span>
      </span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></label>`;
  }

  protected onMount(): void {
    this.input = this.q<HTMLInputElement>('input');
    const input = this.input;
    if (!input) return;
    input.addEventListener('change', () => {
      this.syncing = true;
      this.setFlag('checked', input.checked);
      if (input.checked) this.removeAttribute('indeterminate');
      this.syncing = false;
      this.internals?.setFormValue(input.checked ? this.attr('value', 'on') : null);
      this.emit('lilac-change', { checked: input.checked, value: this.attr('value', 'on'), name: this.attr('name') });
    });
    this.sync();
  }

  get checked(): boolean { return this.input?.checked ?? this.flag('checked'); }
  set checked(v: boolean) { this.setFlag('checked', v); if (this.input) this.input.checked = v; }

  formResetCallback(): void { this.checked = this.flag('default-checked'); }

  attributeChangedCallback(name: string): void {
    if (this.syncing) return;
    if (name === 'checked' || name === 'indeterminate' || name === 'disabled') this.sync();
  }

  private sync(): void {
    const input = this.input;
    if (!input || !this.isConnected) return;
    input.checked = this.flag('checked');
    input.indeterminate = this.flag('indeterminate');
    input.disabled = this.flag('disabled');
    input.required = this.flag('required');
    input.name = this.attr('name');
    input.value = this.attr('value', 'on');
    input.setAttribute('aria-invalid', this.flag('invalid') ? 'true' : 'false');
    const label = this.q<HTMLElement>('.label');
    if (label) { label.textContent = this.attr('label'); label.hidden = !label.textContent; }
    const desc = this.q<HTMLElement>('.desc');
    if (desc) desc.textContent = this.attr('description');
    const row = this.q<HTMLElement>('.row');
    row?.toggleAttribute('data-disabled', this.flag('disabled'));
    this.q<HTMLElement>('.box')?.toggleAttribute('data-invalid', this.flag('invalid'));
    this.q<HTMLElement>('.mark')?.classList.toggle('visible', this.flag('checked') || this.flag('indeterminate'));
    if (this.internals) {
      this.internals.setFormValue(input.checked ? input.value : null);
      if (this.flag('required') && !input.checked) this.internals.setValidity({ valueMissing: true }, '请勾选此项', input);
      else this.internals.setValidity({}, '', input);
    }
  }
}

defineElement('lilac-checkbox', LilacCheckbox);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
