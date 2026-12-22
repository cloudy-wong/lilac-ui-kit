import { LilacElement, defineElement, clamp } from '../core/lilac-element';

/** lilac-progress-ring：环形进度，SVG stroke-dashoffset 动画；文本等价百分比与进度条语义。 */
export class LilacProgressRing extends LilacElement {
  static observedAttributes = ['value', 'max', 'size', 'stroke', 'tone', 'label', 'sub', 'indeterminate', 'hide-value'];
  private ring: HTMLElement | null = null;
  private circumference = 2 * Math.PI * 42;

  protected styles(): string {
    return `
      :host { display: inline-flex; vertical-align: middle; }
      .ring { position: relative; width: 104px; height: 104px; display: inline-flex; align-items: center; justify-content: center; color: var(--lilac-color-primary); }
      .ring[data-size="sm"] { width: 68px; height: 68px; }
      .ring[data-size="md"] { width: 104px; height: 104px; }
      .ring[data-size="lg"] { width: 132px; height: 132px; }
      .ring[data-size="xl"] { width: 168px; height: 168px; }
      svg { width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
      .track { fill: none; stroke: var(--lilac-primary-soft); }
      .value-arc { fill: none; stroke: currentColor; stroke-linecap: round; transition: stroke-dashoffset var(--lilac-duration-slow) var(--lilac-ease-standard); }
      .ring[data-tone="success"] { color: var(--lilac-color-success); } .ring[data-tone="success"] .track { stroke: var(--lilac-success-soft); }
      .ring[data-tone="warning"] { color: var(--lilac-color-warning); } .ring[data-tone="warning"] .track { stroke: var(--lilac-warning-soft); }
      .ring[data-tone="accent"] { color: var(--lilac-accent-violet); } .ring[data-tone="accent"] .track { stroke: color-mix(in srgb, var(--lilac-accent-violet) 20%, var(--lilac-color-surface)); }
      .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1; pointer-events: none; }
      .num { font-family: var(--lilac-font-display); font-weight: 700; font-size: 24px; letter-spacing: -0.03em; color: var(--lilac-color-text); font-variant-numeric: tabular-nums; }
      .num .unit { font-size: 0.55em; font-weight: 600; color: var(--lilac-color-text-muted); margin-left: 1px; }
      .sub { margin-top: 5px; font-size: 10px; font-weight: 600; color: var(--lilac-color-text-muted); letter-spacing: 0.02em; }
      .ring[data-size="sm"] .num { font-size: 16px; } .ring[data-size="sm"] .sub { display: none; }
      .ring[data-size="lg"] .num { font-size: 28px; } .ring[data-size="xl"] .num { font-size: 36px; }
      .ring[data-indeterminate] svg { animation: lilac-spin 0.9s linear infinite; }
      .ring[data-indeterminate] .value-arc { stroke-dashoffset: 0 !important; }
      @keyframes lilac-spin { to { transform: rotate(270deg); } }
      @media (prefers-reduced-motion: reduce) { .value-arc { transition: none; } .ring[data-indeterminate] svg { animation: none; } }
    `;
  }

  protected template(): string {
    return `<div class="ring" part="ring" role="progressbar" aria-valuemin="0">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="42" stroke-width="8"></circle><circle class="value-arc" part="arc" cx="50" cy="50" r="42" stroke-width="8" stroke-dasharray="${this.circumference}" stroke-dashoffset="${this.circumference}"></circle></svg>
      <span class="center" part="center"><span class="num"><span class="n">0</span><span class="unit">%</span></span><span class="sub"></span></span>
    </div>`;
  }

  protected onMount(): void {
    this.ring = this.q<HTMLElement>('.ring');
    this.q<SVGCircleElement>('.value-arc')?.style.setProperty('stroke-dasharray', String(this.circumference));
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    const ring = this.ring;
    if (!ring || !this.isConnected) return;
    const max = Math.max(1, Number(this.attr('max', '100')) || 100);
    const value = clamp(Number(this.attr('value', '0')) || 0, 0, max);
    const ratio = value / max;
    const pct = Math.round(ratio * 100);
    const indeterminate = this.flag('indeterminate');
    ring.dataset.size = this.attr('size', 'md');
    ring.dataset.tone = this.attr('tone', 'primary');
    ring.toggleAttribute('data-indeterminate', indeterminate);
    const arc = this.q<SVGCircleElement>('.value-arc');
    const stroke = Number(this.attr('stroke', '8')) || 8;
    if (arc) {
      arc.style.strokeDashoffset = indeterminate ? String(this.circumference * 0.72) : String(this.circumference * (1 - ratio));
      arc.setAttribute('stroke-width', String(stroke));
    }
    const track = this.q<SVGCircleElement>('.track');
    track?.setAttribute('stroke-width', String(stroke));
    const n = this.q<HTMLElement>('.n');
    const unit = this.q<HTMLElement>('.unit');
    if (n) n.textContent = indeterminate ? '' : String(pct);
    if (unit) unit.hidden = indeterminate || this.flag('hide-value');
    const sub = this.q<HTMLElement>('.sub');
    if (sub) sub.textContent = indeterminate ? '加载中' : this.attr('sub');
    const label = this.attr('aria-label', this.attr('label', '完成进度'));
    ring.setAttribute('aria-label', label);
    ring.setAttribute('aria-valuemax', String(max));
    if (indeterminate) { ring.removeAttribute('aria-valuenow'); ring.setAttribute('aria-valuetext', '正在加载'); }
    else { ring.setAttribute('aria-valuenow', String(value)); ring.setAttribute('aria-valuetext', `${pct}%${this.attr('sub') ? '，' + this.attr('sub') : ''}`); }
  }
}

defineElement('lilac-progress-ring', LilacProgressRing);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
