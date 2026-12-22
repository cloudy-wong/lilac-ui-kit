import { UkElement, defineElement } from '../core/uk-element';

/** uk-icon-button：圆形/圆角图标按钮，强制可访问名称。 */
export class UkIconButton extends UkElement {
  static observedAttributes = ['label', 'title', 'variant', 'size', 'disabled', 'selected', 'badge'];
  private button: HTMLButtonElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-block; vertical-align: middle; }
      .btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        width: 44px; height: 44px; padding: 0; border: 1px solid transparent; border-radius: 50%;
        background: transparent; color: var(--uk-color-text); cursor: pointer;
        transition: transform var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard);
      }
      .btn:hover:not(:disabled) { background: var(--uk-primary-soft); color: var(--uk-color-primary); transform: translateY(-1px); }
      .btn:active:not(:disabled) { transform: scale(0.94); }
      .btn:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .btn[data-selected] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 10px 20px -12px var(--uk-color-primary); }
      :host([variant="soft"]) .btn { background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-sm); }
      :host([variant="soft"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); }
      :host([variant="solid"]) .btn { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 12px 24px -14px var(--uk-color-primary); }
      :host([variant="solid"]) .btn:hover:not(:disabled) { background: var(--uk-primary-hover); color: var(--uk-color-on-primary); }
      :host([variant="outline"]) .btn { border-color: var(--uk-color-border-strong); background: transparent; }
      :host([variant="dark"]) .btn { background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); }
      :host([size="sm"]) .btn { width: 36px; height: 36px; }
      :host([size="lg"]) .btn { width: 52px; height: 52px; }
      ::slotted(svg) { width: 20px; height: 20px; }
      :host([size="sm"]) ::slotted(svg) { width: 18px; height: 18px; }
      :host([size="lg"]) ::slotted(svg) { width: 24px; height: 24px; }
      .badge { position: absolute; top: 3px; right: 1px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--uk-color-danger); color: var(--uk-color-on-danger); font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 2px solid var(--uk-color-surface); }
      @media (hover: none) { .btn { min-width: 44px; min-height: 44px; } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover:not(:disabled), .btn:active:not(:disabled) { transform: none; } }
    `;
  }

  protected template(): string {
    return `<button part="button" class="btn" type="button"><slot></slot><span class="badge" part="badge" hidden></span></button>`;
  }

  protected onMount(): void {
    this.button = this.q<HTMLButtonElement>('button');
    this.button?.addEventListener('click', (event) => {
      if (this.flag('disabled')) { event.preventDefault(); event.stopImmediatePropagation(); }
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    const btn = this.button;
    if (!btn || !this.isConnected) return;
    btn.disabled = this.flag('disabled');
    btn.setAttribute('aria-label', this.attr('label', this.attr('title', '图标按钮')));
    if (this.attr('title')) btn.title = this.attr('title'); else btn.removeAttribute('title');
    if (this.flag('selected')) btn.setAttribute('aria-pressed', 'true'); else btn.removeAttribute('aria-pressed');
    if (this.flag('selected')) btn.dataset.selected = 'true'; else delete btn.dataset.selected;
    const badge = this.q<HTMLElement>('.badge');
    const count = this.attr('badge');
    if (badge) {
      badge.hidden = !count;
      badge.textContent = count;
      badge.setAttribute('aria-label', count ? `${count} 条未读` : '');
    }
  }
}

defineElement('uk-icon-button', UkIconButton);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
