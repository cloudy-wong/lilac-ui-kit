import { LilacElement, defineElement } from '../core/lilac-element';
import { icon } from '../core/icons';
import { focusFirst, getFocusable, restoreFocus, trapTabKey } from '../utils/focus';
import { prefersReducedMotion } from '../motion/reduced-motion';

let modalSeq = 0;

/** lilac-modal：遮挡式对话框，焦点陷阱、Esc 关闭、遮罩关闭、归还焦点与退出动画。 */
export class LilacModal extends LilacElement {
  static observedAttributes = ['open', 'title', 'size', 'persistent', 'close-label'];
  private uid = `lilac-modal-${++modalSeq}`;
  private overlay: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private previousFocus: Element | null = null;
  private closeTimer = 0;
  private applying = false;

  protected styles(): string {
    return `
      :host { display: contents; }
      .overlay { position: fixed; inset: 0; z-index: var(--lilac-z-modal, 70); display: flex; align-items: center; justify-content: center; padding: 24px; background: color-mix(in srgb, var(--lilac-color-text) 46%, transparent); backdrop-filter: blur(5px); animation: lilac-overlay-in var(--lilac-duration-normal) var(--lilac-ease-enter) both; }
      .overlay[data-closing] { animation: lilac-overlay-out var(--lilac-duration-fast) var(--lilac-ease-exit) both; }
      .panel { width: min(100%, var(--modal-w, 560px)); max-height: calc(100vh - 48px); overflow: auto; border-radius: var(--lilac-radius-lg); background: var(--lilac-color-surface); color: var(--lilac-color-text); box-shadow: var(--lilac-shadow-overlay); border: 1px solid var(--lilac-color-border); animation: lilac-modal-in var(--lilac-duration-normal) var(--lilac-ease-emphasized) both; }
      .overlay[data-closing] .panel { animation: lilac-modal-out var(--lilac-duration-fast) var(--lilac-ease-exit) both; }
      .panel:focus { outline: none; }
      header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 22px 24px 0; }
      .title { font-family: var(--lilac-font-display); font-weight: 700; font-size: var(--lilac-text-xl); line-height: 1.3; letter-spacing: -0.01em; margin: 0; }
      .title:empty::before { content: "对话框"; }
      .close { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: transparent; color: var(--lilac-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--lilac-neutral-soft); color: var(--lilac-color-text); }
      .body { padding: 16px 24px 22px; color: var(--lilac-color-text); font-size: var(--lilac-text-md); line-height: 1.6; }
      footer { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 10px; padding: 0 24px 22px; }
      footer:empty { display: none; }
      :host([size="sm"]) .panel { --modal-w: 420px; } :host([size="lg"]) .panel { --modal-w: 760px; }
      @keyframes lilac-overlay-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes lilac-overlay-out { to { opacity: 0; } }
      @keyframes lilac-modal-in { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes lilac-modal-out { to { opacity: 0; transform: translateY(8px) scale(0.98); } }
      @media (max-width: 600px) { .overlay { padding: 12px; align-items: flex-end; } .panel { max-height: calc(100vh - 24px); } header { padding-top: 18px; } }
      @media (prefers-reduced-motion: reduce) { .overlay, .panel, .overlay[data-closing] .panel { animation: none; } }
    `;
  }

  protected template(): string {
    return `<div class="overlay" part="overlay" hidden><div class="panel" part="panel" role="dialog" aria-modal="true" aria-labelledby="${this.uid}-title" tabindex="-1">
      <header part="header"><h2 class="title" part="title" id="${this.uid}-title"><span class="title-text"></span><slot name="title"></slot></h2><button class="close" part="close" type="button" aria-label="关闭对话框">${icon('x', 20)}</button></header>
      <div class="body" part="body"><slot></slot></div>
      <footer part="footer"><slot name="footer"></slot></footer>
    </div></div>`;
  }

  protected onMount(): void {
    this.overlay = this.q<HTMLElement>('.overlay');
    this.panel = this.q<HTMLElement>('.panel');
    this.q<HTMLButtonElement>('.close')?.addEventListener('click', () => this.close('close-button'));
    this.overlay?.addEventListener('mousedown', (event) => {
      if (event.target === this.overlay && !this.flag('persistent')) this.close('overlay');
    });
    document.addEventListener('keydown', this.onDocKeydown, true);
    if (this.flag('open')) this.show();
  }

  protected onUnmount(): void {
    document.removeEventListener('keydown', this.onDocKeydown, true);
    window.clearTimeout(this.closeTimer);
    this.unlockScroll();
  }

  get isOpen(): boolean { return Boolean(this.panel && !this.overlay?.hidden); }

  show(): void {
    const overlay = this.overlay;
    if (!overlay || this.isOpen) return;
    window.clearTimeout(this.closeTimer);
    this.previousFocus = document.activeElement;
    overlay.hidden = false;
    overlay.removeAttribute('data-closing');
    this.setFlag('open', true);
    this.q<HTMLElement>('.title-text')!.textContent = this.attr('title');
    this.q<HTMLButtonElement>('.close')?.setAttribute('aria-label', this.attr('close-label', '关闭对话框'));
    this.lockScroll();
    window.requestAnimationFrame(() => {
      if (!focusFirst(this, this.root)) this.panel?.focus();
    });
    this.emit('lilac-open', {});
  }

  close(reason = 'api'): void {
    const overlay = this.overlay;
    if (!overlay || overlay.hidden || overlay.hasAttribute('data-closing')) return;
    const allowed = this.emit('lilac-modal-close', { reason }, { cancelable: true });
    if (!allowed) return;
    overlay.setAttribute('data-closing', '');
    const finish = () => {
      overlay.hidden = true;
      overlay.removeAttribute('data-closing');
      if (this.hasAttribute('open')) { this.applying = true; this.removeAttribute('open'); this.applying = false; }
      this.unlockScroll();
      restoreFocus(this.previousFocus);
      this.previousFocus = null;
      this.emit('lilac-close', { reason });
    };
    if (prefersReducedMotion()) finish();
    else this.closeTimer = window.setTimeout(finish, 140);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (this.applying || !this.isConnected) return;
    if (name === 'open') { if (value !== null) this.show(); else this.close('attribute'); }
  }

  private onDocKeydown = (event: KeyboardEvent): void => {
    if (!this.isOpen) return;
    if (event.key === 'Escape') {
      if (!this.flag('persistent')) { event.preventDefault(); this.close('escape'); }
      return;
    }
    if (event.key === 'Tab') trapTabKey(event, this, this.root);
  };

  private lockScroll(): void {
    document.documentElement.dataset.lilacModalOpen = String(Number(document.documentElement.dataset.lilacModalOpen || '0') + 1);
    document.documentElement.style.overflow = 'hidden';
  }
  private unlockScroll(): void {
    const count = Math.max(0, Number(document.documentElement.dataset.lilacModalOpen || '0') - 1);
    if (count === 0) { delete document.documentElement.dataset.lilacModalOpen; document.documentElement.style.removeProperty('overflow'); }
    else document.documentElement.dataset.lilacModalOpen = String(count);
  }

  /** 当前可聚焦元素数量（测试辅助）。 */
  focusableCount(): number { return getFocusable(this, this.root).length; }
}

defineElement('lilac-modal', LilacModal);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
