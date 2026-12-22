import { UkElement, defineElement, clamp, watchSlot } from '../core/uk-element';
import { icon, type IconName } from '../core/icons';
import './uk-progress';

/** uk-progress-card：课程/任务进度卡，包含标题、说明、进度条、状态徽标与操作插槽。 */
export class UkProgressCard extends UkElement {
  static observedAttributes = ['title', 'subtitle', 'value', 'max', 'status', 'tone', 'icon', 'meta'];
  private progressEl: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .pc { display: flex; flex-direction: column; gap: 14px; padding: 20px; height: 100%; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); }
      .head { display: flex; align-items: flex-start; gap: 12px; }
      .ico { width: 42px; height: 42px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .copy { flex: 1; min-width: 0; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.3; letter-spacing: -0.01em; color: var(--uk-color-text); overflow-wrap: anywhere; }
      .sub { margin-top: 3px; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); line-height: 1.45; }
      .sub:empty { display: none; }
      .badge { flex: none; display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--uk-info-soft); color: var(--uk-color-info); white-space: nowrap; }
      :host([status="complete"]) .badge { background: var(--uk-success-soft); color: var(--uk-color-success); }
      :host([status="overdue"]) .badge { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      :host([status="complete"]) .ico { background: var(--uk-success-soft); color: var(--uk-color-success); }
      :host([status="overdue"]) .ico { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      :host([tone="accent"]) .ico { background: color-mix(in srgb, var(--uk-accent-pink) 28%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .barrow { display: flex; align-items: center; gap: 10px; }
      uk-progress { flex: 1; }
      .pct { font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; font-variant-numeric: tabular-nums; min-width: 44px; text-align: right; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
      .meta { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { * { transition: none; } }
    `;
  }

  protected template(): string {
    return `<article class="pc" part="card">
      <div class="head"><span class="ico" part="icon" aria-hidden="true"></span><div class="copy"><h3 class="title" part="title"></h3><p class="sub" part="subtitle"></p></div><span class="badge" part="badge"></span></div>
      <div class="barrow"><uk-progress part="progress" value="0" max="100" hide-label></uk-progress><span class="pct" part="value">0%</span></div>
      <div class="foot"><span class="meta" part="meta"></span><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="action"]'), (has) => this.q<HTMLElement>('.action')?.toggleAttribute('hidden', !has));
    this.progressEl = this.q<HTMLElement>('uk-progress');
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

defineElement('uk-progress-card', UkProgressCard);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
