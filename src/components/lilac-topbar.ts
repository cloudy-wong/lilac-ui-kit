import { LilacElement, defineElement, watchSlot } from '../core/lilac-element';

/** lilac-topbar：顶部工具栏，提供 leading / search / actions 插槽与 sticky 支持。 */
export class LilacTopbar extends LilacElement {
  static observedAttributes = ['title', 'subtitle', 'sticky', 'label'];

  protected styles(): string {
    return `
      :host { display: block; }
      header { display: flex; align-items: center; gap: 16px; min-height: 72px; padding: 14px 32px; background: color-mix(in srgb, var(--lilac-color-background) 82%, transparent); backdrop-filter: blur(14px); }
      :host([sticky]) header { position: sticky; top: 0; z-index: var(--lilac-z-sticky, 20); }
      .left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 0 1 auto; }
      .titles { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .title { font-family: var(--lilac-font-display); font-size: var(--lilac-text-xl); font-weight: 700; letter-spacing: -0.015em; line-height: 1.25; color: var(--lilac-color-text); white-space: nowrap; }
      .title:empty { display: none; }
      .sub { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); white-space: nowrap; }
      .sub:empty { display: none; }
      .search { flex: 1 1 280px; max-width: 440px; margin-left: auto; min-width: 0; }
      .actions { display: flex; align-items: center; gap: 8px; flex: none; margin-left: 0; }
      .search[hidden] + .actions { margin-left: auto; }
      @media (max-width: 860px) {
        header { flex-wrap: wrap; padding: 12px 16px; gap: 10px; min-height: 64px; }
        .search { order: 3; flex-basis: 100%; max-width: none; }
        .title { font-size: var(--lilac-text-lg); }
      }
    `;
  }

  protected template(): string {
    return `<header part="header">
      <div class="left" part="leading"><slot name="leading"></slot><div class="titles"><span class="title" part="title"></span><span class="sub" part="subtitle"></span></div></div>
      <div class="search" part="search" role="search"><slot name="search"></slot></div>
      <div class="actions" part="actions"><slot name="actions"></slot></div>
    </header>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="search"]'), (has) => {
      const search = this.q<HTMLElement>('.search');
      if (search) search.hidden = !has;
    });
    this.update();
  }
  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    this.q<HTMLElement>('.title')!.textContent = this.attr('title');
    this.q<HTMLElement>('.sub')!.textContent = this.attr('subtitle');
    this.q<HTMLElement>('header')?.setAttribute('aria-label', this.attr('label', this.attr('title', '顶部工具栏')));
  }
}

defineElement('lilac-topbar', LilacTopbar);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
