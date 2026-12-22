import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';

let tabsSeq = 0;

/** lilac-tabs：以 data-tab-label 的直接子元素作为面板，生成 tablist 与滑动指示器。 */
export class LilacTabs extends LilacElement {
  static observedAttributes = ['selected', 'label', 'variant'];
  private uid = `lilac-tabs-${++tabsSeq}`;
  private panels: HTMLElement[] = [];
  private tabButtons: HTMLButtonElement[] = [];
  private list: HTMLElement | null = null;
  private indicator: HTMLElement | null = null;
  private activeIndex = 0;
  private onChange = (event: Event) => this.selectFromEvent(event);
  private onResize = () => this.positionIndicator();

  protected styles(): string {
    return `
      :host { display: block; }
      .tablist { position: relative; display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--lilac-color-border); overflow-x: auto; scrollbar-width: none; }
      .tablist::-webkit-scrollbar { display: none; }
      .tab { position: relative; z-index: 1; flex: none; min-height: 40px; padding: 8px 14px; border: 0; border-radius: 10px 10px 0 0; background: transparent; color: var(--lilac-color-text-muted); font: inherit; font-size: var(--lilac-text-sm); font-weight: 600; white-space: nowrap; cursor: pointer; transition: color var(--lilac-duration-fast) var(--lilac-ease-standard), background-color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .tab:hover { color: var(--lilac-color-text); background: var(--lilac-primary-softer); }
      .tab[aria-selected="true"] { color: var(--lilac-color-primary); }
      .tab:disabled { opacity: 0.55; cursor: not-allowed; }
      .tab:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: -2px; }
      .indicator { position: absolute; left: 0; bottom: -1px; height: 3px; width: var(--tab-w, 0px); border-radius: 3px 3px 0 0; background: var(--lilac-color-primary); transform: translateX(var(--tab-x, 0px)); transition: transform var(--lilac-duration-normal) var(--lilac-ease-standard); pointer-events: none; }
      :host([variant="pills"]) .tablist { border-bottom: 0; padding: 4px; border-radius: var(--lilac-radius-pill); background: var(--lilac-color-surface-alt); display: inline-flex; }
      :host([variant="pills"]) .tab { border-radius: var(--lilac-radius-pill); min-height: 36px; }
      :host([variant="pills"]) .tab[aria-selected="true"] { background: var(--lilac-color-surface); box-shadow: var(--lilac-shadow-sm); }
      :host([variant="pills"]) .indicator { display: none; }
      .panels { padding-top: 16px; }
      ::slotted([hidden]) { display: none !important; }
      @media (prefers-reduced-motion: reduce) { .indicator, .tab { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="tablist" part="tablist" role="tablist"><span class="indicator" part="indicator" aria-hidden="true"></span></div><div class="panels" part="panels"><slot></slot></div>`;
  }

  protected onMount(): void {
    this.list = this.q<HTMLElement>('.tablist');
    this.indicator = this.q<HTMLElement>('.indicator');
    this.list?.addEventListener('click', this.onChange);
    this.list?.addEventListener('keydown', (event) => this.onKeydown(event));
    window.addEventListener('resize', this.onResize);
    this.build();
  }

  protected onUnmount(): void {
    window.removeEventListener('resize', this.onResize);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'selected' && value !== null) this.select(Number(value) || 0, false, true);
  }

  private build(): void {
    const list = this.list;
    if (!list) return;
    this.panels = Array.from(this.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
    this.tabButtons = [];
    const indicator = this.indicator;
    list.querySelectorAll('.tab').forEach((n) => n.remove());
    this.panels.forEach((panel, index) => {
      const id = `${this.uid}-${index}`;
      panel.id = `${id}-panel`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-label', panel.dataset.tabLabel || `标签 ${index + 1}`);
      panel.setAttribute('tabindex', '0');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab';
      btn.id = id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('part', 'tab');
      btn.textContent = panel.dataset.tabLabel || `标签 ${index + 1}`;
      if (panel.hasAttribute('data-tab-disabled')) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
      list.insertBefore(btn, indicator);
      this.tabButtons.push(btn);
    });
    if (this.panels.length === 0) return;
    let initial = Number(this.attr('selected', '0')) || 0;
    const selectedPanel = this.panels.findIndex((p) => p.hasAttribute('data-selected'));
    if (selectedPanel >= 0 && !this.hasAttribute('selected')) initial = selectedPanel;
    this.select(initial, false, true);
  }

  private select(index: number, emit = true, silent = false): void {
    if (this.panels.length === 0) return;
    const bounded = Math.min(this.panels.length - 1, Math.max(0, index));
    const btn = this.tabButtons[bounded];
    if (btn?.disabled) return;
    const label = this.panels[bounded].dataset.tabId || String(bounded);
    if (emit) {
      const allowed = this.emit('lilac-tab-change', { index: bounded, id: label, label: btn?.textContent ?? '' }, { cancelable: true });
      if (!allowed) return;
    }
    this.activeIndex = bounded;
    this.tabButtons.forEach((b, i) => {
      b.setAttribute('aria-selected', i === bounded ? 'true' : 'false');
      b.tabIndex = i === bounded ? 0 : -1;
    });
    this.panels.forEach((p, i) => { p.hidden = i !== bounded; });
    if (!silent) this.setAttribute('selected', String(bounded));
    this.positionIndicator();
  }

  private positionIndicator(): void {
    const btn = this.tabButtons[this.activeIndex];
    if (!btn || !this.indicator) return;
    this.indicator.style.setProperty('--tab-w', `${btn.offsetWidth}px`);
    this.indicator.style.setProperty('--tab-x', `${btn.offsetLeft}px`);
  }

  private selectFromEvent(event: Event): void {
    const target = (event.target as HTMLElement | null)?.closest?.('.tab') as HTMLButtonElement | null;
    if (!target) return;
    const index = this.tabButtons.indexOf(target);
    if (index >= 0) this.select(index);
  }

  private onKeydown(event: KeyboardEvent): void {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const enabled = this.tabButtons.map((b, i) => ({ b, i })).filter(({ b }) => !b.disabled);
    if (enabled.length === 0) return;
    const current = enabled.findIndex(({ i }) => i === this.activeIndex);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % enabled.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + enabled.length) % enabled.length;
    else if (event.key === 'Home') next = 0;
    else next = enabled.length - 1;
    event.preventDefault();
    const target = enabled[next];
    target.b.focus();
    this.select(target.i);
  }

  /** 供外部设置选中面板（也会同步指示器位置）。 */
  selectTab(index: number): void { this.select(index); }
}

defineElement('lilac-tabs', LilacTabs);
export { escapeHtml };

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
