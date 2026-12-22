import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';

/** lilac-skeleton：文本/标题/圆形/矩形/卡片/列表行骨架，shimmer 使用 transform 扫光，可降级。 */
export class LilacSkeleton extends LilacElement {
  static observedAttributes = ['variant', 'lines', 'width', 'height', 'label', 'static'];

  protected styles(): string {
    return `
      :host { display: block; }
      .sk { display: flex; flex-direction: column; gap: 10px; }
      .bone { position: relative; overflow: hidden; border-radius: 10px; background: var(--lilac-color-surface-alt); }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--lilac-color-surface) 78%, transparent), transparent); animation: lilac-sk-shimmer 1400ms var(--lilac-ease-standard) infinite; }
      :host([static]) .bone::after, :host([variant="circle"]) .bone--plain::after { animation: none; }
      .line { height: 12px; width: 100%; } .line.short { width: 62%; } .line.mid { width: 82%; }
      .title { height: 20px; width: 48%; border-radius: 8px; }
      .circle { width: var(--sk-w, 44px); height: var(--sk-w, 44px); border-radius: 50%; flex: none; }
      .rect { height: var(--sk-h, 16px); width: var(--sk-w, 100%); }
      .row { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: var(--lilac-color-surface); }
      .row .grow { flex: 1; display: flex; flex-direction: column; gap: 8px; }
      .card { padding: 16px; border-radius: var(--lilac-radius-card); background: var(--lilac-color-surface); box-shadow: var(--lilac-shadow-card); display: flex; flex-direction: column; gap: 12px; }
      .card .media { height: 112px; border-radius: 16px; width: 100%; }
      .card .foot { display: flex; align-items: center; gap: 10px; margin-top: 4px; }
      .pill { height: 28px; width: 84px; border-radius: 999px; }
      @keyframes lilac-sk-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .bone::after { animation: none; display: none; } }
      html[data-lilac-motion="reduced"] .bone::after { animation: none; display: none; }
    `;
  }

  protected template(): string { return `<div class="sk" part="skeleton"></div>`; }

  protected onMount(): void { this.render(); }
  attributeChangedCallback(): void { this.render(); }

  private bone(cls: string, style = ''): string {
    return `<span class="bone ${cls}" ${style ? `style="${style}"` : ''} aria-hidden="true"></span>`;
  }

  private render(): void {
    const host = this.q<HTMLElement>('.sk');
    if (!host || !this.isConnected) return;
    const variant = this.attr('variant', 'text');
    const width = this.attr('width');
    const height = this.attr('height');
    const lines = Math.max(1, Number(this.attr('lines', variant === 'text' ? '3' : '2')) || 2);
    if (width) host.style.width = width; else host.style.removeProperty('width');
    const label = this.attr('label');
    if (label) { this.setAttribute('role', 'status'); this.setAttribute('aria-busy', 'true'); this.setAttribute('aria-label', label); this.removeAttribute('aria-hidden'); }
    else { this.setAttribute('aria-hidden', 'true'); this.removeAttribute('role'); this.removeAttribute('aria-busy'); this.removeAttribute('aria-label'); }
    const lineHtml = (n: number) => Array.from({ length: n }, (_, i) => this.bone(`line ${i === n - 1 && n > 1 ? 'short' : i === 0 && n > 2 ? 'mid' : ''}`)).join('');
    if (variant === 'circle') {
      host.innerHTML = this.bone('circle', `--sk-w:${escapeHtml(width || '44px')}`);
      return;
    }
    if (variant === 'title') { host.innerHTML = this.bone('title'); return; }
    if (variant === 'rect') {
      host.innerHTML = this.bone('rect', `--sk-h:${escapeHtml(height || '96px')};--sk-w:${escapeHtml(width || '100%')}`);
      return;
    }
    if (variant === 'row') {
      host.innerHTML = `<div class="row"><span class="bone circle" style="--sk-w:40px" aria-hidden="true"></span><span class="grow">${this.bone('line mid')}${this.bone('line short')}</span><span class="bone pill" aria-hidden="true"></span></div>`;
      return;
    }
    if (variant === 'card') {
      host.innerHTML = `<div class="card">${this.bone('media')}${this.bone('title')}${this.bone('line')}${this.bone('line mid')}<div class="foot">${this.bone('circle', '--sk-w:28px')}${this.bone('pill')}</div></div>`;
      return;
    }
    host.innerHTML = lineHtml(lines);
  }
}

defineElement('lilac-skeleton', LilacSkeleton);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
