import { UkElement, defineElement, watchSlot } from '../core/uk-element';

/** uk-card：通用卡片容器，支持变体、内边距、交互抬升、选中环与加载骨架。 */
export class UkCard extends UkElement {
  static observedAttributes = ['variant', 'padding', 'interactive', 'selected', 'loading', 'label'];

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .card { position: relative; display: flex; flex-direction: column; height: 100%; padding: var(--card-pad, 24px); border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); color: var(--uk-color-text); transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .inner { display: flex; flex-direction: column; gap: var(--card-gap, 14px); min-height: 0; flex: 1; }
      .media { margin: calc(-1 * var(--card-pad, 24px)) calc(-1 * var(--card-pad, 24px)) 0; border-radius: var(--uk-radius-card) var(--uk-radius-card) 0 0; overflow: hidden; }
      .content { flex: 1; min-width: 0; }
      .foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      :host([padding="none"]) .card { --card-pad: 0px; }
      :host([padding="sm"]) .card { --card-pad: 16px; --card-gap: 10px; }
      :host([padding="lg"]) .card { --card-pad: 28px; --card-gap: 18px; }
      :host([variant="tinted"]) .card { background: var(--uk-color-surface-alt); box-shadow: none; border-color: var(--uk-color-border); }
      :host([variant="flat"]) .card { box-shadow: none; border-color: var(--uk-color-border); }
      :host([variant="outline"]) .card { box-shadow: none; background: transparent; border-color: var(--uk-color-border-strong); }
      :host([variant="primary"]) .card { background: var(--uk-gradient-primary); color: var(--uk-color-on-primary); border-color: transparent; }
      :host([variant="primary"]) .card ::slotted(*) { color: inherit; }
      :host([variant="dark"]) .card { background: var(--uk-gradient-upgrade); color: var(--uk-on-dark); border-color: transparent; }
      :host([variant="dark"]) .content ::slotted(*) { color: inherit; }
      :host([interactive]) .card { cursor: pointer; }
      :host([interactive]) .card:hover { transform: translateY(var(--uk-hover-lift, -3px)); box-shadow: var(--uk-shadow-card-hover); }
      :host([interactive]) .card:active { transform: translateY(0) scale(0.995); }
      :host([interactive]) .card:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 3px; }
      :host([selected]) .card { box-shadow: 0 0 0 2px var(--uk-color-surface), 0 0 0 4px var(--uk-color-primary), var(--uk-shadow-card); }
      :host([loading]) .inner { visibility: hidden; }
      .loader { position: absolute; inset: var(--card-pad, 24px); display: flex; flex-direction: column; gap: 12px; }
      .bone { height: 14px; border-radius: 8px; background: var(--uk-color-surface-alt); position: relative; overflow: hidden; }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 80%, transparent), transparent); animation: uk-card-shimmer 1400ms var(--uk-ease-standard) infinite; }
      .bone.tall { height: 36px; width: 46%; } .bone.short { width: 62%; }
      @keyframes uk-card-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } :host([interactive]) .card:hover { transform: none; } .bone::after { animation: none; display: none; } }
    `;
  }

  protected template(): string {
    return `<article class="card" part="card"><div class="loader" part="loader" hidden aria-hidden="true"><span class="bone tall"></span><span class="bone"></span><span class="bone short"></span></div><div class="inner"><div class="media" part="media-slot"><slot name="media"></slot></div><header class="head" part="header"><slot name="header"></slot></header><div class="content" part="content"><slot></slot></div><footer class="foot" part="footer"><slot name="footer"></slot></footer></div></article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="media"]'), (has) => this.q<HTMLElement>('.media')?.toggleAttribute('hidden', !has));
    watchSlot(this.q<HTMLSlotElement>('slot[name="header"]'), (has) => this.q<HTMLElement>('.head')?.toggleAttribute('hidden', !has));
    watchSlot(this.q<HTMLSlotElement>('slot[name="footer"]'), (has) => this.q<HTMLElement>('.foot')?.toggleAttribute('hidden', !has));
    this.q<HTMLElement>('.card')?.addEventListener('keydown', (event) => {
      if (!this.flag('interactive')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.emit('uk-card-activate', {});
        (event.target as HTMLElement).click?.();
      }
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const loading = this.flag('loading');
    const loader = this.q<HTMLElement>('.loader');
    if (loader) loader.hidden = !loading;
    const card = this.q<HTMLElement>('.card');
    if (card) {
      card.setAttribute('aria-busy', loading ? 'true' : 'false');
      if (this.flag('interactive')) {
        if (!card.hasAttribute('tabindex')) card.tabIndex = 0;
        card.setAttribute('role', 'group');
      } else {
        card.removeAttribute('tabindex');
        card.removeAttribute('role');
      }
      const label = this.attr('label');
      if (label) card.setAttribute('aria-label', label); else card.removeAttribute('aria-label');
    }
  }
}

defineElement('uk-card', UkCard);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
