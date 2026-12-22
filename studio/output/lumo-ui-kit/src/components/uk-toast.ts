import { UkElement, defineElement } from '../core/uk-element';
import { icon } from '../core/icons';
import { prefersReducedMotion } from '../motion/reduced-motion';

/** uk-toast：状态通知，自动消失（悬停/聚焦暂停）、可手动关闭、role=status/alert。 */
export class UkToast extends UkElement {
  static observedAttributes = ['tone', 'title', 'message', 'duration', 'persistent'];
  private toast: HTMLElement | null = null;
  private timer = 0;
  private closeTimer = 0;
  private remaining = 0;
  private startedAt = 0;
  private running = false;
  private closed = false;

  protected styles(): string {
    return `
      :host { display: block; max-width: 420px; }
      .toast { position: relative; display: flex; align-items: flex-start; gap: 10px; padding: 12px 12px 14px 14px; border-radius: 16px; background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-overlay); border: 1px solid var(--uk-color-border); overflow: hidden; animation: uk-toast-in var(--uk-duration-normal) var(--uk-ease-enter) both; }
      .toast[data-closing] { animation: uk-toast-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      .icon { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 10px; flex: none; background: var(--uk-info-soft); color: var(--uk-color-info); }
      .toast[data-tone="success"] .icon { background: var(--uk-success-soft); color: var(--uk-color-success); }
      .toast[data-tone="warning"] .icon { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      .toast[data-tone="danger"] .icon { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .copy { flex: 1; min-width: 0; padding-top: 1px; }
      .title { display: block; font-size: var(--uk-text-sm); font-weight: 700; line-height: 1.4; }
      .msg { margin-top: 2px; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
      .msg:empty { display: none; }
      .close { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 9px; background: transparent; color: var(--uk-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--uk-neutral-soft); color: var(--uk-color-text); }
      .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--uk-color-primary); transform-origin: left center; animation: uk-toast-bar linear forwards; animation-duration: var(--toast-duration, 4000ms); opacity: 0.65; }
      .toast[data-paused] .bar { animation-play-state: paused; }
      :host([tone="success"]) .bar { background: var(--uk-color-success); }
      :host([tone="warning"]) .bar { background: var(--uk-color-warning); }
      :host([tone="danger"]) .bar { background: var(--uk-color-danger); }
      @keyframes uk-toast-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes uk-toast-out { to { opacity: 0; transform: translateY(6px) scale(0.98); } }
      @keyframes uk-toast-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
      @media (prefers-reduced-motion: reduce) { .toast { animation: none; } .bar { display: none; } }
    `;
  }

  protected template(): string {
    return `<div class="toast" part="toast" role="status"><span class="icon" part="icon" aria-hidden="true"></span><div class="copy"><strong class="title" part="title"></strong><p class="msg" part="message"></p><slot></slot></div><button class="close" part="close" type="button" aria-label="关闭通知">${icon('x', 16)}</button><span class="bar" part="progress" aria-hidden="true"></span></div>`;
  }

  protected onMount(): void {
    this.toast = this.q<HTMLElement>('.toast');
    const toast = this.toast;
    if (!toast) return;
    toast.addEventListener('mouseenter', this.pause);
    toast.addEventListener('mouseleave', this.resume);
    toast.addEventListener('focusin', this.pause);
    toast.addEventListener('focusout', this.resume);
    this.q<HTMLButtonElement>('.close')?.addEventListener('click', () => this.dismiss('user'));
    this.update();
    this.startTimer();
  }

  protected onUnmount(): void {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.closeTimer);
    if (!this.flag('persistent')) this.removeAttribute('open');
  }

  attributeChangedCallback(name: string): void {
    if (name === 'duration' || name === 'persistent') {
      this.update();
      if (this.isConnected) { this.remaining = 0; this.startTimer(); }
    } else {
      this.update();
    }
  }

  private update(): void {
    const toast = this.toast;
    if (!toast) return;
    const tone = this.attr('tone', 'info');
    toast.dataset.tone = tone;
    toast.setAttribute('role', tone === 'warning' || tone === 'danger' ? 'alert' : 'status');
    toast.setAttribute('aria-live', tone === 'warning' || tone === 'danger' ? 'assertive' : 'polite');
    const title = this.q<HTMLElement>('.title');
    const msg = this.q<HTMLElement>('.msg');
    const iconEl = this.q<HTMLElement>('.icon');
    const name = ({ info: 'info', success: 'check-circle', warning: 'alert', danger: 'alert' } as Record<string, 'info' | 'check-circle' | 'alert'>)[tone] ?? 'info';
    if (iconEl) iconEl.innerHTML = icon(name, 18);
    if (title) title.textContent = this.attr('title', '通知');
    if (msg) msg.textContent = this.attr('message');
    const duration = this.duration;
    toast.style.setProperty('--toast-duration', `${duration}ms`);
    const bar = this.q<HTMLElement>('.bar');
    if (bar) bar.hidden = duration <= 0;
  }

  private get duration(): number {
    if (this.flag('persistent')) return 0;
    const raw = this.getAttribute('duration');
    const n = raw === null ? 4000 : Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  private startTimer(): void {
    window.clearTimeout(this.timer);
    const duration = this.duration;
    if (duration <= 0 || this.closed) return;
    if (this.remaining <= 0) this.remaining = duration;
    this.startedAt = Date.now();
    this.running = true;
    this.toast?.removeAttribute('data-paused');
    this.timer = window.setTimeout(() => this.dismiss('timeout'), this.remaining);
  }

  private pause = (): void => {
    if (!this.running || this.closed) return;
    window.clearTimeout(this.timer);
    this.remaining = Math.max(200, this.remaining - (Date.now() - this.startedAt));
    this.running = false;
    this.toast?.setAttribute('data-paused', '');
  };

  private resume = (): void => {
    if (this.running || this.closed) return;
    if (!this.matches(':hover') && !this.contains(document.activeElement)) {
      if (this.toast?.matches(':focus-within')) return;
      this.toast?.removeAttribute('data-paused');
      this.startTimer();
    }
  };

  /** 请求关闭：可取消事件 uk-dismiss；退出动画结束后隐藏并触发 uk-toast-closed。 */
  dismiss(reason = 'api'): void {
    if (this.closed) return;
    const allowed = this.emit('uk-dismiss', { reason, tone: this.attr('tone', 'info') }, { cancelable: true });
    if (!allowed) return;
    this.closed = true;
    this.running = false;
    window.clearTimeout(this.timer);
    this.toast?.setAttribute('data-closing', '');
    const delay = prefersReducedMotion() ? 0 : 140;
    this.closeTimer = window.setTimeout(() => {
      this.hidden = true;
      this.emit('uk-toast-closed', { reason });
    }, delay);
  }

  /** 重新显示（用于撤销场景）。 */
  reopen(): void {
    this.closed = false;
    this.remaining = 0;
    this.hidden = false;
    this.toast?.removeAttribute('data-closing');
    this.startTimer();
  }
}

defineElement('uk-toast', UkToast);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
