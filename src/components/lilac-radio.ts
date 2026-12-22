import { LilacElement, defineElement } from '../core/lilac-element';

/** lilac-radio：radiogroup 键盘模型，跨 Shadow DOM 自行管理同 name 分组。 */
export class LilacRadio extends LilacElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'description', 'checked', 'disabled', 'invalid', 'name', 'value'];
  private internals: ElementInternals | null = null;

  constructor() {
    super();
    try { this.internals = this.attachInternals?.() ?? null; } catch { this.internals = null; }
  }

  protected styles(): string {
    return `
      :host { display: inline-block; outline: none; }
      .row { display: inline-flex; align-items: flex-start; gap: 10px; min-height: 44px; padding: 10px 0; cursor: pointer; }
      :host([disabled]) .row { cursor: not-allowed; opacity: 0.58; }
      .dot { position: relative; width: 20px; height: 20px; flex: none; margin-top: 1px; border-radius: 50%; border: 1.5px solid var(--lilac-color-border-strong); background: var(--lilac-color-surface); display: inline-flex; align-items: center; justify-content: center; transition: border-color var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .dot::after { content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--lilac-color-primary); transform: scale(0); transition: transform var(--lilac-duration-fast) var(--lilac-ease-emphasized); }
      :host([checked]) .dot { border-color: var(--lilac-color-primary); }
      :host([checked]) .dot::after { transform: scale(1); }
      .row:hover .dot { border-color: var(--lilac-color-primary); }
      :host(:focus-visible) .dot { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      :host([invalid]) .dot { border-color: var(--lilac-color-danger); }
      :host(:active) .dot { transform: scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 2px; font-size: var(--lilac-text-md); line-height: 1.4; }
      .label { font-weight: 500; }
      .desc { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { .dot, .dot::after { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="row" part="wrapper"><span class="dot" part="dot" aria-hidden="true"></span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></div>`;
  }

  protected onMount(): void {
    this.setAttribute('role', 'radio');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', this.flag('checked') ? '0' : '-1');
    this.addEventListener('click', () => this.select());
    this.addEventListener('keydown', (e) => {
      if (this.flag('disabled')) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.select(); }
      else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        this.moveFocus(dir, true);
      }
    });
    this.reflect();
  }

  get checked(): boolean { return this.flag('checked'); }
  set checked(v: boolean) {
    if (v) { this.peers().forEach((r) => { if (r !== this) r.removeAttribute('checked'); }); this.setAttribute('checked', ''); }
    else this.removeAttribute('checked');
    this.reflect();
  }
  get value(): string { return this.attr('value', 'on'); }

  private peers(): LilacRadio[] {
    const root = this.getRootNode() as Document | ShadowRoot;
    const name = this.attr('name');
    return Array.from(root.querySelectorAll<LilacRadio>('lilac-radio')).filter((r) => r.attr('name') === name);
  }

  private select(): void {
    if (this.flag('disabled')) return;
    const changed = !this.flag('checked');
    this.checked = true;
    if (changed) this.emit('lilac-change', { value: this.value, name: this.attr('name') });
  }

  private moveFocus(dir: number, select: boolean): void {
    const enabled = this.peers().filter((r) => !r.flag('disabled'));
    if (enabled.length === 0) return;
    const idx = enabled.indexOf(this);
    const next = enabled[(idx + dir + enabled.length) % enabled.length];
    enabled.forEach((r) => r.setAttribute('tabindex', r === next ? '0' : '-1'));
    next.focus();
    if (select) next.select();
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'checked' && value !== null) {
      this.peers().forEach((r) => { if (r !== this) r.removeAttribute('checked'); });
    }
    this.reflect();
  }

  private reflect(): void {
    if (!this.isConnected) return;
    this.setAttribute('aria-checked', this.flag('checked') ? 'true' : 'false');
    this.setAttribute('aria-disabled', this.flag('disabled') ? 'true' : 'false');
    this.setAttribute('aria-label', this.attr('label', this.attr('value', '选项')));
    const desc = this.q<HTMLElement>('.desc');
    if (desc) desc.textContent = this.attr('description');
    const label = this.q<HTMLElement>('.label');
    if (label) label.textContent = this.attr('label');
    if (this.flag('checked') || !this.hasAttribute('tabindex')) this.setAttribute('tabindex', this.flag('disabled') ? '-1' : this.flag('checked') ? '0' : this.getAttribute('tabindex') || '-1');
    if (this.flag('disabled')) this.setAttribute('tabindex', '-1');
    this.internals?.setFormValue(this.flag('checked') ? this.value : null);
  }
}

defineElement('lilac-radio', LilacRadio);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
