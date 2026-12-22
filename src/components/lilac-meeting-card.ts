import { LilacElement, defineElement, escapeHtml, watchSlot } from '../core/lilac-element';
import { icon } from '../core/icons';
import './lilac-avatar';

/** lilac-meeting-card：会议卡，显示标题、时间/时长/地点、参会人头像与操作插槽。 */
export class LilacMeetingCard extends LilacElement {
  static observedAttributes = ['title', 'time', 'duration', 'location', 'status', 'attendees', 'label'];

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .meeting { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: var(--lilac-radius-card); background: var(--lilac-card-bg); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-card); overflow: hidden; height: 100%; }
      .meeting::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 4px; background: var(--lilac-gradient-primary); }
      :host([status="soon"]) .meeting::before { background: linear-gradient(90deg, var(--lilac-accent-coral), var(--lilac-accent-yellow)); }
      :host([status="cancelled"]) .meeting::before { background: var(--lilac-color-border-strong); }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .kind { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); font-size: 11px; font-weight: 700; letter-spacing: 0.03em; }
      .state { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; color: var(--lilac-color-text-muted); }
      .state .sdot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      :host([status="soon"]) .state { color: var(--lilac-color-warning); }
      :host([status="soon"]) .state .sdot { animation: lilac-meet-pulse 1200ms var(--lilac-ease-standard) infinite; }
      :host([status="past"]) .state { color: var(--lilac-color-text-muted); }
      :host([status="cancelled"]) .state { color: var(--lilac-color-danger); }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-lg); font-weight: 700; line-height: 1.35; letter-spacing: -0.012em; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      :host([status="cancelled"]) .title { text-decoration: line-through; color: var(--lilac-color-text-muted); }
      .meta { display: flex; flex-direction: column; gap: 5px; font-size: var(--lilac-text-sm); color: var(--lilac-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 6px; }
      .meta span:empty { display: none; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: auto; padding-top: 4px; }
      .people { display: inline-flex; align-items: center; }
      .people ::slotted(*) { margin-left: -8px; }
      .people > *:first-child { margin-left: 0; }
      .avatars { display: inline-flex; align-items: center; }
      .avatars lilac-avatar + lilac-avatar { margin-left: -8px; }
      .name-list { margin-left: 8px; font-size: 11px; color: var(--lilac-color-text-muted); }
      .action { margin-left: auto; }
      @keyframes lilac-meet-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { :host([status="soon"]) .state .sdot { animation: none; } }
    `;
  }

  protected template(): string {
    return `<article class="meeting" part="card">
      <div class="top"><span class="kind"><span class="k-ico"></span><span class="k-text">会议</span></span><span class="state"><span class="sdot" aria-hidden="true"></span><span class="state-text"></span></span></div>
      <h3 class="title" part="title"></h3>
      <div class="meta"><span class="time"></span><span class="loc"></span><span class="dur"></span></div>
      <div class="foot"><div class="people"><span class="avatars"></span><span class="name-list"></span></div><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot[name="action"]'), (has) => this.q<HTMLElement>('.action')?.toggleAttribute('hidden', !has));
    this.update();
  }
  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const status = this.attr('status', 'default');
    this.q<HTMLElement>('.k-ico')!.innerHTML = icon('video', 13);
    const stateText = ({ default: '', soon: '即将开始', past: '已结束', cancelled: '已取消' } as Record<string, string>)[status] || '';
    this.q<HTMLElement>('.state-text')!.textContent = stateText;
    this.q<HTMLElement>('.state')!.hidden = !stateText;
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '会议');
    const time = this.q<HTMLElement>('.time');
    time!.hidden = !this.attr('time');
    time!.innerHTML = this.attr('time') ? `${icon('clock', 15)}<span>${escapeHtml(this.attr('time'))}</span>` : '';
    const loc = this.q<HTMLElement>('.loc');
    loc!.hidden = !this.attr('location');
    loc!.innerHTML = this.attr('location') ? `${icon('map-pin', 15)}<span>${escapeHtml(this.attr('location'))}</span>` : '';
    const dur = this.q<HTMLElement>('.dur');
    dur!.hidden = !this.attr('duration');
    dur!.textContent = this.attr('duration');
    let names: string[] = [];
    try {
      const parsed = JSON.parse(this.attr('attendees', '[]'));
      if (Array.isArray(parsed)) names = parsed.map((p) => typeof p === 'string' ? p : p?.name).filter(Boolean).map(String);
    } catch { names = this.attr('attendees').split(',').map((s) => s.trim()).filter(Boolean); }
    const avatars = this.q<HTMLElement>('.avatars');
    if (avatars) {
      avatars.innerHTML = names.slice(0, 3).map((n) => `<lilac-avatar name="${escapeHtml(n)}" size="sm"></lilac-avatar>`).join('') + (names.length > 3 ? `<lilac-avatar name="更多" size="sm" count="${names.length - 3}"></lilac-avatar>` : '');
    }
    const list = this.q<HTMLElement>('.name-list');
    if (list) {
      list.textContent = names.length ? names.slice(0, 2).join('、') + (names.length > 2 ? ` +${names.length - 2}` : '') : '暂无参会人';
      list.setAttribute('aria-label', names.length ? `参会人：${names.join('、')}` : '暂无参会人');
    }
    const card = this.q<HTMLElement>('.meeting');
    card?.setAttribute('aria-label', `${this.attr('title', '会议')}${this.attr('time') ? '，' + this.attr('time') : ''}${status === 'soon' ? '，即将开始' : status === 'past' ? '，已结束' : status === 'cancelled' ? '，已取消' : ''}`);
  }
}

defineElement('lilac-meeting-card', LilacMeetingCard);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
