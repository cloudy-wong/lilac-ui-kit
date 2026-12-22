import { UkElement, defineElement } from '../core/uk-element';

let tipSeq = 0;

/** uk-tooltip：hover/focus 延迟展示的补充提示，Esc 关闭，不承载关键信息。 */
export class UkTooltip extends UkElement {
  static observedAttributes = ['content', 'placement', 'delay', 'disabled', 'open'];
  private uid = `uk-tip-${++tipSeq}`;
  private timer = 0;
  private bubble: HTMLElement | null = null;
  private desc: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-flex; position: relative; vertical-align: middle; }
      .anchor { display: inline-flex; }
      .bubble { position: absolute; z-index: 50; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%); max-width: 240px; width: max-content; padding: 7px 10px; border-radius: 10px; background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); font-size: var(--uk-text-xs); line-height: 1.45; font-weight: 500; box-shadow: var(--uk-shadow-overlay); pointer-events: none; animation: uk-tip-in var(--uk-duration-fast) var(--uk-ease-enter) both; }
      .bubble::after { content: ""; position: absolute; left: 50%; top: 100%; transform: translateX(-50%); border: 5px solid transparent; border-top-color: var(--uk-header-dark-bg); }
      .bubble[data-placement="bottom"] { top: calc(100% + 10px); bottom: auto; }
      .bubble[data-placement="bottom"]::after { top: auto; bottom: 100%; border-top-color: transparent; border-bottom-color: var(--uk-header-dark-bg); }
      .bubble[data-placement="left"] { left: auto; right: calc(100% + 10px); top: 50%; bottom: auto; transform: translateY(-50%); }
      .bubble[data-placement="left"]::after { left: 100%; top: 50%; transform: translateY(-50%); border-top-color: transparent; border-left-color: var(--uk-header-dark-bg); }
      .bubble[data-placement="right"] { left: calc(100% + 10px); right: auto; top: 50%; bottom: auto; transform: translateY(-50%); }
      .bubble[data-placement="right"]::after { left: auto; right: 100%; top: 50%; transform: translateY(-50%); border-top-color: transparent; border-right-color: var(--uk-header-dark-bg); }
      @keyframes uk-tip-in { from { opacity: 0; transform: translateX(-50%) translateY(4px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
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

  /** 触发元素优先取浅层可聚焦控件；否则取第一个 slotted 元素（如 uk-button 宿主）作为说明挂载点。 */
  private triggerTarget(): HTMLElement | null {
    const direct = this.querySelector<HTMLElement>('button, a, [tabindex]');
    if (direct) return direct;
    return (Array.from(this.children).find((el) => !el.hasAttribute('data-uk-tooltip-desc')) as HTMLElement | undefined) || null;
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
      this.desc.dataset.ukTooltipDesc = '';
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
    this.setAttribute('open', '');
  };

  private hide = (): void => {
    window.clearTimeout(this.timer);
    if (!this.bubble) return;
    this.bubble.hidden = true;
    this.removeAttribute('open');
  };
}

defineElement('uk-tooltip', UkTooltip);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
