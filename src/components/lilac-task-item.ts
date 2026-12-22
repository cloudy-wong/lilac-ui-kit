import { LilacElement, defineElement, watchSlot } from '../core/lilac-element';

/** lilac-task-item：任务行，原生 checkbox 语义、可取消切换、优先级/截止日期与状态文本。 */
export class LilacTaskItem extends LilacElement {
  static observedAttributes = ['title', 'meta', 'due', 'status', 'priority', 'checked', 'disabled', 'tag'];
  private input: HTMLInputElement | null = null;

  protected styles(): string {
    return `
      :host { display: block; }
      .row { display: flex; align-items: flex-start; gap: 10px; padding: 10px 10px; border-radius: 14px; min-height: 52px; background: transparent; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .row:hover { background: var(--lilac-primary-softer); }
      :host([status="done"]) .row { background: color-mix(in srgb, var(--lilac-color-success) 6%, transparent); }
      .check { position: relative; width: 24px; height: 24px; flex: none; margin-top: 1px; cursor: pointer; }
      input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; z-index: 1; }
      .box { position: absolute; inset: 2px; border-radius: 8px; border: 1.5px solid var(--lilac-color-border-strong); background: var(--lilac-color-surface); display: flex; align-items: center; justify-content: center; color: var(--lilac-color-on-primary); transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), border-color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .box svg { opacity: 0; transform: scale(0.5); transition: opacity var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-emphasized); }
      input:checked + .box { background: var(--lilac-color-success); border-color: var(--lilac-color-success); }
      input:checked + .box svg { opacity: 1; transform: scale(1); }
      input:focus-visible + .box { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      input:disabled + .box { opacity: 0.5; cursor: not-allowed; }
      .copy { flex: 1; min-width: 0; }
      .title-row { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 4px 8px; }
      .title { font-size: var(--lilac-text-md); font-weight: 600; line-height: 1.4; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      :host([status="done"]) .title { text-decoration: line-through; color: var(--lilac-color-text-muted); font-weight: 500; }
      .chips { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 5px; }
      .chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 700; line-height: 1.4; background: var(--lilac-neutral-soft); color: var(--lilac-color-text-muted); white-space: nowrap; }
      .chip:empty { display: none; }
      .chip[data-priority="high"] { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      .chip[data-priority="medium"] { background: var(--lilac-warning-soft); color: var(--lilac-color-warning); }
      .chip.due[data-overdue="true"] { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      .chip.tag { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .meta-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; min-height: 28px; }
      .meta { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
      .meta:empty { display: none; }
      .actions { display: inline-flex; align-items: center; gap: 4px; flex: none; margin-left: auto; }
      .status-text { font-size: 11px; font-weight: 700; color: var(--lilac-color-text-muted); }
      :host([status="done"]) .status-text { color: var(--lilac-color-success); }
      :host([status="overdue"]) .status-text { color: var(--lilac-color-danger); }
      :host([status="in-progress"]) .status-text { color: var(--lilac-color-primary); }
      @media (prefers-reduced-motion: reduce) { .row, .box, .box svg { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="row" part="row">
      <label class="check"><input type="checkbox" part="checkbox" aria-label="完成任务" /><span class="box" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.4 7.2 5.6 10.3 11.6 3.9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></label>
      <div class="copy">
        <div class="title-row"><span class="title" part="title"></span><span class="chips"><span class="chip priority"></span><span class="chip tag"></span><span class="chip due"></span></span></div>
        <div class="meta-row"><span class="meta"><span class="meta-text"></span><span class="status-text"></span></span><span class="actions"><slot name="actions"></slot></span></div>
      </div>
    </div>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="actions"]'), (has) => this.q<HTMLElement>('.actions')?.toggleAttribute('hidden', !has));
    this.input = this.q<HTMLInputElement>('input');
    const input = this.input;
    if (!input) return;
    input.addEventListener('change', () => {
      const done = input.checked;
      const allowed = this.emit('lilac-task-toggle', { done, title: this.attr('title') }, { cancelable: true });
      if (!allowed) { this.sync(); return; }
      this.syncFromState(done);
      this.emit('lilac-task-change', { done, title: this.attr('title'), status: this.attr('status', 'pending') });
    });
    this.sync();
  }

  private syncFromState(done: boolean): void {
    if (done) {
      this.setAttribute('checked', '');
      this.setAttribute('status', 'done');
    } else {
      this.removeAttribute('checked');
      this.setAttribute('status', 'pending');
    }
    this.sync();
  }

  attributeChangedCallback(): void { this.sync(); }

  private sync(): void {
    const input = this.input;
    if (!input || !this.isConnected) return;
    const done = this.flag('checked') || this.attr('status') === 'done';
    input.checked = done;
    input.disabled = this.flag('disabled');
    input.setAttribute('aria-checked', done ? 'true' : 'false');
    const title = this.attr('title', '任务');
    input.setAttribute('aria-label', `${done ? '标记为未完成' : '标记为完成'}：${title}`);
    this.q<HTMLElement>('.title')!.textContent = title;
    const meta = this.q<HTMLElement>('.meta-text');
    if (meta) meta.textContent = this.attr('meta');
    const priority = this.attr('priority', 'low');
    const priorityEl = this.q<HTMLElement>('.priority');
    if (priorityEl) {
      priorityEl.dataset.priority = priority;
      priorityEl.textContent = priority === 'high' ? '高优先级' : priority === 'medium' ? '中优先级' : '';
    }
    const tag = this.q<HTMLElement>('.tag');
    if (tag) tag.textContent = this.attr('tag');
    const due = this.attr('due');
    const dueEl = this.q<HTMLElement>('.due');
    const overdue = this.attr('status') === 'overdue' && !done;
    if (dueEl) {
      dueEl.hidden = !due;
      dueEl.dataset.overdue = overdue ? 'true' : 'false';
      dueEl.textContent = overdue && due ? `已逾期 · ${due}` : due;
    }
    const statusMap: Record<string, string> = { pending: '', 'in-progress': '进行中', overdue: '已逾期', done: '已完成' };
    this.q<HTMLElement>('.status-text')!.textContent = statusMap[this.attr('status', 'pending')] ?? '';
  }
}

defineElement('lilac-task-item', LilacTaskItem);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
