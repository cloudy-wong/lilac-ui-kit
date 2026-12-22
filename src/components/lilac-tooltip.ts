import { LilacElement, defineElement } from '../core/lilac-element';

let tipSeq = 0;

/** lilac-tooltip：hover/focus 延迟展示的补充提示，Esc 关闭，不承载关键信息。 */
export class LilacTooltip extends LilacElement {
  static observedAttributes = ['content', 'placement', 'delay', 'disabled', 'open'];
  private uid = `lilac-tip-${++tipSeq}`;
  private timer = 0;
  private bubble: HTMLElement | null = null;
  private desc: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-flex; position: relative; vertical-align: middle; }
      .anchor { display: inline-flex; }
      .bubble { position: fixed; z-index: 130; top: 0; left: 0; max-width: min(240px, calc(100vw - 16px)); width: max-content; padding: 7px 10px; border-radius: 10px; background: var(--lilac-header-dark-bg); color: var(--lilac-header-dark-text); font-size: var(--lilac-text-xs); line-height: 1.45; font-weight: 500; box-shadow: var(--lilac-shadow-overlay); pointer-events: none; animation: lilac-tip-in var(--lilac-duration-fast) var(--lilac-ease-enter) both; }
      .bubble::after { content: ""; position: absolute; left: var(--tip-arrow-x, 50%); top: 100%; transform: translateX(-50%); border: 5px solid transparent; border-top-color: var(--lilac-header-dark-bg); }
      .bubble[data-placement="bottom"]::after { top: auto; bottom: 100%; border-top-color: transparent; border-bottom-color: var(--lilac-header-dark-bg); }
      .bubble[data-placement="left"]::after, .bubble[data-placement="right"]::after { display: none; }
      @keyframes lilac-tip-in { from { opacity: 0; } to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { .bubble { animation: none; } }
    `;
  }

  protected template(): string {
    return `<span class="anchor" part="anchor"><slot></slot></span><span class="bubble" part="bubble" role="tooltip" id="${this.uid}" hidden></span>`;
  }

  protected onMount(): void {
    this.bubble = this.q<HTMLElement>('.bubble');
    this.addEventListener('mouseenter', this.scheduleShow);
    this.addEventListener('mouseleave', this.hide);
    this.addEventListener('focusin', this.scheduleShow);
    this.addEventListener('focusout', this.hide);
    this.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.hide(); });
    this.addEventListener('click', (e) => {
      if (window.matchMedia?.('(hover: none)').matches) { e.preventDefault(); this.show(); }
    });
    window.addEventListener('resize', this.reposition, { passive: true });
    this.updateContent();
    if (this.flag('open')) this.show();
  }

  protected onUnmount(): void { window.clearTimeout(this.timer); }

  /** 外部设置/移除 open 属性时同步气泡显隐；content 与 placement 变化做局部更新。 */
  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.isReady) return;
    if (name === 'open') {
      if (value !== null && this.bubble?.hidden) this.show();
      else if (value === null && this.bubble && !this.bubble.hidden) this.hide();
    } else if (name === 'content' || name === 'placement') {
      this.updateContent();
    } else if (name === 'disabled' && value !== null) {
      this.hide();
    }
  }

  /** 触发元素优先取浅层可聚焦控件；否则取第一个 slotted 元素（如 lilac-button 宿主）作为说明挂载点。 */
  private triggerTarget(): HTMLElement | null {
    const direct = this.querySelector<HTMLElement>('button, a, [tabindex]');
    if (direct) return direct;
    return (Array.from(this.children).find((el) => !el.hasAttribute('data-lilac-tooltip-desc')) as HTMLElement | undefined) || null;
  }

  private updateContent(): void {
    const bubble = this.bubble;
    if (!bubble) return;
    const content = this.attr('content');
    bubble.textContent = content;
    bubble.dataset.placement = this.attr('placement', 'top');
    const trigger = this.triggerTarget();
    if (!trigger) return;
    // 触发元素在浅层 DOM：说明文本放同根隐藏节点，避免 aria-describedby 指向 Shadow 根内 id 而失效。
    if (!this.desc) {
      this.desc = document.createElement('span');
      this.desc.id = `${this.uid}-desc`;
      this.desc.hidden = true;
      this.desc.dataset.lilacTooltipDesc = '';
      this.appendChild(this.desc);
    }
    this.desc.textContent = content;
    trigger.setAttribute('aria-describedby', this.desc.id);
  }

  private scheduleShow = (): void => {
    if (this.flag('disabled')) return;
    window.clearTimeout(this.timer);
    const delay = Number(this.attr('delay', '300')) || 0;
    this.timer = window.setTimeout(() => this.show(), delay);
  };

  private show = (): void => {
    window.clearTimeout(this.timer);
    if (this.flag('disabled')) return;
    const bubble = this.bubble;
    if (!bubble) return;
    this.updateContent();
    bubble.hidden = false;
    bubble.style.visibility = 'hidden';
    this.positionBubble(bubble);
    bubble.style.visibility = '';
    this.setAttribute('open', '');
  };

  private reposition = (): void => {
    if (this.bubble && !this.bubble.hidden) this.positionBubble(this.bubble);
  };

  /** 气泡固定定位并按视口边界夹紧与翻面：触发器贴边时也不会越出视口或被裁切。 */
  private positionBubble(bubble: HTMLElement): void {
    const trigger = this.triggerTarget() || this;
    const r = trigger.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const gap = 10;
    const edge = 8;
    const rect = bubble.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const pref = this.attr('placement', 'top');

    const clampX = (left: number): number => Math.min(Math.max(edge, left), Math.max(edge, vw - w - edge));
    const clampY = (top: number): number => Math.min(Math.max(edge, top), Math.max(edge, vh - h - edge));

    let top: number;
    let left: number;
    let place: string;
    if (pref === 'left' || pref === 'right') {
      left = pref === 'left' ? r.left - w - gap : r.right + gap;
      place = pref;
      if (pref === 'left' && left < edge) { left = r.right + gap; place = 'right'; }
      else if (pref === 'right' && left + w > vw - edge) { left = r.left - w - gap; place = 'left'; }
      top = clampY(r.top + r.height / 2 - h / 2);
      left = clampX(left);
    } else {
      place = pref === 'bottom' ? 'bottom' : 'top';
      top = place === 'bottom' ? r.bottom + gap : r.top - h - gap;
      if (place === 'top' && top < edge) { top = r.bottom + gap; place = 'bottom'; }
      else if (place === 'bottom' && top + h > vh - edge) { top = r.top - h - gap; place = 'top'; }
      top = clampY(top);
      left = clampX(r.left + r.width / 2 - w / 2);
    }
    bubble.style.left = `${Math.round(left)}px`;
    bubble.style.top = `${Math.round(top)}px`;
    bubble.dataset.placement = place;
    const arrowX = Math.min(Math.max(12, r.left + r.width / 2 - left), Math.max(12, w - 12));
    bubble.style.setProperty('--tip-arrow-x', `${Math.round(arrowX)}px`);
  }

  private hide = (): void => {
    window.clearTimeout(this.timer);
    if (!this.bubble) return;
    this.bubble.hidden = true;
    this.removeAttribute('open');
  };
}

defineElement('lilac-tooltip', LilacTooltip);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
