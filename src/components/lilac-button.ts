import { LilacElement, defineElement } from '../core/lilac-element';

/** lilac-button：胶囊按钮，支持主/次/柔和/幽灵/危险变体、加载防重与选中态。 */
export class LilacButton extends LilacElement {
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
        border-radius: var(--lilac-radius-pill); background: var(--lilac-color-primary); color: var(--lilac-color-on-primary);
        font-family: var(--lilac-font-sans); font-size: var(--lilac-text-md); font-weight: 600; line-height: 1;
        white-space: nowrap; cursor: pointer; user-select: none;
        box-shadow: 0 10px 20px -14px var(--lilac-color-primary);
        transition: transform var(--lilac-duration-fast) var(--lilac-ease-standard),
          background-color var(--lilac-duration-fast) var(--lilac-ease-standard),
          box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard),
          border-color var(--lilac-duration-fast) var(--lilac-ease-standard), color var(--lilac-duration-fast) var(--lilac-ease-standard);
      }
      .btn:hover:not(:disabled) { background: var(--lilac-primary-hover); transform: translateY(-1px); box-shadow: 0 16px 26px -16px var(--lilac-color-primary); }
      .btn:active:not(:disabled) { transform: scale(0.97); box-shadow: none; }
      .btn:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      .btn:disabled { cursor: not-allowed; opacity: 0.56; box-shadow: none; transform: none; }
      .btn[data-loading] { cursor: progress; }
      .btn[data-loading] .label, .btn[data-loading] .icon { opacity: 0.55; }
      .btn[data-selected] { box-shadow: 0 0 0 2px var(--lilac-color-surface), 0 0 0 4px var(--lilac-color-primary); }
      :host([variant="secondary"]) .btn { background: var(--lilac-color-surface); color: var(--lilac-color-text); border-color: var(--lilac-color-border-strong); box-shadow: var(--lilac-shadow-sm); }
      :host([variant="secondary"]) .btn:hover:not(:disabled) { background: var(--lilac-primary-softer); border-color: var(--lilac-color-primary); box-shadow: var(--lilac-shadow-md); }
      :host([variant="soft"]) .btn { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); box-shadow: none; }
      :host([variant="soft"]) .btn:hover:not(:disabled) { background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); }
      :host([variant="ghost"]) .btn { background: transparent; color: var(--lilac-color-text); box-shadow: none; }
      :host([variant="ghost"]) .btn:hover:not(:disabled) { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      :host([variant="danger"]) .btn { background: var(--lilac-color-danger); color: var(--lilac-color-on-danger); box-shadow: 0 10px 20px -14px var(--lilac-color-danger); }
      :host([variant="danger"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--lilac-color-danger) 88%, var(--lilac-color-text)); }
      :host([variant="dark"]) .btn { background: var(--lilac-header-dark-bg); color: var(--lilac-header-dark-text); box-shadow: none; }
      :host([variant="dark"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--lilac-header-dark-bg) 84%, var(--lilac-color-surface)); }
      :host([variant="outline"]) .btn { background: transparent; color: var(--lilac-color-primary); border-color: var(--lilac-color-primary); box-shadow: none; }
      :host([variant="outline"]) .btn:hover:not(:disabled) { background: var(--lilac-primary-soft); }
      :host([size="sm"]) .btn { min-height: 36px; padding: 0 14px; font-size: var(--lilac-text-sm); gap: 6px; }
      :host([size="lg"]) .btn { min-height: 52px; padding: 0 26px; font-size: var(--lilac-text-lg); }
      .icon { display: inline-flex; align-items: center; justify-content: center; }
      .icon:empty { display: none; }
      .spinner { display: none; width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: lilac-spin 0.8s linear infinite; }
      .btn[data-loading] .spinner { display: inline-block; }
      @keyframes lilac-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .spinner { animation: none; border-right-color: currentColor; opacity: 0.6; } .btn:hover:not(:disabled) { transform: none; } }
      html[data-lilac-motion="reduced"] .btn { transition: none; }
      html[data-lilac-motion="reduced"] .spinner { animation: none; }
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
      this.emit('lilac-button-press', { variant: this.attr('variant', 'primary') });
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

defineElement('lilac-button', LilacButton);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
