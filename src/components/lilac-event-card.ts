import { LilacElement, defineElement, watchSlot } from '../core/lilac-element';
import { icon, type IconName } from '../core/icons';

/** lilac-event-card：活动卡，含类型、状态文本、时间/地点与操作插槽；live 状态脉冲可降级。 */
export class LilacEventCard extends LilacElement {
  static observedAttributes = ['title', 'time', 'location', 'type', 'status', 'tone', 'meta'];

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .event { position: relative; display: flex; align-items: flex-start; gap: 11px; padding: 12px 12px 12px 14px; border-radius: 16px; background: var(--lilac-color-surface); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-sm); overflow: hidden; }
      .event::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; width: 3px; border-radius: 0 3px 3px 0; background: var(--lilac-color-primary); }
      .event[data-tone="violet"]::before { background: var(--lilac-accent-violet); } .event[data-tone="coral"]::before { background: var(--lilac-accent-coral); } .event[data-tone="mint"]::before { background: var(--lilac-accent-mint); } .event[data-tone="yellow"]::before { background: var(--lilac-accent-yellow); } .event[data-tone="pink"]::before { background: var(--lilac-accent-pink); }
      .ico { width: 38px; height: 38px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .event[data-tone="violet"] .ico { background: color-mix(in srgb, var(--lilac-accent-violet) 18%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .event[data-tone="coral"] .ico { background: color-mix(in srgb, var(--lilac-accent-coral) 20%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .event[data-tone="mint"] .ico { background: color-mix(in srgb, var(--lilac-accent-mint) 26%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .event[data-tone="yellow"] .ico { background: color-mix(in srgb, var(--lilac-accent-yellow) 26%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .event[data-tone="pink"] .ico { background: color-mix(in srgb, var(--lilac-accent-pink) 20%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); }
      .copy { flex: 1; min-width: 0; }
      .top { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 3px; }
      .type { font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--lilac-color-primary); background: var(--lilac-primary-soft); padding: 2px 7px; border-radius: 999px; }
      .status { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--lilac-color-text-muted); }
      .status .pdot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      .event[data-status="live"] .status { color: var(--lilac-color-danger); }
      .event[data-status="live"] .pdot { animation: lilac-ev-pulse 1200ms var(--lilac-ease-standard) infinite; }
      .event[data-status="done"] .status { color: var(--lilac-color-success); }
      .event[data-status="cancelled"] .status { color: var(--lilac-color-text-muted); }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-md); font-weight: 700; line-height: 1.4; letter-spacing: -0.008em; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      .event[data-status="cancelled"] .title { text-decoration: line-through; color: var(--lilac-color-text-muted); }
      .meta { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 5px; font-size: 11px; color: var(--lilac-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
      .meta .loc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
      .meta span:empty { display: none; }
      .desc { margin-top: 5px; font-size: var(--lilac-text-xs); line-height: 1.5; color: var(--lilac-color-text-muted); }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @keyframes lilac-ev-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .event[data-status="live"] .pdot { animation: none; } }
    `;
  }

  protected template(): string {
    return `<article class="event" part="card" data-tone="blue" data-status="default">
      <span class="ico" part="icon" aria-hidden="true"></span>
      <div class="copy"><div class="top"><span class="type" part="type"></span><span class="status" part="status"><span class="pdot" aria-hidden="true"></span><span class="status-text"></span></span></div><h3 class="title" part="title"></h3><div class="meta"><span class="time-wrap"><span class="t-ico"></span><span class="time"></span></span><span class="loc-wrap"><span class="l-ico"></span><span class="loc"></span></span></div><div class="desc"><slot></slot></div></div>
      <div class="action"><slot name="action"></slot></div>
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
    const type = this.attr('type', 'lesson');
    const status = this.attr('status', 'default');
    const tone = this.attr('tone', type === 'live' || type === 'webinar' ? 'violet' : type === 'task' ? 'yellow' : 'blue');
    const event = this.q<HTMLElement>('.event');
    if (event) { event.dataset.tone = tone; event.dataset.status = status; }
    const typeMap: Record<string, string> = { live: '直播', webinar: '工作坊', lesson: '课程', task: '任务' };
    const iconMap: Record<string, IconName> = { live: 'video', webinar: 'users', lesson: 'book', task: 'edit' };
    this.q<HTMLElement>('.type')!.textContent = typeMap[type] ?? '活动';
    this.q<HTMLElement>('.ico')!.innerHTML = icon(iconMap[type] ?? 'calendar', 19);
    const statusMap: Record<string, string> = { default: '', live: '进行中', done: '已结束', cancelled: '已取消' };
    this.q<HTMLElement>('.status-text')!.textContent = statusMap[status] || '';
    const statusEl = this.q<HTMLElement>('.status');
    if (statusEl) statusEl.hidden = !statusMap[status];
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '活动');
    this.q<HTMLElement>('.time')!.textContent = this.attr('time');
    this.q<HTMLElement>('.loc')!.textContent = this.attr('location');
    this.q<HTMLElement>('.t-ico')!.innerHTML = this.attr('time') ? icon('clock', 13) : '';
    this.q<HTMLElement>('.l-ico')!.innerHTML = this.attr('location') ? icon('map-pin', 13) : '';
    const eventLabel = `${typeMap[type] ?? '活动'}：${this.attr('title', '活动')}${this.attr('time') ? '，' + this.attr('time') : ''}${this.attr('location') ? '，' + this.attr('location') : ''}${statusMap[status] ? '，' + statusMap[status] : ''}`;
    event?.setAttribute('aria-label', eventLabel);
  }
}

defineElement('lilac-event-card', LilacEventCard);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
