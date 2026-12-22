import { LilacElement, defineElement } from '../core/lilac-element';
import { icon } from '../core/icons';
import { focusFirst, restoreFocus, trapTabKey } from '../utils/focus';
import { prefersReducedMotion } from '../motion/reduced-motion';

/** lilac-drawer：left/right/bottom 侧边抽屉，焦点陷阱、Esc/遮罩关闭与焦点归还。 */
export class LilacDrawer extends LilacElement {
  static observedAttributes = ['open', 'side', 'size', 'title', 'persistent'];
  private overlay: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private previousFocus: Element | null = null;
  private closeTimer = 0;
  private applying = false;

  protected styles(): string {
    return `
      :host { display: contents; }
      .overlay { position: fixed; inset: 0; z-index: var(--lilac-z-drawer, 80); display: flex; justify-content: flex-end; background: color-mix(in srgb, var(--lilac-color-text) 42%, transparent); backdrop-filter: blur(4px); animation: lilac-drawer-overlay-in var(--lilac-duration-fast) var(--lilac-ease-enter) both; }
      .overlay[data-closing] { animation: lilac-drawer-overlay-out var(--lilac-duration-fast) var(--lilac-ease-exit) both; }
      .panel { width: min(100%, var(--drawer-w, 440px)); height: 100%; max-height: 100dvh; display: flex; flex-direction: column; background: var(--lilac-color-surface); color: var(--lilac-color-text); box-shadow: var(--lilac-shadow-overlay); animation: lilac-drawer-right-in var(--lilac-duration-normal) var(--lilac-ease-emphasized) both; outline: none; }
      .overlay[data-side="left"] { justify-content: flex-start; } .overlay[data-side="left"] .panel { animation-name: lilac-drawer-left-in; }
      .overlay[data-side="bottom"] { align-items: flex-end; justify-content: center; } .overlay[data-side="bottom"] .panel { width: min(100%, 720px); height: auto; max-height: 86dvh; border-radius: var(--lilac-radius-lg) var(--lilac-radius-lg) 0 0; animation-name: lilac-drawer-bottom-in; }
      .overlay[data-closing] .panel { animation: lilac-drawer-out var(--lilac-duration-fast) var(--lilac-ease-exit) both; }
      :host([size="sm"]) .panel { --drawer-w: 360px; } :host([size="lg"]) .panel { --drawer-w: 560px; }
      header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 22px 14px; border-bottom: 1px solid var(--lilac-color-border); flex: none; }
      .title { margin: 0; font-family: var(--lilac-font-display); font-size: var(--lilac-text-xl); font-weight: 700; line-height: 1.3; }
      .title:empty::before { content: "面板"; }
      .close { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border: 0; border-radius: 50%; background: transparent; color: var(--lilac-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--lilac-neutral-soft); color: var(--lilac-color-text); }
      .body { padding: 20px 22px; overflow: auto; flex: 1; font-size: var(--lilac-text-md); line-height: 1.6; }
      footer { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; padding: 14px 22px 20px; border-top: 1px solid var(--lilac-color-border); flex: none; }
      footer:empty { display: none; }
      @keyframes lilac-drawer-overlay-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes lilac-drawer-overlay-out { to { opacity: 0; } }
      @keyframes lilac-drawer-right-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
      @keyframes lilac-drawer-left-in { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      @keyframes lilac-drawer-bottom-in { from { transform: translateY(100%); } to { transform: translateY(0); } }
      @keyframes lilac-drawer-out { to { transform: translateY(16px); opacity: 0; } }
      @media (max-width: 600px) { .panel { --drawer-w: 100%; } }
      @media (prefers-reduced-motion: reduce) { .overlay, .panel, .overlay[data-closing] .panel { animation: none; } }
    `;
  }

  protected template(): string {
    return `<div class="overlay" part="overlay" hidden><aside class="panel" part="panel" role="dialog" aria-modal="true" aria-labelledby="lilac-drawer-title" tabindex="-1">
      <header><h2 class="title" id="lilac-drawer-title"><span class="title-text"></span><slot name="title"></slot></h2><button class="close" type="button" aria-label="关闭面板">${icon('x', 20)}</button></header>
      <div class="body" part="body"><slot></slot></div>
      <footer part="footer"><slot name="footer"></slot></footer>
    </aside></div>`;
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
    delete document.documentElement.dataset.lilacDrawerOpen;
    document.documentElement.style.removeProperty('overflow');
  }

  get isOpen(): boolean { return Boolean(this.panel && !this.overlay?.hidden); }

  show(): void {
    const overlay = this.overlay;
    if (!overlay || this.isOpen) return;
    window.clearTimeout(this.closeTimer);
    this.previousFocus = document.activeElement;
    overlay.hidden = false;
    overlay.removeAttribute('data-closing');
    overlay.dataset.side = this.attr('side', 'right');
    this.setFlag('open', true);
    this.q<HTMLElement>('.title-text')!.textContent = this.attr('title');
    document.documentElement.dataset.lilacDrawerOpen = '1';
    document.documentElement.style.overflow = 'hidden';
    window.requestAnimationFrame(() => { if (!focusFirst(this, this.root)) this.panel?.focus(); });
    this.emit('lilac-open', {});
  }

  close(reason = 'api'): void {
    const overlay = this.overlay;
    if (!overlay || overlay.hidden || overlay.hasAttribute('data-closing')) return;
    const allowed = this.emit('lilac-drawer-close', { reason }, { cancelable: true });
    if (!allowed) return;
    overlay.setAttribute('data-closing', '');
    const finish = () => {
      overlay.hidden = true;
      overlay.removeAttribute('data-closing');
      if (this.hasAttribute('open')) { this.applying = true; this.removeAttribute('open'); this.applying = false; }
      delete document.documentElement.dataset.lilacDrawerOpen;
      document.documentElement.style.removeProperty('overflow');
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
    else if (name === 'side' && this.overlay) this.overlay.dataset.side = this.attr('side', 'right');
  }

  private onDocKeydown = (event: KeyboardEvent): void => {
    if (!this.isOpen) return;
    if (event.key === 'Escape') {
      if (!this.flag('persistent')) { event.preventDefault(); this.close('escape'); }
      return;
    }
    if (event.key === 'Tab') trapTabKey(event, this, this.root);
  };
}

defineElement('lilac-drawer', LilacDrawer);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
