import { UkElement, defineElement, clamp, watchSlot } from '../core/uk-element';
import { icon, type IconName } from '../core/icons';
import './uk-progress';

/** uk-course-card：课程卡，渐变封面与原创几何插画，支持 default/enrolled/locked/completed。 */
export class UkCourseCard extends UkElement {
  static observedAttributes = ['title', 'category', 'meta', 'duration', 'progress', 'tone', 'status', 'compact', 'badge'];
  private bar: HTMLElement | null = null;
  private coverIcon: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; height: 100%; }
      .card { position: relative; display: flex; flex-direction: column; height: 100%; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); overflow: hidden; transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .card:hover { transform: translateY(var(--uk-hover-lift, -3px)); box-shadow: var(--uk-shadow-card-hover); }
      .card:focus-within { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .cover { position: relative; height: 128px; flex: none; overflow: hidden; background: var(--uk-gradient-violet); color: var(--uk-on-dark); }
      .cover[data-tone="blue"] { background: var(--uk-gradient-blue); }
      .cover[data-tone="coral"] { background: var(--uk-gradient-coral); color: var(--uk-color-surface); }
      .cover[data-tone="mint"] { background: var(--uk-gradient-mint); color: var(--uk-accent-ink); }
      .cover[data-tone="yellow"] { background: var(--uk-gradient-yellow); color: var(--uk-accent-ink); }
      .cover[data-tone="pink"] { background: var(--uk-gradient-pink); color: var(--uk-accent-ink); }
      .shape { position: absolute; border-radius: 50%; background: color-mix(in srgb, currentColor 16%, transparent); pointer-events: none; }
      .s1 { width: 150px; height: 150px; right: -46px; top: -58px; }
      .s2 { width: 92px; height: 92px; right: 54px; bottom: -48px; border: 2px solid color-mix(in srgb, currentColor 26%, transparent); background: transparent; }
      .s3 { position: absolute; width: 68px; height: 68px; right: 26px; top: 26px; border: 2px dashed color-mix(in srgb, currentColor 34%, transparent); border-radius: 22px; transform: rotate(18deg); }
      .cover-ico { position: absolute; left: 20px; bottom: 16px; width: 48px; height: 48px; border-radius: 15px; display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--uk-color-surface) 22%, transparent); backdrop-filter: blur(8px); }
      .cover-ico svg { width: 26px; height: 26px; }
      .flag { position: absolute; top: 14px; left: 16px; display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: color-mix(in srgb, var(--uk-color-surface) 86%, transparent); color: var(--uk-accent-ink); font-size: 11px; font-weight: 700; line-height: 1.35; backdrop-filter: blur(8px); }
      .body { display: flex; flex-direction: column; gap: 8px; padding: 16px 18px 18px; flex: 1; min-width: 0; }
      .eyebrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; color: var(--uk-color-text-muted); }
      .category { color: var(--uk-color-primary); text-transform: uppercase; letter-spacing: 0.06em; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.34; letter-spacing: -0.012em; color: var(--uk-color-text); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
      .desc { font-size: var(--uk-text-xs); line-height: 1.55; color: var(--uk-color-text-muted); }
      .bar { display: none; align-items: center; gap: 8px; margin-top: 2px; }
      .bar uk-progress { flex: 1; }
      .pct { font-size: var(--uk-text-xs); font-weight: 700; font-variant-numeric: tabular-nums; color: var(--uk-color-text); min-width: 34px; text-align: right; }
      :host([status="enrolled"]) .bar, :host([status="completed"]) .bar { display: flex; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 6px; }
      .meta { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .action { flex: none; }
      :host([status="locked"]) .card { background: var(--uk-color-surface-alt); }
      :host([status="locked"]) .title, :host([status="locked"]) .meta { color: var(--uk-color-text-muted); }
      :host([status="locked"]) .cover { filter: saturate(0.45); }
      :host([status="completed"]) .title { color: var(--uk-color-text); }
      :host([compact]) .cover { height: 88px; }
      :host([compact]) .cover-ico { width: 38px; height: 38px; left: 14px; bottom: 12px; border-radius: 12px; }
      :host([compact]) .body { padding: 12px 14px 14px; gap: 6px; }
      :host([compact]) .title { font-size: var(--uk-text-md); }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } .card:hover { transform: none; } }
    `;
  }

  protected template(): string {
    return `<article class="card" part="card">
      <div class="cover" part="cover" data-tone="violet" aria-hidden="true"><span class="shape s1"></span><span class="shape s2"></span><span class="s3"></span><span class="cover-ico"></span><span class="flag" hidden></span></div>
      <div class="body">
        <div class="eyebrow"><span class="category" part="category"></span><span class="duration" part="duration"></span></div>
        <h3 class="title" part="title"></h3>
        <div class="desc" part="description"><slot></slot></div>
        <div class="bar"><uk-progress value="0" max="100" hide-label></uk-progress><span class="pct"></span></div>
        <div class="foot"><span class="meta" part="meta"></span><span class="action"><slot name="action"></slot></span></div>
      </div>
    </article>`;
  }

  protected onMount(): void {
    this.bar = this.q<HTMLElement>('uk-progress');
    this.coverIcon = this.q<HTMLElement>('.cover-ico');
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => this.q<HTMLElement>('.desc')?.toggleAttribute('hidden', !has));
    watchSlot(this.q<HTMLSlotElement>('slot[name="action"]'), (has) => this.q<HTMLElement>('.action')?.toggleAttribute('hidden', !has));
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const tone = this.attr('tone', 'violet');
    const status = this.attr('status', 'default');
    const cover = this.q<HTMLElement>('.cover');
    if (cover) cover.dataset.tone = tone;
    const iconMap: Record<string, IconName> = { violet: 'sparkles', blue: 'chart', coral: 'target', mint: 'book', yellow: 'timer', pink: 'layers' };
    if (this.coverIcon) this.coverIcon.innerHTML = icon(iconMap[tone] ?? 'book', 26, 2);
    this.q<HTMLElement>('.category')!.textContent = this.attr('category');
    this.q<HTMLElement>('.duration')!.textContent = this.attr('duration');
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '课程');
    this.q<HTMLElement>('.meta')!.textContent = this.attr('meta');
    const raw = Number(this.attr('progress', '0'));
    const progress = clamp(Number.isFinite(raw) ? raw : 0, 0, 100);
    const p = this.bar;
    if (p) {
      p.setAttribute('value', String(progress));
      p.setAttribute('tone', status === 'completed' || progress >= 100 ? 'success' : 'primary');
    }
    this.q<HTMLElement>('.pct')!.textContent = `${Math.round(progress)}%`;
    const flag = this.q<HTMLElement>('.flag');
    const labels: Record<string, string> = { enrolled: '已加入', locked: '未解锁', completed: '已完成', default: this.attr('badge') };
    if (flag) {
      const text = labels[status] || this.attr('badge');
      flag.hidden = !text;
      flag.innerHTML = `${status === 'locked' ? icon('lock', 12) : status === 'completed' ? icon('check', 12) : ''}<span>${text}</span>`;
      const ico = this.q<HTMLElement>('.cover-ico');
      if (ico && status === 'locked') ico.innerHTML = icon('lock', 24, 2);
    }
    this.setAttribute('aria-label', `${this.attr('title', '课程')}，${this.attr('category', '课程')}，进度 ${Math.round(progress)}%`);
  }
}

defineElement('uk-course-card', UkCourseCard);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
