import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';
import { icon, type IconName } from '../core/icons';
import { countUp } from '../motion/animate';

/** lilac-stat-card：统计卡，数字 + 趋势箭头 + 文本，可加载骨架与数字滚动。 */
export class LilacStatCard extends LilacElement {
  static observedAttributes = ['label', 'value', 'delta', 'trend', 'tone', 'hint', 'icon', 'prefix', 'suffix', 'loading', 'animate-number'];
  private cancelCount: (() => void) | null = null;

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; }
      .stat { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border-radius: var(--lilac-radius-card); background: var(--lilac-card-bg); border: var(--lilac-card-border); box-shadow: var(--lilac-shadow-card); height: 100%; overflow: hidden; }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .label { font-size: var(--lilac-text-sm); font-weight: 600; color: var(--lilac-color-text-muted); line-height: 1.4; }
      .ico { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 13px; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); flex: none; }
      .stat[data-tone="success"] .ico { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      .stat[data-tone="warning"] .ico { background: var(--lilac-warning-soft); color: var(--lilac-color-warning); }
      .stat[data-tone="danger"] .ico { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      .stat[data-tone="info"] .ico { background: var(--lilac-info-soft); color: var(--lilac-color-info); }
      .value-row { display: flex; align-items: baseline; gap: 3px; flex-wrap: wrap; min-width: 0; }
      .num { font-family: var(--lilac-font-display); font-size: clamp(26px, 2.4vw, 36px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.05; color: var(--lilac-color-text); font-variant-numeric: tabular-nums; }
      .prefix, .suffix { font-size: var(--lilac-text-sm); font-weight: 600; color: var(--lilac-color-text-muted); }
      .meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; min-height: 20px; }
      .trend { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px; font-size: var(--lilac-text-xs); font-weight: 700; background: var(--lilac-neutral-soft); color: var(--lilac-color-text-muted); }
      .trend[data-trend="up"] { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      .trend[data-trend="down"] { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      .trend[data-trend="flat"] { background: var(--lilac-info-soft); color: var(--lilac-color-info); }
      .hint { font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      .real { display: flex; flex-direction: column; gap: 10px; }
      .loader { display: flex; flex-direction: column; gap: 12px; }
      .bone { height: 12px; border-radius: 8px; background: var(--lilac-color-surface-alt); position: relative; overflow: hidden; }
      .bone.big { height: 34px; width: 55%; } .bone.short { width: 42%; }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--lilac-color-surface) 80%, transparent), transparent); animation: lilac-stat-shimmer 1400ms var(--lilac-ease-standard) infinite; }
      :host([loading]) .real { display: none; }
      :host(:not([loading])) .loader { display: none; }
      @keyframes lilac-stat-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .bone::after { animation: none; display: none; } }
    `;
  }

  protected template(): string {
    return `<div class="stat" part="card" data-tone="default">
      <div class="loader" aria-hidden="true"><span class="bone short"></span><span class="bone big"></span><span class="bone short"></span></div>
      <div class="real">
        <div class="top"><span class="label" part="label"></span><span class="ico" part="icon" aria-hidden="true"></span></div>
        <div class="value-row"><span class="prefix"></span><span class="num" part="value">0</span><span class="suffix"></span></div>
        <div class="meta"><span class="trend" part="trend" hidden><span class="arrow" aria-hidden="true"></span><span class="delta"></span></span><span class="hint" part="hint"></span></div>
      </div>
    </div>`;
  }

  protected onMount(): void { this.update(); this.animateValue(); }
  protected onUnmount(): void { this.cancelCount?.(); }

  attributeChangedCallback(): void { this.update(); this.animateValue(); }

  private animateValue(): void {
    if (!this.isConnected) return;
    const num = this.q<HTMLElement>('.num');
    if (!num) return;
    const raw = this.attr('value', '0');
    this.cancelCount?.();
    this.cancelCount = null;
    if (this.flag('animate-number') && !this.flag('loading')) {
      const target = Number(raw.replace(/,/g, ''));
      if (Number.isFinite(target)) {
        num.textContent = '0';
        this.cancelCount = countUp(num, 0, target, { duration: 320, format: (n) => Math.round(n).toLocaleString('zh-CN') });
        return;
      }
    }
    num.textContent = raw;
  }

  private update(): void {
    if (!this.isConnected) return;
    const stat = this.q<HTMLElement>('.stat');
    if (!stat) return;
    const trend = this.attr('trend', this.attr('delta') ? 'up' : 'flat');
    const tone = this.attr('tone', trend === 'down' ? 'danger' : 'default');
    stat.dataset.tone = tone;
    this.q<HTMLElement>('.label')!.textContent = this.attr('label', '统计');
    this.q<HTMLElement>('.prefix')!.textContent = this.attr('prefix');
    this.q<HTMLElement>('.suffix')!.textContent = this.attr('suffix');
    this.q<HTMLElement>('.hint')!.textContent = this.attr('hint');
    const iconWrap = this.q<HTMLElement>('.ico');
    if (iconWrap) iconWrap.innerHTML = this.attr('icon') ? icon(this.attr('icon') as IconName, 19) : '';
    const trendEl = this.q<HTMLElement>('.trend');
    const delta = this.attr('delta');
    if (trendEl) {
      trendEl.hidden = !delta;
      trendEl.dataset.trend = trend;
      const arrow = this.q<HTMLElement>('.arrow');
      if (arrow) arrow.innerHTML = trend === 'up' ? icon('arrow-up', 13, 2.2) : trend === 'down' ? icon('arrow-down', 13, 2.2) : icon('arrow-right', 13, 2.2);
      this.q<HTMLElement>('.delta')!.textContent = delta;
      trendEl.setAttribute('aria-label', trend === 'up' ? `上升 ${delta}` : trend === 'down' ? `下降 ${delta}` : `持平 ${delta}`);
    }
    stat.setAttribute('aria-label', `${this.attr('label', '统计')}：${this.attr('value', '0')}${this.attr('suffix')}${delta ? `，${trend === 'up' ? '上升' : trend === 'down' ? '下降' : '持平'} ${escapeHtml(delta)}` : ''}`);
    if (!this.flag('animate-number')) this.q<HTMLElement>('.num')!.textContent = this.attr('value', '0');
  }
}

defineElement('lilac-stat-card', LilacStatCard);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
