import { LilacElement, defineElement, watchSlot } from '../core/lilac-element';
import { icon, type IconName } from '../core/icons';

/** lilac-notification-item：通知条目，支持未读/已读/关闭、文字状态与键盘操作。 */
export class LilacNotificationItem extends LilacElement {
  static observedAttributes = ['title', 'message', 'time', 'tone', 'unread', 'dismissible'];
  private collapseTimer = 0;

  protected styles(): string {
    return `
      :host { display: block; }
      .item { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 16px; border: 1px solid transparent; background: transparent; transition: background-color var(--lilac-duration-fast) var(--lilac-ease-standard), opacity var(--lilac-duration-fast) var(--lilac-ease-standard), transform var(--lilac-duration-fast) var(--lilac-ease-standard); }
      .item:hover { background: var(--lilac-primary-softer); }
      :host([unread]) .item { background: var(--lilac-color-surface); border-color: var(--lilac-color-border); box-shadow: var(--lilac-shadow-sm); }
      .item[data-closing] { opacity: 0; transform: scale(0.96); }
      .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; margin-top: 7px; background: var(--lilac-color-border-strong); }
      :host([unread]) .dot { background: var(--lilac-color-primary); }
      :host([tone="success"]) .dot { background: var(--lilac-color-success); } :host([tone="warning"]) .dot { background: var(--lilac-color-warning); } :host([tone="danger"]) .dot { background: var(--lilac-color-danger); } :host([tone="info"]) .dot { background: var(--lilac-color-info); }
      .ico { width: 34px; height: 34px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      :host([tone="success"]) .ico { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      :host([tone="warning"]) .ico { background: var(--lilac-warning-soft); color: var(--lilac-color-warning); }
      :host([tone="danger"]) .ico { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      :host([tone="info"]) .ico { background: var(--lilac-info-soft); color: var(--lilac-color-info); }
      .copy { flex: 1; min-width: 0; }
      .head { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
      .title { flex: 1; min-width: 0; font-size: var(--lilac-text-sm); font-weight: 700; line-height: 1.45; color: var(--lilac-color-text); overflow-wrap: anywhere; }
      :host(:not([unread])) .title { font-weight: 600; color: var(--lilac-color-text-muted); }
      .state { flex: none; font-size: 11px; font-weight: 700; color: var(--lilac-color-primary); }
      :host(:not([unread])) .state { color: var(--lilac-color-text-muted); }
      .msg { margin-top: 2px; font-size: var(--lilac-text-xs); line-height: 1.55; color: var(--lilac-color-text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
      .msg:empty { display: none; }
      .time { display: block; margin-top: 4px; font-size: 11px; color: var(--lilac-color-text-muted); }
      .actions { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex: none; }
      .act { display: inline-flex; align-items: center; justify-content: center; min-height: 32px; padding: 4px 8px; border: 0; border-radius: 9px; background: transparent; color: var(--lilac-color-text-muted); font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; }
      .act:hover { background: var(--lilac-primary-soft); color: var(--lilac-color-primary); }
      .act.close { width: 32px; padding: 0; border-radius: 50%; }
      @media (prefers-reduced-motion: reduce) { .item { transition: none; } }
    `;
  }

  protected template(): string {
    return `<article class="item" part="item" role="listitem">
      <span class="dot" aria-hidden="true"></span>
      <span class="ico" aria-hidden="true"></span>
      <div class="copy"><div class="head"><span class="title" part="title"></span><span class="state" part="state"></span></div><p class="msg" part="message"></p><div class="extra"><slot></slot></div><time class="time" part="time"></time></div>
      <div class="actions"><button class="act read" type="button">标为已读</button><button class="act close" type="button" aria-label="关闭通知">${icon('x', 15)}</button></div>
    </article>`;
  }

  protected onMount(): void {
    watchSlot(this.q<HTMLSlotElement>('slot:not([name])'), (has) => this.q<HTMLElement>('.extra')?.toggleAttribute('hidden', !has));
    this.q<HTMLButtonElement>('.read')?.addEventListener('click', () => {
      if (!this.flag('unread')) return;
      const allowed = this.emit('lilac-notification-read', { title: this.attr('title') }, { cancelable: true });
      if (allowed) { this.removeAttribute('unread'); this.sync(); }
    });
    this.q<HTMLButtonElement>('.close')?.addEventListener('click', () => {
      const allowed = this.emit('lilac-notification-dismiss', { title: this.attr('title') }, { cancelable: true });
      if (!allowed) return;
      const item = this.q<HTMLElement>('.item');
      item?.setAttribute('data-closing', '');
      this.collapseTimer = window.setTimeout(() => {
        this.hidden = true;
        this.emit('lilac-notification-dismissed', { title: this.attr('title') });
      }, 180);
    });
    this.sync();
  }

  protected onUnmount(): void { window.clearTimeout(this.collapseTimer); }

  attributeChangedCallback(): void { this.sync(); }

  private sync(): void {
    if (!this.isConnected) return;
    const tone = this.attr('tone', 'default');
    const unread = this.flag('unread');
    this.q<HTMLElement>('.title')!.textContent = this.attr('title', '通知');
    this.q<HTMLElement>('.msg')!.textContent = this.attr('message');
    const time = this.q<HTMLElement>('.time');
    if (time) { time.textContent = this.attr('time'); time.hidden = !time.textContent; }
    this.q<HTMLElement>('.state')!.textContent = unread ? '未读' : '已读';
    const iconMap: Record<string, IconName> = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'alert', default: 'bell' };
    this.q<HTMLElement>('.ico')!.innerHTML = icon(iconMap[tone] ?? 'bell', 17);
    const read = this.q<HTMLButtonElement>('.read');
    if (read) { read.hidden = !unread; read.setAttribute('aria-label', `将“${this.attr('title', '通知')}”标为已读`); }
    const close = this.q<HTMLButtonElement>('.close');
    if (close) close.hidden = !this.flag('dismissible');
    const item = this.q<HTMLElement>('.item');
    item?.setAttribute('aria-label', `${unread ? '未读通知' : '已读通知'}：${this.attr('title', '通知')}`);
  }
}

defineElement('lilac-notification-item', LilacNotificationItem);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
