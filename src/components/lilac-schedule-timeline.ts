import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon } from '../core/icons';

type TimelineEvent = { id: string; title: string; day: number | string; start: string; duration: number; tone?: string; location?: string };
const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五'];
const TONES = ['blue', 'violet', 'coral', 'mint', 'yellow', 'pink'];

function parseDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null;
}
function iso(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}
function addDays(d: Date, n: number): Date { const c = new Date(d.getTime()); c.setUTCDate(c.getUTCDate() + n); return c; }
function mondayOf(d: Date): Date { const day = d.getUTCDay(); return addDays(d, day === 0 ? -6 : 1 - day); }
function toMinutes(time: string): number {
  const [h, m] = (time || '09:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}
function hhmm(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * lilac-schedule-timeline：周/日视图时间网格，事件块使用绝对定位 + 语义按钮；支持 now-line、空、加载。
 * 事件数据通过 events 属性（数组或 JSON 字符串）提供：{ id,title,day(0-4),start:"09:00",duration(分钟),tone,location }。
 */
export class LilacScheduleTimeline extends LilacElement {
  static observedAttributes = ['view', 'start', 'today', 'selected-day', 'events', 'start-hour', 'end-hour', 'now', 'loading', 'selected-id', 'label', 'empty-text'];
  private _events: TimelineEvent[] | null = null;

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .tl { position: relative; display: flex; flex-direction: column; border-radius: 18px; background: var(--lilac-color-surface); overflow: hidden; }
      .head { display: flex; align-items: stretch; border-bottom: 1px solid var(--lilac-color-border); background: var(--lilac-color-surface); flex: none; }
      .gutter { flex: none; width: 54px; }
      .day-heads { display: grid; flex: 1; min-width: 0; }
      .day-head { padding: 10px 8px; text-align: center; font-size: 11px; font-weight: 600; color: var(--lilac-color-text-muted); border-left: 1px solid var(--lilac-border-subtle); }
      .day-head b { display: block; margin-top: 2px; font-family: var(--lilac-font-display); font-size: 15px; color: var(--lilac-color-text); letter-spacing: -0.01em; }
      .day-head[data-today="true"] b { color: var(--lilac-color-primary); }
      .scroller { overflow: auto; max-height: var(--tl-max-h, 468px); }
      .canvas { display: flex; min-width: var(--tl-min-w, 560px); position: relative; }
      .times { flex: none; width: 54px; padding-top: 4px; }
      .time { height: var(--hour-h, 52px); padding: 0 8px 0 0; text-align: right; font-size: 10px; font-weight: 600; color: var(--lilac-color-text-muted); font-variant-numeric: tabular-nums; transform: translateY(-6px); }
      .cols { flex: 1; display: grid; min-width: 0; }
      .col { position: relative; border-left: 1px solid var(--lilac-border-subtle); height: calc(var(--hour-h, 52px) * var(--hours, 12)); background-image: repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--hour-h, 52px) - 1px), var(--lilac-border-subtle) calc(var(--hour-h, 52px) - 1px), var(--lilac-border-subtle) var(--hour-h, 52px)); }
      .col[data-today="true"] { background-color: color-mix(in srgb, var(--lilac-primary-softer) 70%, transparent); }
      .ev { position: absolute; left: 4px; right: 4px; top: var(--ev-top); height: var(--ev-h); padding: 6px 7px; border: 0; border-left: 3px solid var(--lilac-color-primary); border-radius: 9px; background: color-mix(in srgb, var(--lilac-accent-blue) 28%, var(--lilac-color-surface)); color: var(--lilac-accent-ink); font: inherit; text-align: left; cursor: pointer; overflow: hidden; display: flex; flex-direction: column; gap: 2px; box-shadow: 0 6px 12px -10px var(--lilac-color-text); transition: transform var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .ev:hover { transform: translateY(-1px); box-shadow: 0 10px 18px -12px var(--lilac-color-text); z-index: 2; }
      .ev:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 1px; z-index: 3; }
      .ev[data-tone="violet"] { background: color-mix(in srgb, var(--lilac-accent-violet) 24%, var(--lilac-color-surface)); border-left-color: var(--lilac-accent-violet); }
      .ev[data-tone="coral"] { background: color-mix(in srgb, var(--lilac-accent-coral) 26%, var(--lilac-color-surface)); border-left-color: var(--lilac-accent-coral); }
      .ev[data-tone="mint"] { background: color-mix(in srgb, var(--lilac-accent-mint) 34%, var(--lilac-color-surface)); border-left-color: var(--lilac-accent-mint); }
      .ev[data-tone="yellow"] { background: color-mix(in srgb, var(--lilac-accent-yellow) 32%, var(--lilac-color-surface)); border-left-color: var(--lilac-accent-yellow); }
      .ev[data-tone="pink"] { background: color-mix(in srgb, var(--lilac-accent-pink) 28%, var(--lilac-color-surface)); border-left-color: var(--lilac-accent-pink); }
      .ev[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--lilac-color-surface), 0 0 0 4px var(--lilac-color-primary); z-index: 2; }
      .ev-title { font-size: 11px; font-weight: 700; line-height: 1.3; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
      .ev-time { font-size: 10px; font-weight: 600; opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ev-loc { font-size: 10px; opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .now { position: absolute; left: 0; right: 0; height: 0; border-top: 2px solid var(--lilac-color-danger); z-index: 4; pointer-events: none; }
      .now::before { content: ""; position: absolute; left: -4px; top: -5px; width: 8px; height: 8px; border-radius: 50%; background: var(--lilac-color-danger); animation: lilac-now-pulse 1600ms var(--lilac-ease-standard) infinite; }
      .now-tag { position: absolute; left: 4px; top: -9px; padding: 1px 5px; border-radius: 6px; background: var(--lilac-color-danger); color: var(--lilac-color-on-danger); font-size: 9px; font-weight: 700; }
      .empty, .loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; color: var(--lilac-color-text-muted); font-size: var(--lilac-text-sm); background: color-mix(in srgb, var(--lilac-color-surface) 82%, transparent); pointer-events: none; padding: 20px; }
      .empty-ico { width: 44px; height: 44px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .loading { align-items: stretch; justify-content: flex-start; gap: 12px; padding: 22px 20px 20px 64px; }
      .lbone { height: 46px; border-radius: 10px; background: var(--lilac-color-surface-alt); position: relative; overflow: hidden; }
      .lbone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--lilac-color-surface) 80%, transparent), transparent); animation: lilac-tl-shimmer 1400ms var(--lilac-ease-standard) infinite; }
      .lbone:nth-child(2) { width: 68%; margin-left: 24%; } .lbone:nth-child(3) { width: 52%; margin-left: 12%; }
      @keyframes lilac-tl-shimmer { to { transform: translateX(100%); } }
      @keyframes lilac-now-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .ev { transition: none; } .ev:hover { transform: none; } .now::before { animation: none; } .lbone::after { animation: none; display: none; } }
    `;
  }

  protected template(): string { return `<div class="tl" part="timeline" role="group"></div>`; }

  protected onMount(): void {
    this.q<HTMLElement>('.tl')?.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest?.('.ev') as HTMLElement | null;
      if (!btn) return;
      const ev = this.events.find((e) => e.id === btn.dataset.id);
      if (ev) this.emit('lilac-event-select', { event: ev, id: ev.id }, { cancelable: true });
    });
    this.render();
  }

  get events(): TimelineEvent[] {
    if (this._events) return this._events;
    try {
      const parsed = JSON.parse(this.attr('events', '[]'));
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  set events(value: TimelineEvent[]) { this._events = value ?? []; this.render(); }

  protected attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'events') this._events = null;
    this.render();
  }

  private startDate(): Date {
    const s = parseDate(this.attr('start'));
    return s ? mondayOf(s) : mondayOf(parseDate(this.attr('today')) || new Date());
  }

  private render(): void {
    const tl = this.q<HTMLElement>('.tl');
    if (!tl || !this.isConnected) return;
    const start = this.startDate();
    const weekDates = Array.from({ length: 5 }, (_, i) => addDays(start, i));
    const today = this.attr('today');
    const view = this.attr('view', 'week');
    const startHour = Math.max(0, Math.min(23, Number(this.attr('start-hour', '8')) || 8));
    const endHour = Math.max(startHour + 1, Math.min(24, Number(this.attr('end-hour', '20')) || 20));
    const hours = endHour - startHour;
    const hourH = 52;
    const loading = this.flag('loading');
    const selectedDay = this.attr('selected-day', today || iso(weekDates[0]));
    let visibleDates = weekDates;
    if (view === 'day') {
      const sel = parseDate(selectedDay);
      visibleDates = sel ? [mondayOf(sel)] : [weekDates[0]];
      const idx = Math.max(0, Math.min(4, Math.round((Date.parse((selectedDay || '') + 'T00:00:00Z') - start.getTime()) / 86400000)));
      visibleDates = [addDays(start, idx)];
    }
    const n = visibleDates.length;
    const cols = `repeat(${n}, minmax(0, 1fr))`;
    tl.style.setProperty('--hours', String(hours));
    tl.style.setProperty('--hour-h', `${hourH}px`);
    tl.style.setProperty('--tl-min-w', view === 'day' ? '240px' : '640px');
    tl.setAttribute('aria-label', this.attr('label', view === 'day' ? '日排期' : '周排期'));
    const head = `<div class="head"><div class="gutter"></div><div class="day-heads" style="grid-template-columns:${cols}">${visibleDates.map((d) => `<div class="day-head" data-today="${iso(d) === today}"><span>${WEEKDAYS[d.getUTCDay() === 0 ? 6 : d.getUTCDay() - 1]}</span><b>${d.getUTCMonth() + 1}/${d.getUTCDate()}</b></div>`).join('')}</div></div>`;
    const times = Array.from({ length: hours + 1 }, (_, i) => `<div class="time">${hhmm((startHour + i) * 60)}</div>`).join('');
    const visibleEvents = loading ? [] : this.events.filter((ev) => {
      const dayIndex = typeof ev.day === 'number' ? ev.day : weekDates.findIndex((d) => iso(d) === String(ev.day));
      const dayStartMin = Math.max(startHour * 60, toMinutes(ev.start));
      const dayEndMin = Math.min(endHour * 60, toMinutes(ev.start) + Math.max(30, ev.duration || 60));
      return dayIndex >= 0 && visibleDates.some((d) => iso(d) === iso(addDays(start, dayIndex))) && dayEndMin > startHour * 60 && dayStartMin < endHour * 60;
    });
    const nowMin = this.attr('now') ? toMinutes(this.attr('now')) : -1;
    const bodyCols = visibleDates.map((d, colIdx) => {
      const dateISO = iso(d);
      const dayIndex = Math.round((d.getTime() - start.getTime()) / 86400000);
      let evHtml = '';
      visibleEvents.filter((ev) => (typeof ev.day === 'number' ? ev.day : weekDates.findIndex((w) => iso(w) === String(ev.day))) === dayIndex).forEach((ev, i) => {
        const s = toMinutes(ev.start);
        const e = Math.min(endHour * 60, s + Math.max(30, ev.duration || 60));
        const dur = Math.max(30, e - Math.max(s, startHour * 60));
        const top = ((Math.max(s, startHour * 60) - startHour * 60) / 60) * hourH + 2;
        const height = Math.max(32, (dur / 60) * hourH - 4);
        const tone = ev.tone || TONES[(dayIndex + i) % TONES.length];
        const timeText = `${ev.start}–${hhmm(e)}`;
        const selected = ev.id === this.attr('selected-id');
        const locText = height >= 62 && ev.location ? ev.location : '';
        const aria = `${ev.title}${timeText}${locText}，${dateISO}${ev.location && !locText ? '，' + ev.location : ''}`;
        evHtml += `<button type="button" class="ev" part="event" data-id="${escapeHtml(ev.id)}" data-tone="${tone}" aria-pressed="${selected}" aria-label="${escapeHtml(aria)}" style="--ev-top:${top}px;--ev-h:${height}px"><span class="ev-title">${escapeHtml(ev.title)}</span><span class="ev-time">${timeText}</span>${height >= 62 && ev.location ? `<span class="ev-loc">${escapeHtml(ev.location)}</span>` : ''}</button>`;
      });
      const showNow = (view === 'week' && dateISO === today) || (view === 'day' && (dateISO === today || dateISO === selectedDay)) || false;
      const nowHtml = showNow && nowMin >= startHour * 60 && nowMin <= endHour * 60 ? `<div class="now" aria-hidden="true" style="top:${((nowMin - startHour * 60) / 60) * hourH}px"><span class="now-tag">${hhmm(nowMin)}</span></div>` : '';
      return `<div class="col" data-date="${dateISO}" data-today="${dateISO === today}">${evHtml}${nowHtml}</div>`;
    }).join('');
    let overlay = '';
    if (loading) overlay = '<div class="loading" role="status" aria-label="正在加载排期"><div class="lbone"></div><div class="lbone"></div><div class="lbone"></div></div>';
    else if (this.events.length === 0) overlay = `<div class="empty" role="status"><span class="empty-ico" aria-hidden="true">${icon('calendar', 22)}</span><span>${escapeHtml(this.attr('empty-text', '本周还没有安排'))}</span></div>`;
    tl.innerHTML = `${head}<div class="scroller"><div class="canvas"><div class="times" aria-hidden="true">${times}</div><div class="cols" style="grid-template-columns:${cols}">${bodyCols}</div>${overlay}</div></div>`;
  }
}

defineElement('lilac-schedule-timeline', LilacScheduleTimeline);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
