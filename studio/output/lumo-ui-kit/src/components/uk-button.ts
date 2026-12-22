import { UkElement, defineElement } from '../core/uk-element';

/** uk-button：胶囊按钮，支持主/次/柔和/幽灵/危险变体、加载防重与选中态。 */
export class UkButton extends UkElement {
  static observedAttributes = ['variant', 'size', 'type', 'disabled', 'loading', 'selected', 'full'];
  private button: HTMLButtonElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-block; vertical-align: middle; }
      :host([full]) { display: block; width: 100%; }
      :host([hidden]) { display: none; }
      .btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        width: 100%; min-height: 44px; padding: 0 20px; border: 1px solid transparent;
        border-radius: var(--uk-radius-pill); background: var(--uk-color-primary); color: var(--uk-color-on-primary);
        font-family: var(--uk-font-sans); font-size: var(--uk-text-md); font-weight: 600; line-height: 1;
        white-space: nowrap; cursor: pointer; user-select: none;
        box-shadow: 0 10px 20px -14px var(--uk-color-primary);
        transition: transform var(--uk-duration-fast) var(--uk-ease-standard),
          background-color var(--uk-duration-fast) var(--uk-ease-standard),
          box-shadow var(--uk-duration-fast) var(--uk-ease-standard),
          border-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard);
      }
      .btn:hover:not(:disabled) { background: var(--uk-primary-hover); transform: translateY(-1px); box-shadow: 0 16px 26px -16px var(--uk-color-primary); }
      .btn:active:not(:disabled) { transform: scale(0.97); box-shadow: none; }
      .btn:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .btn:disabled { cursor: not-allowed; opacity: 0.56; box-shadow: none; transform: none; }
      .btn[data-loading] { cursor: progress; }
      .btn[data-loading] .label, .btn[data-loading] .icon { opacity: 0.55; }
      .btn[data-selected] { box-shadow: 0 0 0 2px var(--uk-color-surface), 0 0 0 4px var(--uk-color-primary); }
      :host([variant="secondary"]) .btn { background: var(--uk-color-surface); color: var(--uk-color-text); border-color: var(--uk-color-border-strong); box-shadow: var(--uk-shadow-sm); }
      :host([variant="secondary"]) .btn:hover:not(:disabled) { background: var(--uk-primary-softer); border-color: var(--uk-color-primary); box-shadow: var(--uk-shadow-md); }
      :host([variant="soft"]) .btn { background: var(--uk-primary-soft); color: var(--uk-color-primary); box-shadow: none; }
      :host([variant="soft"]) .btn:hover:not(:disabled) { background: var(--uk-color-primary); color: var(--uk-color-on-primary); }
      :host([variant="ghost"]) .btn { background: transparent; color: var(--uk-color-text); box-shadow: none; }
      :host([variant="ghost"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      :host([variant="danger"]) .btn { background: var(--uk-color-danger); color: var(--uk-color-on-danger); box-shadow: 0 10px 20px -14px var(--uk-color-danger); }
      :host([variant="danger"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--uk-color-danger) 88%, var(--uk-color-text)); }
      :host([variant="dark"]) .btn { background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); box-shadow: none; }
      :host([variant="dark"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--uk-header-dark-bg) 84%, var(--uk-color-surface)); }
      :host([variant="outline"]) .btn { background: transparent; color: var(--uk-color-primary); border-color: var(--uk-color-primary); box-shadow: none; }
      :host([variant="outline"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); }
      :host([size="sm"]) .btn { min-height: 36px; padding: 0 14px; font-size: var(--uk-text-sm); gap: 6px; }
      :host([size="lg"]) .btn { min-height: 52px; padding: 0 26px; font-size: var(--uk-text-lg); }
      .icon { display: inline-flex; align-items: center; justify-content: center; }
      .icon:empty { display: none; }
      .spinner { display: none; width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: uk-spin 0.8s linear infinite; }
      .btn[data-loading] .spinner { display: inline-block; }
      @keyframes uk-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .spinner { animation: none; border-right-color: currentColor; opacity: 0.6; } .btn:hover:not(:disabled) { transform: none; } }
      html[data-uk-motion="reduced"] .btn { transition: none; }
      html[data-uk-motion="reduced"] .spinner { animation: none; }
    `;
  }

  protected template(): string {
    return `<button part="button" class="btn" type="button"><span class="spinner" part="spinner" aria-hidden="true"></span><span class="icon" part="start"><slot name="start"></slot></span><span class="label" part="label"><slot></slot></span><span class="icon" part="end"><slot name="end"></slot></span></button>`;
  }

  protected onMount(): void {
    this.button = this.q<HTMLButtonElement>('button');
    this.button?.addEventListener('click', (event) => {
      if (this.flag('disabled') || this.flag('loading')) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      this.emit('uk-button-press', { variant: this.attr('variant', 'primary') });
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    const btn = this.button;
    if (!btn || !this.isConnected) return;
    const loading = this.flag('loading');
    const disabled = this.flag('disabled');
    btn.disabled = disabled || loading;
    if (loading) btn.dataset.loading = 'true'; else delete btn.dataset.loading;
    btn.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (this.flag('selected')) btn.setAttribute('aria-pressed', 'true'); else btn.removeAttribute('aria-pressed');
    btn.type = (this.attr('type', 'button') as 'button' | 'submit' | 'reset') || 'button';
    const aria = this.getAttribute('aria-label');
    if (aria) btn.setAttribute('aria-label', aria); else btn.removeAttribute('aria-label');
    if (this.flag('disabled')) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
  }
}

defineElement('uk-button', UkButton);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
