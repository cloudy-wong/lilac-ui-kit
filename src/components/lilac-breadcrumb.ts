import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon } from '../core/icons';

type Crumb = { label: string; href?: string };

/** lilac-breadcrumb：通过 items 属性（JSON）或 items 属性对象提供层级路径，末项为当前页。 */
export class LilacBreadcrumb extends LilacElement {
  static observedAttributes = ['items', 'label'];
  private _items: Crumb[] | null = null;

  protected styles(): string {
    return `
      :host { display: block; }
      nav { min-width: 0; }
      ol { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; font-size: var(--lilac-text-sm); color: var(--lilac-color-text-muted); }
      li { display: inline-flex; align-items: center; gap: 2px; min-width: 0; }
      a, button.link { display: inline-flex; align-items: center; min-height: 32px; padding: 4px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--lilac-color-text-muted); font: inherit; text-decoration: none; cursor: pointer; }
      a:hover, button.link:hover { color: var(--lilac-color-primary); background: var(--lilac-primary-softer); }
      .current { padding: 4px 6px; color: var(--lilac-color-text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 220px; }
      .sep { display: inline-flex; color: var(--lilac-color-text-muted); opacity: 0.7; }
    `;
  }

  protected template(): string { return `<nav part="nav" aria-label="面包屑"><ol class="list"></ol></nav>`; }

  protected onMount(): void {
    this.q<HTMLElement>('nav')?.setAttribute('aria-label', this.attr('label', '面包屑'));
    this.root.addEventListener('click', (event) => {
      const link = (event.target as HTMLElement | null)?.closest?.('[data-index]') as HTMLElement | null;
      if (!link) return;
      const index = Number(link.dataset.index);
      const item = this.items[index];
      if (!item) return;
      if (link.tagName === 'BUTTON' || link.getAttribute('href') === '#') event.preventDefault();
      this.emit('lilac-navigate', { index, item }, { cancelable: true });
    });
    this.render();
  }

  get items(): Crumb[] {
    if (this._items) return this._items;
    try {
      const parsed = JSON.parse(this.attr('items', '[]'));
      return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.label === 'string') : [];
    } catch { return []; }
  }
  set items(value: Crumb[]) { this._items = value; if (this.isConnected) this.render(); }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'items') { this._items = null; this.render(); }
  }

  private render(): void {
    const list = this.q<HTMLElement>('.list');
    if (!list) return;
    const items = this.items;
    if (items.length === 0) { list.innerHTML = '<li><span class="current">页面</span></li>'; return; }
    list.innerHTML = items.map((item, i) => {
      const last = i === items.length - 1;
      const sep = last ? '' : `<span class="sep" aria-hidden="true">${icon('chevron-right', 14)}</span>`;
      if (last) return `<li><span class="current" aria-current="page">${escapeHtml(item.label)}</span></li>`;
      const inner = item.href ? `<a href="${escapeHtml(item.href)}" data-index="${i}">${escapeHtml(item.label)}</a>` : `<button type="button" class="link" data-index="${i}">${escapeHtml(item.label)}</button>`;
      return `<li>${inner}${sep}</li>`;
    }).join('');
  }
}

defineElement('lilac-breadcrumb', LilacBreadcrumb);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
