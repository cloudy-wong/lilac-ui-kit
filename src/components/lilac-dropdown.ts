import { LilacElement, defineElement } from '../core/lilac-element';

let menuSeq = 0;

/** lilac-dropdown：菜单按钮 + 浮层菜单；方向键/Home/End/Esc 导航，关闭归还焦点。 */
export class LilacDropdown extends LilacElement {
  static observedAttributes = ['open', 'placement', 'label', 'disabled'];
  private uid = `lilac-menu-${++menuSeq}`;
  private triggerSlot: HTMLSlotElement | null = null;
  private menu: HTMLElement | null = null;
  private triggerEl: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-block; position: relative; }
      .wrap { position: relative; display: inline-block; }
      .menu { position: absolute; z-index: 50; top: calc(100% + 8px); left: 0; min-width: 210px; padding: 6px; border-radius: var(--lilac-radius-md); background: var(--lilac-color-surface); border: 1px solid var(--lilac-color-border); box-shadow: var(--lilac-shadow-overlay); animation: lilac-menu-in var(--lilac-duration-fast) var(--lilac-ease-enter) both; }
      .menu[data-placement="bottom-end"] { left: auto; right: 0; }
      .menu[data-placement="top-start"] { top: auto; bottom: calc(100% + 8px); }
      .menu[data-placement="top-end"] { top: auto; bottom: calc(100% + 8px); left: auto; right: 0; }
      ::slotted([role="menuitem"]) { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 40px; padding: 8px 10px; border: 0; border-radius: 10px; background: transparent; color: var(--lilac-color-text); font-size: var(--lilac-text-sm); font-weight: 500; text-align: left; text-decoration: none; cursor: pointer; }
      ::slotted([role="menuitem"]:hover), ::slotted([role="menuitem"]:focus-visible) { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); outline: none; }
      ::slotted([role="menuitem"][disabled]) { opacity: 0.45; pointer-events: none; }
      ::slotted([role="menuitem"][data-tone="danger"]) { color: var(--lilac-color-danger); }
      ::slotted([role="separator"]) { display: block; height: 1px; margin: 5px 4px; background: var(--lilac-color-border); }
      .slot { display: contents; }
      @keyframes lilac-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @media (prefers-reduced-motion: reduce) { .menu { animation: none; } }
    `;
  }

  protected template(): string {
    return `<div class="wrap" part="wrap">
      <span class="trigger" part="trigger"><slot name="trigger"></slot></span>
      <div class="menu" part="menu" role="menu" id="${this.uid}" hidden><slot></slot></div>
    </div>`;
  }

  protected onMount(): void {
    this.menu = this.q<HTMLElement>('.menu');
    this.triggerSlot = this.q<HTMLSlotElement>('slot[name="trigger"]');
    this.q<HTMLSlotElement>('slot:not([name])')?.addEventListener('slotchange', () => this.syncItems());
    this.triggerSlot?.addEventListener('slotchange', () => this.bindTrigger());
    this.bindTrigger();
    this.addEventListener('click', (event) => {
      const path = event.composedPath();
      const item = path.find((n) => n instanceof HTMLElement && n.getAttribute('role') === 'menuitem') as HTMLElement | undefined;
      if (item) {
        event.preventDefault();
        this.emit('lilac-select', { value: item.dataset.value ?? '', label: item.textContent?.trim() ?? '' });
        this.close(true);
      }
    });
    this.addEventListener('keydown', (event) => this.onKeydown(event));
    document.addEventListener('pointerdown', this.onOutside, true);
    if (this.flag('open')) this.open(false);
  }

  protected onUnmount(): void {
    document.removeEventListener('pointerdown', this.onOutside, true);
  }

  /** 外部设置/移除 open 属性时同步菜单显隐；placement 与 disabled 变化做局部更新。 */
  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.isReady || !this.menu) return;
    if (name === 'open') {
      if (value !== null && this.menu.hidden) this.open(false);
      else if (value === null && !this.menu.hidden) this.close(false);
    } else if (name === 'placement') {
      this.menu.dataset.placement = value || 'bottom-start';
    } else if (name === 'disabled' && value !== null && !this.menu.hidden) {
      this.close(false);
    }
  }

  private get trigger(): HTMLElement | null {
    return (this.triggerSlot?.assignedElements({ flatten: true })[0] as HTMLElement) || null;
  }

  /** 触发元素本身与内部原生按钮（例如 lilac-button 的 Shadow DOM button）同步 ARIA 与焦点。 */
  private triggerFocusTarget(): HTMLElement | null {
    const el = this.triggerEl;
    if (!el) return null;
    return el.shadowRoot?.querySelector<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])') || el;
  }

  private setTriggerAria(name: string, value: string | null): void {
    const targets = [this.triggerEl, this.triggerFocusTarget()].filter(Boolean) as HTMLElement[];
    targets.forEach((t) => { if (value === null) t.removeAttribute(name); else t.setAttribute(name, value); });
  }

  private bindTrigger(): void {
    this.triggerEl = this.trigger;
    if (!this.triggerEl) return;
    this.setTriggerAria('aria-haspopup', 'menu');
    this.setTriggerAria('aria-expanded', this.flag('open') ? 'true' : 'false');
    // 菜单节点位于 Shadow DOM 内，浅层触发元素不写 aria-controls，避免跨根 IDREF 失效。
    this.triggerEl.onclick = (event: MouseEvent) => {
      event.preventDefault();
      if (this.flag('disabled')) return;
      if (this.flag('open')) this.close(true); else this.open(true);
    };
  }

  private items(): HTMLElement[] {
    const slot = this.q<HTMLSlotElement>('slot:not([name])');
    return (slot?.assignedElements({ flatten: true }) as HTMLElement[] | undefined)
      ?.filter((el) => el.getAttribute('role') === 'menuitem' && !el.hasAttribute('disabled')) || [];
  }

  private syncItems(): void {
    this.items().forEach((item) => { if (!item.hasAttribute('tabindex')) item.tabIndex = -1; });
  }

  private open(focusFirst: boolean): void {
    if (this.flag('disabled')) return;
    if (!this.menu) return;
    this.menu.dataset.placement = this.attr('placement', 'bottom-start');
    this.menu.setAttribute('aria-label', this.attr('label', '操作菜单'));
    this.menu.hidden = false;
    // 先更新内部状态再写 open 属性，避免 attributeChangedCallback 重入。
    this.setAttribute('open', '');
    this.setTriggerAria('aria-expanded', 'true');
    this.syncItems();
    this.emit('lilac-dropdown-open', {});
    if (focusFirst) window.setTimeout(() => this.items()[0]?.focus(), 0);
  }

  private close(restore: boolean): void {
    if (!this.menu) return;
    if (this.menu.hidden && !this.flag('open')) return;
    this.menu.hidden = true;
    this.removeAttribute('open');
    this.setTriggerAria('aria-expanded', 'false');
    this.emit('lilac-dropdown-close', {});
    if (restore) this.triggerFocusTarget()?.focus();
  }

  private onOutside = (event: PointerEvent): void => {
    if (!this.flag('open')) return;
    if (!event.composedPath().includes(this)) this.close(false);
  };

  private onKeydown(event: KeyboardEvent): void {
    const items = this.items();
    const isOpen = this.flag('open');
    const active = ((this.getRootNode() as Document | ShadowRoot).activeElement || document.activeElement) as HTMLElement | null;
    if (event.key === 'Escape' && isOpen) { event.preventDefault(); this.close(true); return; }
    if (!isOpen) {
      if (event.key === 'ArrowDown' && this.triggerFocusTarget() && event.composedPath().includes(this.triggerFocusTarget() as HTMLElement)) {
        event.preventDefault(); this.open(true);
      }
      return;
    }
    if (event.key === 'Tab') { this.close(false); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (items.length === 0) return;
    const current = active ? items.indexOf(active) : -1;
    let next = 0;
    if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % items.length;
    else if (event.key === 'ArrowUp') next = current <= 0 ? items.length - 1 : current - 1;
    else if (event.key === 'End') next = items.length - 1;
    items[next].focus();
  }
}

defineElement('lilac-dropdown', LilacDropdown);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
