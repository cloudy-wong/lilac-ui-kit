import { LilacElement, defineElement, escapeHtml, watchSlot } from '../core/lilac-element';
import { icon } from '../core/icons';

type Chip = { id: string; label: string; active?: boolean };
let filterSeq = 0;

/** lilac-filter-bar：搜索 + 可切换筛选标签 + 清除全部 + 可选更多筛选插槽。 */
export class LilacFilterBar extends LilacElement {
  static observedAttributes = ['placeholder', 'query', 'chips', 'collapsible', 'expanded', 'hide-search', 'label'];
  private uid = `lilac-filter-${++filterSeq}`;
  private _chips: Chip[] | null = null;
  private searchInput: HTMLInputElement | null = null;
  private active = new Set<string>();

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 10px; border-radius: 20px; background: var(--lilac-color-surface); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-sm); }
      .search { position: relative; display: flex; align-items: center; gap: 6px; flex: 1 1 220px; min-width: 180px; min-height: 40px; padding: 0 10px; border-radius: var(--lilac-radius-pill); background: var(--lilac-color-surface-alt); border: 1px solid transparent; transition: border-color var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .search:focus-within { border-color: var(--lilac-color-primary); box-shadow: var(--lilac-focus-ring); background: var(--lilac-color-surface); }
      .s-ico { display: inline-flex; color: var(--lilac-color-text-muted); flex: none; }
      input { flex: 1; min-width: 0; height: 38px; border: 0; outline: 0; background: transparent; color: var(--lilac-color-text); font: inherit; font-size: var(--lilac-text-sm); }
      input::placeholder { color: var(--lilac-color-text-muted); opacity: 1; }
      input::-webkit-search-cancel-button { display: none; }
      .clear-x { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: var(--lilac-color-text-muted); cursor: pointer; }
      .clear-x:hover { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .chips { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .chip { display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding: 0 11px; border: 1px solid var(--lilac-color-border); border-radius: 999px; background: var(--lilac-color-surface); color: var(--lilac-color-text-muted); font: inherit; font-size: var(--lilac-text-xs); font-weight: 600; cursor: pointer; white-space: nowrap; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), color var(--lilac-duration-fast) var(--lilac-ease-standard), border-color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .chip:hover { border-color: var(--lilac-color-primary); color: var(--lilac-color-primary); }
      .chip[aria-pressed="true"] { background: var(--lilac-color-primary); border-color: var(--lilac-color-primary); color: var(--lilac-color-on-primary); }
      .chip:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      .clear { display: inline-flex; align-items: center; min-height: 34px; padding: 0 8px; border: 0; border-radius: 9px; background: transparent; color: var(--lilac-color-primary); font: inherit; font-size: var(--lilac-text-xs); font-weight: 700; cursor: pointer; }
      .clear:hover { background: var(--lilac-primary-soft); }
      .extra { display: flex; align-items: center; gap: 6px; }
      :host([collapsible]) .extra { display: none; flex-basis: 100%; }
      :host([collapsible][expanded]) .extra { display: flex; }
      .more { display: none; align-items: center; gap: 5px; min-height: 34px; padding: 0 10px; border: 1px solid var(--lilac-color-border); border-radius: 999px; background: var(--lilac-color-surface); color: var(--lilac-color-text); font: inherit; font-size: var(--lilac-text-xs); font-weight: 600; cursor: pointer; }
      :host([collapsible]) .more { display: inline-flex; }
      .more[aria-expanded="true"] { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); border-color: transparent; }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .search, .chip { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="bar" part="bar" role="search">
      <label class="search" for="${this.uid}"><span class="s-ico" aria-hidden="true">${icon('search', 18)}</span><span class="sr">搜索与筛选</span><input id="${this.uid}" type="search" autocomplete="off" /><button class="clear-x" type="button" hidden aria-label="清除搜索">${icon('x', 15)}</button></label>
      <div class="chips" role="group" aria-label="快捷筛选"></div>
      <div class="extra"><slot></slot></div>
      <button class="more" type="button" aria-expanded="false">${icon('filter', 15)}<span>更多筛选</span></button>
      <button class="clear" type="button" hidden>清除筛选</button>
    </div>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => {
      const extra = this.q<HTMLElement>('.extra');
      if (extra) extra.hidden = !has;
    });
    this.searchInput = this.q<HTMLInputElement>('input');
    const input = this.searchInput;
    if (input) {
      input.placeholder = this.attr('placeholder', '搜索…');
      input.value = this.attr('query');
      input.addEventListener('input', () => this.emitChange());
    }
    this.q<HTMLButtonElement>('.clear-x')?.addEventListener('click', () => { if (input) { input.value = ''; input.focus(); } this.emitChange(); });
    this.q<HTMLButtonElement>('.clear')?.addEventListener('click', () => this.clearAll());
    this.q<HTMLButtonElement>('.more')?.addEventListener('click', (event) => {
      const btn = event.currentTarget as HTMLButtonElement;
      const open = !this.flag('expanded');
      this.toggleAttribute('expanded', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    this.q<HTMLButtonElement>('.more')?.setAttribute('aria-expanded', this.flag('expanded') ? 'true' : 'false');
    this.root.addEventListener('click', (event) => {
      const chip = (event.target as HTMLElement | null)?.closest?.('.chip') as HTMLButtonElement | null;
      if (!chip) return;
      const id = chip.dataset.id || '';
      if (this.active.has(id)) this.active.delete(id); else this.active.add(id);
      chip.setAttribute('aria-pressed', this.active.has(id) ? 'true' : 'false');
      this.emitChange();
    });
    this.renderChips();
  }

  get chips(): Chip[] {
    if (!this._chips) {
      try { const p = JSON.parse(this.attr('chips', '[]')); this._chips = Array.isArray(p) ? p : []; } catch { this._chips = []; }
    }
    return this._chips || [];
  }
  set chips(v: Chip[]) { this._chips = v ?? []; this.active = new Set(this.chips.filter((c) => c.active).map((c) => c.id)); this.renderChips(); }
  get query(): string { return this.searchInput?.value ?? this.attr('query'); }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'chips') { this._chips = null; this.active = new Set(this.chips.filter((c) => c.active).map((c) => c.id)); this.renderChips(); }
    if (name === 'query' && this.searchInput && this.searchInput.value !== (value ?? '')) this.searchInput.value = value ?? '';
    if (name === 'placeholder' && this.searchInput) this.searchInput.placeholder = value ?? '';
    if (name === 'expanded') this.q<HTMLButtonElement>('.more')?.setAttribute('aria-expanded', value !== null ? 'true' : 'false');
  }

  private renderChips(): void {
    const box = this.q<HTMLElement>('.chips');
    if (!box || !this.isConnected) return;
    this.active = new Set(Array.from(this.active).filter((id) => this.chips.some((c) => c.id === id)));
    this.chips.forEach((c) => { if (c.active) this.active.add(c.id); });
    box.innerHTML = this.chips.map((c) => `<button type="button" class="chip" data-id="${escapeHtml(c.id)}" aria-pressed="${this.active.has(c.id)}">${escapeHtml(c.label)}</button>`).join('');
    this.syncButtons();
  }

  private emitChange(): void {
    const query = this.searchInput?.value ?? '';
    this.syncButtons();
    this.emit('lilac-filter-change', { query, active: Array.from(this.active) });
  }

  private syncButtons(): void {
    const has = Boolean(this.query) || this.active.size > 0;
    this.q<HTMLButtonElement>('.clear')!.hidden = !has;
    this.q<HTMLButtonElement>('.clear-x')!.hidden = !this.query;
  }

  private clearAll(): void {
    if (this.searchInput) this.searchInput.value = '';
    this.active.clear();
    this.querySelectorAll?.('.chip');
    this.root.querySelectorAll<HTMLElement>('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
    this.removeAttribute('query');
    this.emitChange();
    this.searchInput?.focus();
  }
}

defineElement('lilac-filter-bar', LilacFilterBar);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
