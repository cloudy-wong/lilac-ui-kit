import { LilacElement, defineElement, escapeHtml, watchSlot } from '../core/lilac-element';

const ART: Record<string, string> = {
  'no-data': `<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--lilac-primary-soft)"/><rect x="56" y="54" width="88" height="62" rx="18" fill="var(--lilac-gradient-violet)"/><rect x="70" y="42" width="60" height="22" rx="11" fill="var(--lilac-color-surface)" stroke="var(--lilac-color-primary)" stroke-width="2.5"/><path d="M72 86h56M72 98h34" stroke="var(--lilac-color-surface)" stroke-width="5" stroke-linecap="round" opacity="0.85"/><path d="M164 38l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--lilac-accent-yellow)"/><circle cx="36" cy="66" r="7" fill="var(--lilac-accent-pink)"/><path d="M30 112c8-8 16-8 24 0" stroke="var(--lilac-accent-mint)" stroke-width="4" stroke-linecap="round"/></svg>`,
  'no-results': `<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--lilac-primary-soft)"/><circle cx="94" cy="68" r="34" fill="var(--lilac-color-surface)" stroke="var(--lilac-color-primary)" stroke-width="5"/><path d="m120 94 24 24" stroke="var(--lilac-color-primary)" stroke-width="7" stroke-linecap="round"/><path d="M80 68h28M80 80h16" stroke="var(--lilac-accent-blue)" stroke-width="5" stroke-linecap="round"/><path d="M44 42l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--lilac-accent-yellow)"/><circle cx="158" cy="56" r="6" fill="var(--lilac-accent-pink)"/></svg>`,
  error: `<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="130" rx="64" ry="9" fill="var(--lilac-danger-soft)"/><path d="M62 92a24 24 0 1 1 10-46 30 30 0 0 1 56 12 20 20 0 0 1 4 39z" fill="var(--lilac-color-surface)" stroke="var(--lilac-color-danger)" stroke-width="4"/><path d="m102 58-12 22h14l-6 20 20-28h-14l8-14z" fill="var(--lilac-accent-yellow)"/><circle cx="44" cy="106" r="5" fill="var(--lilac-accent-coral)"/><circle cx="162" cy="88" r="7" fill="var(--lilac-primary-soft)"/></svg>`,
  permission: `<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--lilac-primary-soft)"/><rect x="66" y="66" width="68" height="54" rx="16" fill="var(--lilac-gradient-blue)"/><path d="M80 66V54a20 20 0 0 1 40 0v12" stroke="var(--lilac-color-primary)" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="90" r="6" fill="var(--lilac-color-surface)"/><path d="M100 96v10" stroke="var(--lilac-color-surface)" stroke-width="4" stroke-linecap="round"/><path d="M154 44l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--lilac-accent-yellow)"/><circle cx="42" cy="72" r="7" fill="var(--lilac-accent-pink)"/></svg>`
};

const DEFAULTS: Record<string, [string, string]> = {
  'no-data': ['这里还很安静', '先添加第一步，我们会帮你记住接下来的节奏。'],
  'no-results': ['没有找到匹配内容', '换一个关键词，或清除筛选后再试。'],
  error: ['数据没有加载出来', '可能是网络短暂波动，你的内容还在。'],
  permission: ['暂时无法查看', '你没有访问这个内容的权限，可以返回工作台。']
};

/** lilac-empty-state：空 / 无结果 / 错误 / 无权限四种状态插画与主次操作。 */
export class LilacEmptyState extends LilacElement {
  static observedAttributes = ['variant', 'title', 'description', 'primary-label', 'secondary-label', 'compact'];

  protected styles(): string {
    return `
      :host { display: block; }
      .empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; padding: 36px 24px; border-radius: var(--lilac-radius-card); background: var(--lilac-color-surface); border: 1px dashed var(--lilac-color-border-strong); }
      .art { width: 200px; height: 150px; margin-bottom: 4px; }
      .art svg { width: 100%; height: 100%; }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-xl); font-weight: 700; letter-spacing: -0.015em; color: var(--lilac-color-text); }
      .desc { max-width: 380px; font-size: var(--lilac-text-sm); line-height: 1.6; color: var(--lilac-color-text-muted); }
      .desc:empty { display: none; }
      .actions { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
      .actions:has(button[hidden]:first-child):has(button[hidden]:last-child) { display: none; }
      .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 42px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: var(--lilac-text-sm); font-weight: 700; cursor: pointer; transition: transform var(--lilac-duration-fast) var(--lilac-ease-standard), background-color var(--lilac-duration-fast) var(--lilac-ease-standard), box-shadow var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .btn:hover { transform: translateY(-1px); }
      .btn:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
      .primary { border: 0; background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); box-shadow: 0 10px 20px -14px var(--lilac-color-primary); }
      .primary:hover { background: var(--lilac-primary-hover); }
      .secondary { border: 1px solid var(--lilac-color-border-strong); background: var(--lilac-color-surface); color: var(--lilac-color-text); }
      .secondary:hover { background: var(--lilac-primary-softer); }
      :host([compact]) .empty { padding: 22px 16px; }
      :host([compact]) .art { width: 132px; height: 100px; }
      :host([compact]) .title { font-size: var(--lilac-text-lg); }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
    `;
  }

  protected template(): string {
    return `<div class="empty" part="empty"><div class="art" part="illustration" aria-hidden="true"></div><h3 class="title" part="title"></h3><p class="desc" part="description"></p><div class="actions" part="actions"><button class="btn primary" type="button"></button><button class="btn secondary" type="button"></button></div><div class="extra"><slot></slot></div></div>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => this.q<HTMLElement>('.extra')?.toggleAttribute('hidden', !has));
    this.q<HTMLButtonElement>('.primary')?.addEventListener('click', () => this.act('primary'));
    this.q<HTMLButtonElement>('.secondary')?.addEventListener('click', () => this.act('secondary'));
    this.update();
  }

  private act(action: 'primary' | 'secondary'): void {
    this.emit('lilac-empty-action', { action, variant: this.attr('variant', 'no-data') }, { cancelable: true });
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const variant = this.attr('variant', 'no-data');
    const known = variant in ART ? variant : 'no-data';
    const art = this.q<HTMLElement>('.art');
    if (art) art.innerHTML = ART[known];
    const [dt, dd] = DEFAULTS[known];
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', dt);
    this.q<HTMLElement>('.desc')!.textContent = this.attr('description', dd);
    const primary = this.q<HTMLButtonElement>('.primary');
    const secondary = this.q<HTMLButtonElement>('.secondary');
    const pLabel = this.attr('primary-label');
    const sLabel = this.attr('secondary-label');
    if (primary) { primary.hidden = !pLabel; primary.textContent = pLabel; }
    if (secondary) { secondary.hidden = !sLabel; secondary.textContent = sLabel; }
    const empty = this.q<HTMLElement>('.empty');
    empty?.setAttribute('role', known === 'error' ? 'alert' : 'status');
    empty?.setAttribute('aria-label', `${this.attr('title', dt)}：${this.attr('description', dd)}`);
  }
}

defineElement('lilac-empty-state', LilacEmptyState);
export { escapeHtml };

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
