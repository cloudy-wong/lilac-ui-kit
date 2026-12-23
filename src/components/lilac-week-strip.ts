import { LilacElement, defineElement } from '../core/lilac-element';

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function parseISO(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null;
}
function toISO(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}
function addDays(d: Date, n: number): Date {
  const c = new Date(d.getTime());
  c.setUTCDate(c.getUTCDate() + n);
  return c;
}
function mondayOf(d: Date): Date {
  const day = d.getUTCDay();
  return addDays(d, day === 0 ? -6 : 1 - day);
}

/** lilac-week-strip：一周日期条，radiogroup 语义、方向键/Home/End 切换与可选中的日期。 */
export class LilacWeekStrip extends LilacElement {
  static observedAttributes = ['start', 'selected', 'today', 'label'];

  protected styles(): string {
    return `
      :host { display: block; }
      .strip { display: grid; grid-template-columns: repeat(7, minmax(48px, 1fr)); gap: 6px; }
      .day { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; min-height: 76px; padding: 8px 4px; border: 1px solid transparent; border-radius: 18px; background: transparent; color: var(--lilac-color-text-muted); font: inherit; cursor: pointer; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), color var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .day:hover { background: var(--lilac-primary-softer); color: var(--lilac-color-text); transform: translateY(-1px); }
      .day:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      .day[aria-checked="true"] { background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); box-shadow: 0 14px 24px -16px var(--lilac-color-primary); }
      .w { font-size: 11px; font-weight: 600; color: var(--lilac-color-text-muted); }
      .n { font-family: var(--lilac-font-display); font-size: 20px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; color: inherit; }
      .m { font-size: 10px; font-weight: 600; color: var(--lilac-color-text-muted); }
      .day[aria-checked="true"] .w, .day[aria-checked="true"] .m { color: var(--lilac-color-on-primary); }
      /* 「今天」圆点参与流内排版：与上方月份文字保持 token 间距，不绝对定位压住文字；
         非今天格保留同尺寸占位，保证一周七天高度一致。 */
      .dot { width: 5px; height: 5px; margin-top: var(--lilac-space-1); border-radius: 50%; background: transparent; flex: none; }
      .dot[data-today="true"] { background: var(--lilac-accent-coral); }
      .day[aria-checked="true"] .dot[data-today="true"] { background: var(--lilac-color-on-primary); }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .day { transition: none; } .day:hover { transform: none; } }
    `;
  }

  protected template(): string { return `<div class="strip" part="strip" role="radiogroup"></div>`; }

  private get startDate(): Date {
    const start = parseISO(this.attr('start'));
    if (start) return mondayOf(start);
    return mondayOf(parseISO(this.attr('today')) || new Date());
  }

  protected onMount(): void {
    const strip = this.q<HTMLElement>('.strip');
    strip?.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest?.('.day') as HTMLButtonElement | null;
      if (btn) this.select(btn.dataset.date || '');
    });
    strip?.addEventListener('keydown', (event) => this.onKeydown(event));
    this.render();
  }

  attributeChangedCallback(): void { this.render(); }

  private days(): Array<{ date: string; label: string; weekday: string }> {
    const start = this.startDate;
    const today = this.attr('today');
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { date: toISO(d), label: `${WEEKDAYS[i]}，${d.getUTCMonth() + 1}月${d.getUTCDate()}日${toISO(d) === today ? '，今天' : ''}`, weekday: WEEKDAYS[i] };
    });
  }

  private render(): void {
    const strip = this.q<HTMLElement>('.strip');
    if (!strip || !this.isConnected) return;
    strip.setAttribute('aria-label', this.attr('label', '选择日期'));
    const today = this.attr('today');
    const selected = this.attr('selected', today || toISO(this.startDate));
    strip.innerHTML = this.days().map(({ date, label, weekday }) => {
      const d = parseISO(date) as Date;
      const isSelected = date === selected;
      return `<button type="button" class="day" role="radio" part="day" data-date="${date}" aria-checked="${isSelected}" tabindex="${isSelected ? '0' : '-1'}" aria-label="${label}"><span class="w">${weekday}</span><span class="n">${d.getUTCDate()}</span><span class="m">${d.getUTCMonth() + 1}月</span><span class="dot" data-today="${date === today}" aria-hidden="true"></span></button>`;
    }).join('');
  }

  private select(date: string): void {
    if (!date || date === this.attr('selected')) return;
    const allowed = this.emit('lilac-date-select', { date, previous: this.attr('selected') }, { cancelable: true });
    if (!allowed) return;
    this.setAttribute('selected', date);
    const btn = this.q<HTMLButtonElement>(`.day[data-date="${date}"]`);
    btn?.focus();
  }

  private onKeydown(event: KeyboardEvent): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const list = this.days().map((d) => d.date);
    const current = this.attr('selected', list[0]);
    let idx = Math.max(0, list.indexOf(current));
    if (event.key === 'ArrowLeft') idx = Math.max(0, idx - 1);
    else if (event.key === 'ArrowRight') idx = Math.min(list.length - 1, idx + 1);
    else if (event.key === 'Home') idx = 0;
    else idx = list.length - 1;
    event.preventDefault();
    const next = list[idx];
    if (next !== current) {
      const allowed = this.emit('lilac-date-select', { date: next, previous: current }, { cancelable: true });
      if (!allowed) return;
      this.setAttribute('selected', next);
    }
    window.setTimeout(() => this.q<HTMLButtonElement>(`.day[data-date="${next}"]`)?.focus(), 0);
  }
}

defineElement('lilac-week-strip', LilacWeekStrip);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
