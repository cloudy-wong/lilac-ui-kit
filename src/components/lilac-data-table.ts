import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon } from '../core/icons';
import './lilac-badge';

type Column = { key: string; label: string; sortable?: boolean; align?: 'left' | 'center' | 'right'; width?: string };
type Row = Record<string, unknown>;

/** lilac-data-table：语义 table，支持列配置、排序（aria-sort）、行选择、加载骨架与空状态。 */
export class LilacDataTable extends LilacElement {
  static observedAttributes = ['columns', 'rows', 'caption', 'density', 'selectable', 'loading', 'empty-text', 'sort-key', 'sort-dir', 'row-key'];
  private _columns: Column[] | null = null;
  private _rows: Row[] | null = null;
  private selected = new Set<string>();

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .wrap { position: relative; overflow-x: auto; border-radius: 18px; border: 1px solid var(--lilac-color-border); background: var(--lilac-color-surface); }
      table { width: 100%; border-collapse: collapse; font-size: var(--lilac-text-sm); min-width: 560px; }
      caption { text-align: left; padding: 14px 16px 0; font-weight: 700; font-family: var(--lilac-font-display); font-size: var(--lilac-text-lg); color: var(--lilac-color-text); }
      th { text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--lilac-color-text-muted); background: var(--lilac-color-surface-alt); padding: 11px 14px; white-space: nowrap; border-bottom: 1px solid var(--lilac-color-border); }
      td { padding: 12px 14px; border-bottom: 1px solid var(--lilac-border-subtle); color: var(--lilac-color-text); vertical-align: middle; }
      tbody tr:last-child td { border-bottom: 0; }
      tbody tr:hover td { background: color-mix(in srgb, var(--lilac-primary-softer) 70%, transparent); }
      tbody tr[aria-selected="true"] td { background: var(--lilac-primary-softer); }
      .align-center { text-align: center; } .align-right { text-align: right; }
      .sort { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px; margin: -2px -4px; border: 0; border-radius: 6px; background: transparent; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; }
      .sort:hover { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .sort .ind { display: inline-flex; opacity: 0.45; }
      th[aria-sort="ascending"] .sort .ind, th[aria-sort="descending"] .sort .ind { opacity: 1; color: var(--lilac-color-primary); }
      th[aria-sort="descending"] .sort .ind { transform: rotate(180deg); }
      .sel { width: 40px; text-align: center; padding-left: 12px; padding-right: 6px; }
      input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--lilac-color-primary); cursor: pointer; }
      .cell-wrap { overflow-wrap: anywhere; }
      .state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 34px 20px; color: var(--lilac-color-text-muted); font-size: var(--lilac-text-sm); text-align: center; }
      .state-ico { width: 42px; height: 42px; border-radius: 13px; display: inline-flex; align-items: center; justify-content: center; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      :host([density="compact"]) th, :host([density="compact"]) td { padding: 7px 10px; }
      :host([density="compact"]) table { font-size: var(--lilac-text-xs); }
      .lbone { display: inline-block; height: 12px; width: 78%; border-radius: 6px; background: var(--lilac-color-surface-alt); position: relative; overflow: hidden; }
      .lbone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--lilac-color-surface) 80%, transparent), transparent); animation: lilac-dt-shimmer 1400ms var(--lilac-ease-standard) infinite; }
      @keyframes lilac-dt-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .lbone::after { animation: none; display: none; } }
    `;
  }

  protected template(): string { return `<div class="wrap" part="wrapper"><table part="table"><caption class="sr-only"></caption><thead></thead><tbody></tbody></table><div class="state" hidden></div></div>`; }

  protected onMount(): void {
    this.root.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest?.('.sort') as HTMLButtonElement | null;
      if (btn) this.onSort(btn.dataset.key || '');
      const row = (event.target as HTMLElement | null)?.closest?.('.row-toggle') as HTMLInputElement | null;
      if (row) this.onRowToggle(row.dataset.key || '', row.checked);
    });
    this.q<HTMLInputElement>('.select-all')?.addEventListener('change', () => {});
    this.root.addEventListener('change', (event) => {
      const all = event.target as HTMLInputElement;
      if (all.classList.contains('select-all')) this.toggleAll(all.checked);
    });
    this.render();
  }

  get columns(): Column[] {
    if (!this._columns) {
      try { const p = JSON.parse(this.attr('columns', '[]')); this._columns = Array.isArray(p) ? p : []; } catch { this._columns = []; }
    }
    return this._columns || [];
  }
  set columns(v: Column[]) { this._columns = v ?? []; this.render(); }
  get rows(): Row[] {
    if (!this._rows) {
      try { const p = JSON.parse(this.attr('rows', '[]')); this._rows = Array.isArray(p) ? p : []; } catch { this._rows = []; }
    }
    return this._rows || [];
  }
  set rows(v: Row[]) { this._rows = v ?? []; this.selected.clear(); this.render(); }

  attributeChangedCallback(name: string): void {
    if (name === 'columns') this._columns = null;
    if (name === 'rows') { this._rows = null; this.selected.clear(); }
    this.render();
  }

  private keyOf(row: Row, index: number): string {
    const k = this.attr('row-key', 'id');
    return String(row[k] ?? row.id ?? index);
  }

  private onSort(key: string): void {
    if (!key) return;
    const currentKey = this.attr('sort-key');
    const currentDir = this.attr('sort-dir', 'asc');
    const dir = currentKey === key && currentDir === 'asc' ? 'desc' : 'asc';
    const allowed = this.emit('lilac-sort', { key, dir }, { cancelable: true });
    if (!allowed) return;
    this.setAttribute('sort-key', key);
    this.setAttribute('sort-dir', dir);
  }

  private onRowToggle(key: string, checked: boolean): void {
    if (checked) this.selected.add(key); else this.selected.delete(key);
    this.emit('lilac-row-select', { selectedKeys: Array.from(this.selected) });
    this.render();
  }

  private toggleAll(checked: boolean): void {
    if (checked) this.rows.forEach((r, i) => this.selected.add(this.keyOf(r, i))); else this.selected.clear();
    this.emit('lilac-row-select', { selectedKeys: Array.from(this.selected) });
    this.render();
  }

  private sortedRows(): Row[] {
    const key = this.attr('sort-key');
    if (!key) return this.rows;
    const dir = this.attr('sort-dir', 'asc') === 'desc' ? -1 : 1;
    return [...this.rows].sort((a, b) => {
      const av = a[key]; const bv = b[key];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? ''), 'zh-CN') * dir;
    });
  }

  private cellHtml(value: unknown): string {
    if (value == null || value === '') return '<span class="lilac-muted">—</span>';
    if (typeof value === 'object' && !Array.isArray(value)) {
      const v = value as { badge?: string; tone?: string; text?: string; variant?: string };
      if (v.badge) return `<lilac-badge tone="${escapeHtml(v.tone || 'neutral')}" variant="${escapeHtml(v.variant || 'soft')}">${escapeHtml(v.badge)}</lilac-badge>`;
      return escapeHtml(v.text ?? JSON.stringify(value));
    }
    return escapeHtml(value);
  }

  private render(): void {
    const table = this.q<HTMLTableElement>('table');
    const thead = this.q<HTMLElement>('thead');
    const tbody = this.q<HTMLElement>('tbody');
    const state = this.q<HTMLElement>('.state');
    const caption = this.q<HTMLElement>('caption');
    if (!table || !thead || !tbody || !state || !caption || !this.isConnected) return;
    const cols = this.columns;
    const rows = this.sortedRows();
    const loading = this.flag('loading');
    const selectable = this.flag('selectable');
    const captionText = this.attr('caption', '数据表格');
    caption.textContent = captionText;
    table.setAttribute('aria-label', captionText);
    table.setAttribute('aria-busy', loading ? 'true' : 'false');
    const sortKey = this.attr('sort-key');
    const sortDir = this.attr('sort-dir', 'asc');
    const arrow = icon('chevron-up', 13, 2.2);
    const allChecked = rows.length > 0 && rows.every((r, i) => this.selected.has(this.keyOf(r, i)));
    thead.innerHTML = `<tr>${selectable ? `<th class="sel" scope="col"><input type="checkbox" class="select-all" aria-label="选择全部行" ${allChecked ? 'checked' : ''}/></th>` : ''}${cols.map((c) => {
      const align = c.align === 'right' ? ' align-right' : c.align === 'center' ? ' align-center' : '';
      const ariaSort = c.sortable ? (sortKey === c.key ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none') : '';
      const inner = c.sortable ? `<button type="button" class="sort" data-key="${escapeHtml(c.key)}">${escapeHtml(c.label)}<span class="ind" aria-hidden="true">${arrow}</span></button>` : escapeHtml(c.label);
      return `<th scope="col" class="${align.trim()}" ${ariaSort ? `aria-sort="${ariaSort}"` : ''} ${c.width ? `style="width:${escapeHtml(c.width)}"` : ''}>${inner}</th>`;
    }).join('')}</tr>`;
    const allBox = this.q<HTMLInputElement>('.select-all');
    if (allBox) {
      allBox.checked = allChecked;
      const some = rows.some((r, i) => this.selected.has(this.keyOf(r, i)));
      allBox.indeterminate = some && !allChecked;
    }
    if (loading) {
      tbody.innerHTML = Array.from({ length: 4 }, () => `<tr>${selectable ? '<td class="sel"></td>' : ''}${cols.map(() => '<td><span class="lbone"></span></td>').join('')}</tr>`).join('');
      state.hidden = true;
      return;
    }
    if (rows.length === 0) {
      tbody.innerHTML = '';
      state.hidden = false;
      state.innerHTML = `<span class="state-ico" aria-hidden="true">${icon('search-off', 20)}</span><span>${escapeHtml(this.attr('empty-text', '暂时没有数据'))}</span>`;
      return;
    }
    state.hidden = true;
    tbody.innerHTML = rows.map((row, index) => {
      const key = this.keyOf(row, index);
      const isSel = this.selected.has(key);
      const firstText = cols[0] ? this.cellHtml(row[cols[0].key]).replace(/<[^>]+>/g, '') : '';
      return `<tr aria-selected="${isSel}" data-key="${escapeHtml(key)}">${selectable ? `<td class="sel"><input type="checkbox" class="row-toggle" data-key="${escapeHtml(key)}" aria-label="选择 ${escapeHtml(firstText)}" ${isSel ? 'checked' : ''}/></td>` : ''}${cols.map((c) => `<td class="cell-wrap ${c.align === 'right' ? 'align-right' : c.align === 'center' ? 'align-center' : ''}">${this.cellHtml(row[c.key])}</td>`).join('')}</tr>`;
    }).join('');
  }
}

defineElement('lilac-data-table', LilacDataTable);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
