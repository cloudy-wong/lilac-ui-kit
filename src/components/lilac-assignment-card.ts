import { LilacElement, defineElement, watchSlot } from '../core/lilac-element';
import { icon } from '../core/icons';

/** lilac-assignment-card：作业卡，高优先级/已提交/逾期有文本与图标双重标识。 */
export class LilacAssignmentCard extends LilacElement {
  static observedAttributes = ['title', 'course', 'due', 'priority', 'status', 'points', 'tone'];

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .card { display: flex; flex-direction: column; gap: 8px; padding: 16px 16px 14px; border-radius: var(--lilac-radius-card); background: var(--lilac-color-surface); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-card); transition: transform var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .card:hover { transform: translateY(var(--lilac-hover-lift, -3px)); box-shadow: var(--lilac-shadow-card-hover); }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .kind { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--lilac-color-primary); background: var(--lilac-primary-soft); padding: 4px 9px; border-radius: 999px; }
      .prio { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--lilac-color-text-muted); }
      .prio[data-high="true"] { color: var(--lilac-color-danger); }
      .title { margin: 2px 0 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-lg); font-weight: 700; line-height: 1.35; letter-spacing: -0.01em; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      .meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 4px; }
      .meta span:empty { display: none; }
      .meta .due.danger { color: var(--lilac-color-danger); font-weight: 600; }
      .desc { font-size: var(--lilac-text-xs); line-height: 1.55; color: var(--lilac-color-text-muted); }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 4px; }
      .status { display: inline-flex; align-items: center; gap: 5px; font-size: var(--lilac-text-xs); font-weight: 700; color: var(--lilac-color-text-muted); }
      .status[data-status="submitted"] { color: var(--lilac-color-success); }
      .status[data-status="overdue"] { color: var(--lilac-color-danger); }
      .action { margin-left: auto; flex: none; }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } .card:hover { transform: none; } }
    `;
  }

  protected template(): string {
    return `<article class="card" part="card">
      <div class="top"><span class="kind"><span class="k-ico"></span><span class="k-text"></span></span><span class="prio"></span></div>
      <h3 class="title" part="title"></h3>
      <div class="meta"><span class="course"></span><span class="due"></span><span class="points"></span></div>
      <div class="desc"><slot></slot></div>
      <div class="foot"><span class="status" part="status"></span><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => this.q<HTMLElement>('.desc')?.toggleAttribute('hidden', !has));
    watchSlot(this.q<HTMLSlotElement>('slot[name="action"]'), (has) => this.q<HTMLElement>('.action')?.toggleAttribute('hidden', !has));
    this.update();
  }
  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const status = this.attr('status', 'default');
    const high = this.attr('priority') === 'high' || status === 'high-priority';
    this.q<HTMLElement>('.k-ico')!.innerHTML = icon('edit', 13);
    this.q<HTMLElement>('.k-text')!.textContent = this.attr('tone', '作业');
    const prio = this.q<HTMLElement>('.prio');
    if (prio) {
      prio.hidden = !high;
      prio.dataset.high = high ? 'true' : 'false';
      prio.innerHTML = high ? `${icon('alert', 13)}<span>高优先级</span>` : '';
    }
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '作业');
    const course = this.q<HTMLElement>('.course');
    if (course) { course.hidden = !this.attr('course'); course.innerHTML = this.attr('course') ? `${icon('book', 13)}<span>${this.attr('course')}</span>` : ''; }
    const due = this.q<HTMLElement>('.due');
    if (due) {
      const dangerous = status === 'overdue';
      due.hidden = !this.attr('due');
      due.classList.toggle('danger', dangerous);
      due.innerHTML = this.attr('due') ? `${icon('calendar', 13)}<span>${dangerous ? '已逾期 · ' : ''}${this.attr('due')}</span>` : '';
    }
    const points = this.q<HTMLElement>('.points');
    if (points) { points.hidden = !this.attr('points'); points.textContent = this.attr('points'); }
    const map: Record<string, [string, string]> = { default: ['', 'edit'], submitted: ['已提交', 'check-circle'], overdue: ['已逾期', 'alert'], 'high-priority': ['高优先级', 'alert'] };
    const [text, ico] = map[status] || ['', 'edit'];
    const st = this.q<HTMLElement>('.status');
    if (st) {
      st.dataset.status = status;
      st.hidden = !text;
      st.innerHTML = text ? `${icon(ico as 'check-circle', 14)}<span>${text}</span>` : '';
    }
  }
}

defineElement('lilac-assignment-card', LilacAssignmentCard);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
