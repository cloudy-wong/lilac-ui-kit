import { LilacElement, defineElement, clamp, watchSlot } from '../core/lilac-element';
import { icon, type IconName } from '../core/icons';
import './lilac-progress';

/** lilac-progress-card：课程/任务进度卡，包含标题、说明、进度条、状态徽标与操作插槽。 */
export class LilacProgressCard extends LilacElement {
  static observedAttributes = ['title', 'subtitle', 'value', 'max', 'status', 'tone', 'icon', 'meta'];
  private progressEl: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .pc { display: flex; flex-direction: column; gap: 14px; padding: 20px; height: 100%; border-radius: var(--lilac-radius-card); background: var(--lilac-card-bg); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-card); }
      .head { display: flex; align-items: flex-start; gap: 12px; }
      .ico { width: 42px; height: 42px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .copy { flex: 1; min-width: 0; }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-lg); font-weight: 700; line-height: 1.3; letter-spacing: -0.01em; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      .sub { margin-top: 3px; font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); line-height: 1.45; }
      .sub:empty { display: none; }
      .badge { flex: none; display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--lilac-info-soft); color: var(--lilac-color-info); white-space: nowrap; }
      :host([status="complete"]) .badge { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      :host([status="overdue"]) .badge { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      :host([status="complete"]) .ico { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      :host([status="overdue"]) .ico { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      :host([tone="accent"]) .ico { background: color-mix(in srgb, var(--lilac-accent-pink) 28%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .barrow { display: flex; align-items: center; gap: 10px; }
      lilac-progress { flex: 1; }
      .pct { font-family: var(--lilac-font-display); font-size: var(--lilac-text-lg); font-weight: 700; font-variant-numeric: tabular-nums; min-width: 44px; text-align: right; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
      .meta { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { * { transition: none; } }
    `;
  }

  protected template(): string {
    return `<article class="pc" part="card">
      <div class="head"><span class="ico" part="icon" aria-hidden="true"></span><div class="copy"><h3 class="title" part="title"></h3><p class="sub" part="subtitle"></p></div><span class="badge" part="badge"></span></div>
      <div class="barrow"><lilac-progress part="progress" value="0" max="100" hide-label></lilac-progress><span class="pct" part="value">0%</span></div>
      <div class="foot"><span class="meta" part="meta"></span><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="action"]'), (has) => this.q<HTMLElement>('.action')?.toggleAttribute('hidden', !has));
    this.progressEl = this.q<HTMLElement>('lilac-progress');
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const max = Math.max(1, Number(this.attr('max', '100')) || 100);
    const value = clamp(Number(this.attr('value', '0')) || 0, 0, max);
    const pct = Math.round((value / max) * 100);
    const status = this.attr('status', 'active');
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '进度');
    this.q<HTMLElement>('.sub')!.textContent = this.attr('subtitle');
    this.q<HTMLElement>('.pct')!.textContent = `${pct}%`;
    this.q<HTMLElement>('.meta')!.textContent = this.attr('meta');
    const statusText = ({ active: '进行中', complete: '已完成', overdue: '已逾期', upcoming: '待开始' } as Record<string, string>)[status] || '进行中';
    this.q<HTMLElement>('.badge')!.textContent = statusText;
    const ico = this.q<HTMLElement>('.ico');
    const iconName = this.attr('icon', status === 'complete' ? 'check-circle' : status === 'overdue' ? 'alert' : 'book');
    if (ico) ico.innerHTML = icon(iconName as IconName, 21);
    const p = this.progressEl;
    if (p) {
      p.setAttribute('value', String(value));
      p.setAttribute('max', String(max));
      p.setAttribute('tone', this.attr('tone', status === 'complete' ? 'success' : status === 'overdue' ? 'danger' : 'primary'));
    }
  }
}

defineElement('lilac-progress-card', LilacProgressCard);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
