import { LilacElement, defineElement, clamp } from '../core/lilac-element';
import { icon } from '../core/icons';

/** lilac-pagination：页码、省略号与上一页/下一页，支持紧凑模式与可取消的翻页事件。 */
export class LilacPagination extends LilacElement {
  static observedAttributes = ['page', 'total-pages', 'total', 'page-size', 'compact', 'label', 'siblings'];

  protected styles(): string {
    return `
      :host { display: inline-block; }
      nav { display: inline-flex; align-items: center; gap: 4px; }
      button { display: inline-flex; align-items: center; justify-content: center; min-width: 38px; height: 38px; padding: 0 8px; border: 1px solid transparent; border-radius: 12px; background: transparent; color: var(--lilac-color-text); font: inherit; font-size: var(--lilac-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), color var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard); }
      button:hover:not(:disabled):not([aria-current="page"]) { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      button:active:not(:disabled) { transform: scale(0.95); }
      button[aria-current="page"] { background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); box-shadow: 0 8px 16px -10px var(--lilac-color-primary); cursor: default; }
      button:disabled { opacity: 0.38; cursor: not-allowed; }
      .ellipsis { display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 38px; color: var(--lilac-color-text-muted); }
      .compact-label { padding: 0 8px; font-size: var(--lilac-text-sm); color: var(--lilac-color-text-muted); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }
    `;
  }

  protected template(): string { return `<nav part="nav" aria-label="分页导航"></nav>`; }

  protected onMount(): void {
    this.root.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest?.('button[data-page]') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      const page = Number(btn.dataset.page);
      if (!page || page === this.current) return;
      const allowed = this.emit('lilac-page-change', { page, previous: this.current }, { cancelable: true });
      if (!allowed) return;
      this.setAttribute('page', String(page));
    });
    this.render();
  }

  private get totalPages(): number {
    const explicit = Number(this.attr('total-pages', '0'));
    if (explicit > 0) return Math.max(1, Math.floor(explicit));
    const total = Number(this.attr('total', '0'));
    const size = Math.max(1, Number(this.attr('page-size', '10')) || 10);
    return Math.max(1, Math.ceil(total / size));
  }
  private get current(): number { return clamp(Number(this.attr('page', '1')) || 1, 1, this.totalPages); }

  attributeChangedCallback(): void { this.render(); }

  private render(): void {
    const nav = this.q<HTMLElement>('nav');
    if (!nav || !this.isConnected) return;
    nav.setAttribute('aria-label', this.attr('label', '分页导航'));
    const total = this.totalPages;
    const page = this.current;
    if (this.flag('compact')) {
      nav.innerHTML = `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="上一页">${icon('chevron-left', 18)}</button><span class="compact-label">第 ${page} / ${total} 页</span><button type="button" data-page="${page + 1}" ${page >= total ? 'disabled' : ''} aria-label="下一页">${icon('chevron-right', 18)}</button>`;
      return;
    }
    const siblings = Math.max(0, Math.floor(Number(this.attr('siblings', '1')) || 0));
    const pages = new Set<number>([1, total]);
    for (let i = page - siblings; i <= page + siblings; i++) if (i >= 1 && i <= total) pages.add(i);
    const sorted = Array.from(pages).sort((a, b) => a - b);
    const parts: string[] = [`<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="上一页">${icon('chevron-left', 18)}</button>`];
    let previous = 0;
    sorted.forEach((n) => {
      if (previous && n - previous > 1) parts.push('<span class="ellipsis" aria-hidden="true">…</span>');
      parts.push(`<button type="button" data-page="${n}" ${n === page ? 'aria-current="page" aria-label="第 ' + n + ' 页，当前页"' : 'aria-label="第 ' + n + ' 页"'}>${n}</button>`);
      previous = n;
    });
    parts.push(`<button type="button" data-page="${page + 1}" ${page >= total ? 'disabled' : ''} aria-label="下一页">${icon('chevron-right', 18)}</button>`);
    nav.innerHTML = parts.join('');
  }
}

defineElement('lilac-pagination', LilacPagination);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
