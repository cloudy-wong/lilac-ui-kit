import { LilacElement, defineElement, escapeHtml, watchSlot } from '../core/lilac-element';
import { icon } from '../core/icons';

/** lilac-upgrade-card：升级/引导卡，渐变强调背景、原创抽象插画与 CTA，装饰插画 aria-hidden。 */
export class LilacUpgradeCard extends LilacElement {
  static observedAttributes = ['title', 'description', 'cta-label', 'eyebrow', 'tone', 'compact'];

  protected styles(): string {
    return `
      :host { display: block; min-width: 0; height: 100%; }
      .uc { position: relative; display: flex; align-items: stretch; gap: 8px; height: 100%; min-height: 176px; padding: 22px; border-radius: var(--lilac-radius-card); background: var(--lilac-gradient-upgrade); color: var(--lilac-on-dark); overflow: hidden; box-shadow: var(--lilac-shadow-md); }
      .uc[data-tone="playful"] { background: var(--lilac-gradient-hero); }
      .uc[data-tone="blue"] { background: linear-gradient(135deg, var(--lilac-color-primary), var(--lilac-accent-blue)); }
      .uc::before { content: ""; position: absolute; inset: 0; background: linear-gradient(95deg, color-mix(in srgb, var(--lilac-color-text) 46%, transparent) 0%, transparent 72%); pointer-events: none; }
      .copy { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 7px; flex: 1; min-width: 0; max-width: 78%; }
      .eyebrow { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: color-mix(in srgb, var(--lilac-on-dark) 18%, transparent); font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
      .eyebrow:empty { display: none; }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-xl); font-weight: 700; line-height: 1.25; letter-spacing: -0.02em; color: var(--lilac-on-dark); text-shadow: 0 1px 12px color-mix(in srgb, var(--lilac-accent-ink) 30%, transparent); overflow-wrap: anywhere; }
      .desc { font-size: var(--lilac-text-xs); line-height: 1.55; color: color-mix(in srgb, var(--lilac-on-dark) 86%, transparent); }
      .desc:empty { display: none; }
      .feat { font-size: 11px; color: color-mix(in srgb, var(--lilac-on-dark) 84%, transparent); }
      .cta { display: inline-flex; align-items: center; gap: 6px; margin-top: auto; min-height: 38px; padding: 0 14px; border: 0; border-radius: 999px; background: var(--lilac-on-dark); color: var(--lilac-accent-ink); font: inherit; font-size: var(--lilac-text-sm); font-weight: 700; cursor: pointer; box-shadow: 0 10px 20px -12px color-mix(in srgb, var(--lilac-accent-ink) 55%, transparent); transition: transform var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .cta:hover { transform: translateY(-1px); box-shadow: 0 14px 24px -12px color-mix(in srgb, var(--lilac-accent-ink) 60%, transparent); }
      .cta:focus-visible { outline: 3px solid var(--lilac-on-dark); outline-offset: 2px; }
      .cta[hidden] { display: none; }
      .art { position: absolute; right: -8px; bottom: -8px; width: 150px; height: 150px; color: var(--lilac-on-dark); opacity: 0.92; pointer-events: none; animation: lilac-upgrade-float 3200ms var(--lilac-ease-standard) infinite; transform-origin: center; }
      :host([compact]) .uc { min-height: 132px; padding: 18px; }
      :host([compact]) .art { width: 112px; height: 112px; right: -12px; bottom: -14px; }
      :host([compact]) .title { font-size: var(--lilac-text-lg); }
      @keyframes lilac-upgrade-float { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-6px) rotate(2deg); } }
      @media (prefers-reduced-motion: reduce) { .art { animation: none; } .cta { transition: none; } .cta:hover { transform: none; } }
      html[data-lilac-motion="reduced"] .art { animation: none; }
    `;
  }

  protected template(): string {
    return `<div class="uc" part="card" data-tone="default">
      <div class="copy"><span class="eyebrow" part="eyebrow"></span><h3 class="title" part="title"></h3><p class="desc" part="description"></p><div class="feat"><slot></slot></div><button class="cta" part="cta" type="button"><span class="cta-text"></span>${icon('arrow-right', 16)}</button></div>
      <div class="art" part="art" aria-hidden="true"><svg viewBox="0 0 160 160" fill="none"><circle cx="108" cy="96" r="46" fill="var(--lilac-color-surface)" fill-opacity="0.14"/><circle cx="108" cy="96" r="31" stroke="var(--lilac-color-surface)" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="5 7"/><rect x="74" y="62" width="48" height="48" rx="14" transform="rotate(-12 74 62)" fill="var(--lilac-color-surface)" fill-opacity="0.18"/><rect x="84" y="73" width="48" height="48" rx="14" transform="rotate(8 84 73)" fill="var(--lilac-gradient-primary)"/><path d="M100 89l8 8 14-16" stroke="var(--lilac-color-surface)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 38l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="var(--lilac-accent-yellow)"/><circle cx="128" cy="44" r="6" fill="var(--lilac-accent-pink)"/><circle cx="58" cy="126" r="4" fill="var(--lilac-accent-mint)"/><path d="M24 96c8-10 18-10 26 0" stroke="var(--lilac-color-surface)" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/></svg></div>
    </div>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => this.q<HTMLElement>('.feat')?.toggleAttribute('hidden', !has));
    this.q<HTMLButtonElement>('.cta')?.addEventListener('click', () => {
      const label = this.attr('cta-label', '立即体验');
      this.emit('lilac-upgrade-click', { label, tone: this.attr('tone', 'default') }, { cancelable: true });
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const uc = this.q<HTMLElement>('.uc');
    if (uc) uc.dataset.tone = this.attr('tone', 'default');
    const eb = this.q<HTMLElement>('.eyebrow');
    if (eb) eb.textContent = this.attr('eyebrow', 'LILAC PLUS');
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '解锁完整学习旅程');
    this.q<HTMLElement>('.desc')!.textContent = this.attr('description', '获得更多学习模板、深度复盘与跨项目进度洞察。');
    const ctaLabel = this.attr('cta-label', '了解 Lilac Plus');
    const cta = this.q<HTMLButtonElement>('.cta');
    if (cta) { cta.hidden = !ctaLabel; this.q<HTMLElement>('.cta-text')!.textContent = ctaLabel; }
    uc?.setAttribute('aria-label', `${this.attr('title', '升级')}：${this.attr('description', '')}`);
  }
}

defineElement('lilac-upgrade-card', LilacUpgradeCard);
export { escapeHtml };

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
