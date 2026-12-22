import { LilacElement, defineElement, clamp } from '../core/lilac-element';

/** lilac-progress：确定/不确定进度条，使用 scaleX 与 transform 动画，不触发布局重排。 */
export class LilacProgress extends LilacElement {
  static observedAttributes = ['value', 'max', 'indeterminate', 'tone', 'size', 'label', 'hide-label'];
  private bar: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: block; width: 100%; }
      .wrap { display: flex; flex-direction: column; gap: 6px; }
      .top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: var(--lilac-text-xs); color: var(--lilac-color-text-muted); }
      .top[hidden] { display: none; }
      .top .name { font-weight: 600; color: var(--lilac-color-text); }
      .bar { position: relative; width: 100%; height: 8px; border-radius: 999px; background: var(--lilac-primary-soft); overflow: hidden; }
      .fill { position: absolute; inset: 0; border-radius: inherit; background: var(--lilac-gradient-primary); transform: scaleX(var(--lilac-progress-ratio, 0)); transform-origin: left center; transition: transform var(--lilac-duration-slow) var(--lilac-ease-standard); }
      .bar[data-tone="success"] { background: var(--lilac-success-soft); } .bar[data-tone="success"] .fill { background: var(--lilac-color-success); }
      .bar[data-tone="warning"] { background: var(--lilac-warning-soft); } .bar[data-tone="warning"] .fill { background: var(--lilac-color-warning); }
      .bar[data-tone="danger"] { background: var(--lilac-danger-soft); } .bar[data-tone="danger"] .fill { background: var(--lilac-color-danger); }
      .bar[data-indeterminate] .fill { inset: 0 auto 0 0; width: 42%; transform: translateX(-110%); animation: lilac-indeterminate 1400ms var(--lilac-ease-standard) infinite; }
      :host([size="sm"]) .bar { height: 5px; } :host([size="lg"]) .bar { height: 12px; }
      @keyframes lilac-indeterminate { 0% { transform: translateX(-110%); } 100% { transform: translateX(340%); } }
      @media (prefers-reduced-motion: reduce) {
        .fill { transition: none; }
        .bar[data-indeterminate] .fill { animation: none; transform: none; opacity: 0.55; }
      }
      html[data-lilac-motion="reduced"] .bar[data-indeterminate] .fill { animation: none; transform: none; opacity: 0.55; }
      html[data-lilac-motion="reduced"] .fill { transition: none; }
    `;
  }

  protected template(): string {
    return `<div class="wrap" part="wrapper">
      <div class="top" part="labels" hidden><span class="name"></span><span class="pct"></span></div>
      <div class="bar" part="track" role="progressbar" aria-valuemin="0"><div class="fill" part="fill"></div></div>
    </div>`;
  }

  protected onMount(): void {
    this.bar = this.q<HTMLElement>('.bar');
    this.update();
  }

  get value(): number { return Number(this.attr('value', '0')) || 0; }
  set value(v: number) { this.setAttribute('value', String(v)); }
  get max(): number { return Math.max(1, Number(this.attr('max', '100')) || 100); }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    const bar = this.bar;
    if (!bar || !this.isConnected) return;
    const max = this.max;
    const value = clamp(this.value, 0, max);
    const ratio = value / max;
    const pct = Math.round(ratio * 100);
    const indeterminate = this.flag('indeterminate');
    bar.dataset.tone = this.attr('tone', 'primary');
    bar.toggleAttribute('data-indeterminate', indeterminate);
    bar.style.setProperty('--lilac-progress-ratio', indeterminate ? '0' : String(ratio));
    bar.setAttribute('aria-valuemax', String(max));
    if (indeterminate) {
      bar.removeAttribute('aria-valuenow');
      bar.setAttribute('aria-valuetext', '正在加载');
    } else {
      bar.setAttribute('aria-valuenow', String(value));
      bar.setAttribute('aria-valuetext', `${pct}%`);
    }
    const label = this.attr('label');
    bar.setAttribute('aria-label', this.attr('aria-label', label || '进度'));
    const top = this.q<HTMLElement>('.top');
    const name = this.q<HTMLElement>('.name');
    const p = this.q<HTMLElement>('.pct');
    if (top && name && p) {
      const show = Boolean(label) && !this.flag('hide-label') && !indeterminate;
      top.hidden = !show;
      name.textContent = label;
      p.textContent = `${pct}%`;
    }
  }
}

defineElement('lilac-progress', LilacProgress);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
