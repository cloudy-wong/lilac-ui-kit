import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon, type IconName } from '../core/icons';

type NavItem = { label: string; icon?: string; href?: string; active?: boolean; badge?: string; id?: string };

/** lilac-sidebar：可折叠图标导航，支持 items JSON / 数组属性、active 指示与徽标。 */
export class LilacSidebar extends LilacElement {
  static observedAttributes = ['items', 'active', 'collapsed', 'label', 'width'];
  private _items: NavItem[] | null = null;

  protected styles(): string {
    return `
      :host { display: flex; flex-direction: column; height: 100%; width: var(--lilac-sidebar-w, 236px); background: var(--lilac-sidebar-bg, var(--lilac-color-surface)); border-right: 1px solid var(--lilac-color-border); }
      nav { display: flex; flex-direction: column; height: 100%; padding: 22px 14px 18px; gap: 18px; min-height: 0; }
      .brand { display: flex; align-items: center; gap: 10px; padding: 2px 8px 0; min-height: 40px; overflow: hidden; }
      .brand ::slotted(*) { flex: none; }
      .items { display: flex; flex-direction: column; gap: 4px; flex: 1; overflow-y: auto; overflow-x: hidden; }
      .item { position: relative; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 8px 10px; border-radius: 14px; color: var(--lilac-color-text-muted); font-size: var(--lilac-text-md); font-weight: 500; text-decoration: none; white-space: nowrap; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), color var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .item:hover { background: var(--lilac-primary-softer); color: var(--lilac-color-text); transform: translateX(2px); }
      .item:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 1px; }
      .item[aria-current="page"] { background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); box-shadow: 0 12px 22px -14px var(--lilac-color-primary); font-weight: 600; }
      .item[aria-current="page"]:hover { background: var(--lilac-primary-hover); color: var(--lilac-color-on-primary); transform: none; }
      .ico { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex: none; border-radius: 9px; }
      .item[aria-current="page"] .ico { background: color-mix(in srgb, var(--lilac-color-surface) 18%, transparent); }
      .label { flex: 1; overflow: hidden; text-overflow: ellipsis; }
      .badge { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); font-size: 11px; font-weight: 700; }
      .item[aria-current="page"] .badge { background: color-mix(in srgb, var(--lilac-color-surface) 24%, transparent); color: var(--lilac-color-on-primary); }
      .foot { padding-top: 12px; border-top: 1px solid var(--lilac-border-subtle); display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
      :host([collapsed]) { width: 76px; }
      :host([collapsed]) nav { padding: 20px 11px 16px; }
      :host([collapsed]) .brand { justify-content: center; padding: 2px 0 0; }
      :host([collapsed]) .label, :host([collapsed]) .badge { display: none; }
      :host([collapsed]) .item { justify-content: center; padding: 8px; }
      :host([collapsed]) .foot { align-items: center; }
      @media (prefers-reduced-motion: reduce) { :host, .item { transition: none; } .item:hover { transform: none; } }
    `;
  }

  protected template(): string {
    return `<nav part="nav"><div class="brand" part="brand"><slot name="brand"></slot></div><div class="items" part="items"><slot></slot></div><div class="foot" part="foot"><slot name="footer"></slot></div></nav>`;
  }

  protected onMount(): void {
    this.q<HTMLElement>('nav')?.setAttribute('aria-label', this.attr('label', '主导航'));
    this.root.addEventListener('click', (event) => {
      const link = (event.target as HTMLElement | null)?.closest?.('[data-nav-index]') as HTMLElement | null;
      if (!link) return;
      const item = this.items[Number(link.dataset.navIndex)];
      if (!item) return;
      const allowed = this.emit('lilac-navigate', { item, index: Number(link.dataset.navIndex) }, { cancelable: true });
      if (!allowed || !item.href || item.href === '#') event.preventDefault();
    });
    this.render();
  }

  get items(): NavItem[] {
    if (!this._items) {
      try {
        const parsed = JSON.parse(this.attr('items', '[]'));
        this._items = Array.isArray(parsed) ? parsed : [];
      } catch { this._items = []; }
    }
    return this._items;
  }
  set items(value: NavItem[]) { this._items = value; this.render(); }

  attributeChangedCallback(name: string): void {
    if (name === 'items') this._items = null;
    if (name === 'width') this.style.setProperty('--lilac-sidebar-w', /^\d+$/.test(this.attr('width')) ? `${this.attr('width')}px` : this.attr('width'));
    this.render();
  }

  private render(): void {
    const host = this.q<HTMLElement>('.items');
    if (!host || !this.isConnected) return;
    const active = this.attr('active');
    host.innerHTML = this.items.map((item, index) => {
      const isActive = active ? item.id === active || item.label === active : Boolean(item.active);
      const ico = icon((item.icon || 'grid') as IconName, 18);
      const badge = item.badge ? `<span class="badge">${escapeHtml(item.badge)}</span>` : '';
      return `<a class="item" part="item" href="${escapeHtml(item.href || '#')}" data-nav-index="${index}"${isActive ? ' aria-current="page"' : ''} title="${escapeHtml(item.label)}"><span class="ico" aria-hidden="true">${ico}</span><span class="label">${escapeHtml(item.label)}</span>${badge}</a>`;
    }).join('');
  }
}

defineElement('lilac-sidebar', LilacSidebar);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
