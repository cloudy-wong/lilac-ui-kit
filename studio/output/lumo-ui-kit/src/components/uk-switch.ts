import { UkElement, defineElement } from '../core/uk-element';

/** uk-switch：role=switch，可取消变更事件，Enter/Space 切换。 */
export class UkSwitch extends UkElement {
  static formAssociated = true;
  static observedAttributes = ['checked', 'disabled', 'label', 'description', 'name', 'value', 'size'];
  private button: HTMLButtonElement | null = null;
  private internals: ElementInternals | null = null;

  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }

  protected styles(): string {
    return `
      :host { display: inline-block; }
      .switch { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 4px 2px; border: 0; background: transparent; text-align: left; border-radius: var(--uk-radius-sm); cursor: pointer; }
      .switch:disabled { cursor: not-allowed; opacity: 0.55; }
      .track { position: relative; width: 44px; height: 26px; flex: none; border-radius: 999px; background: var(--uk-color-border-strong); transition: background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .thumb { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--uk-color-surface); box-shadow: var(--uk-shadow-sm); transition: transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      :host([checked]) .track { background: var(--uk-color-primary); }
      :host([checked]) .thumb { transform: translateX(18px); }
      .switch:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .switch:active .thumb { transform: scale(0.92); }
      :host([checked]) .switch:active .thumb { transform: translateX(18px) scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 1px; }
      .label { font-size: var(--uk-text-md); font-weight: 500; color: var(--uk-color-text); line-height: 1.35; }
      .desc { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); line-height: 1.4; }
      :host([size="sm"]) .track { width: 38px; height: 22px; }
      :host([size="sm"]) .thumb { width: 16px; height: 16px; }
      :host([size="sm"][checked]) .thumb { transform: translateX(16px); }
      @media (prefers-reduced-motion: reduce) { .track, .thumb { transition: none; } }
    `;
  }

  protected template(): string {
    return `<button type="button" class="switch" part="switch" role="switch" aria-checked="false"><span class="track" part="track" aria-hidden="true"><span class="thumb" part="thumb"></span></span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></button>`;
  }

  protected onMount(): void {
    this.button = this.q<HTMLButtonElement>('button');
    this.button?.addEventListener('click', () => this.toggle());
    this.sync();
  }

  get checked(): boolean { return this.flag('checked'); }
  set checked(v: boolean) { this.setFlag('checked', v); this.sync(); }

  private toggle(): void {
    if (this.flag('disabled')) return;
    const next = !this.flag('checked');
    const allowed = this.emit('uk-change', { checked: next, name: this.attr('name') }, { cancelable: true });
    if (!allowed) return;
    this.setFlag('checked', next);
    this.internals?.setFormValue(next ? this.attr('value', 'on') : null);
  }

  formResetCallback(): void { this.checked = false; }

  attributeChangedCallback(): void { this.sync(); }

  private sync(): void {
    const btn = this.button;
    if (!btn || !this.isConnected) return;
    btn.disabled = this.flag('disabled');
    btn.setAttribute('aria-checked', this.flag('checked') ? 'true' : 'false');
    btn.setAttribute('aria-label', this.attr('label', '开关'));
    btn.name = this.attr('name');
    const label = this.q<HTMLElement>('.label');
    if (label) { label.textContent = this.attr('label'); label.hidden = !label.textContent; }
    const desc = this.q<HTMLElement>('.desc');
    if (desc) desc.textContent = this.attr('description');
    this.internals?.setFormValue(this.flag('checked') ? this.attr('value', 'on') : null);
  }
}

defineElement('uk-switch', UkSwitch);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
