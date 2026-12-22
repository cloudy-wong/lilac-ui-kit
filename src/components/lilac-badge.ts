import { LilacElement, defineElement } from '../core/lilac-element';
import { icon } from '../core/icons';

/** lilac-badge：胶囊标签，多 tone/variant、可选状态点、脉冲与可关闭。 */
export class LilacBadge extends LilacElement {
  static observedAttributes = ['tone', 'variant', 'dot', 'pulse', 'dismissible', 'label'];
  private badge: HTMLElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-flex; vertical-align: middle; }
      .badge { display: inline-flex; align-items: center; gap: 6px; min-height: 26px; padding: 3px 10px; border-radius: var(--lilac-radius-pill); background: var(--lilac-neutral-soft); color: var(--lilac-color-text); font-size: var(--lilac-text-xs); font-weight: 600; line-height: 1.35; white-space: nowrap; border: 1px solid transparent; }
      .badge[data-variant="solid"] { background: var(--lilac-color-primary); color: var(--lilac-color-on-primary); }
      .badge[data-variant="outline"] { background: transparent; border-color: currentColor; }
      .badge[data-tone="info"] { background: var(--lilac-info-soft); color: var(--lilac-color-info); }
      .badge[data-tone="success"] { background: var(--lilac-success-soft); color: var(--lilac-color-success); }
      .badge[data-tone="warning"] { background: var(--lilac-warning-soft); color: var(--lilac-color-warning); }
      .badge[data-tone="danger"] { background: var(--lilac-danger-soft); color: var(--lilac-color-danger); }
      .badge[data-tone="pink"] { background: color-mix(in srgb, var(--lilac-accent-pink) 26%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-tone="mint"] { background: color-mix(in srgb, var(--lilac-accent-mint) 34%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-tone="yellow"] { background: color-mix(in srgb, var(--lilac-accent-yellow) 36%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-tone="blue"] { background: color-mix(in srgb, var(--lilac-accent-blue) 28%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-tone="violet"] { background: color-mix(in srgb, var(--lilac-accent-violet) 24%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-tone="coral"] { background: color-mix(in srgb, var(--lilac-accent-coral) 28%, var(--lilac-color-surface)); color: var(--lilac-color-text); }
      .badge[data-variant="solid"][data-tone="info"] { background: var(--lilac-color-info); color: var(--lilac-color-on-info); }
      .badge[data-variant="solid"][data-tone="success"] { background: var(--lilac-color-success); color: var(--lilac-color-on-success); }
      .badge[data-variant="solid"][data-tone="warning"] { background: var(--lilac-color-warning); color: var(--lilac-color-on-warning); }
      .badge[data-variant="solid"][data-tone="danger"] { background: var(--lilac-color-danger); color: var(--lilac-color-on-danger); }
      .badge[data-variant="solid"][data-tone="pink"] { background: var(--lilac-accent-pink); color: var(--lilac-accent-ink); }
      .badge[data-variant="solid"][data-tone="mint"] { background: var(--lilac-accent-mint); color: var(--lilac-accent-ink); }
      .badge[data-variant="solid"][data-tone="yellow"] { background: var(--lilac-accent-yellow); color: var(--lilac-accent-ink); }
      .badge[data-variant="solid"][data-tone="blue"] { background: var(--lilac-accent-blue); color: var(--lilac-accent-ink); }
      .badge[data-variant="solid"][data-tone="violet"] { background: var(--lilac-accent-violet); color: var(--lilac-color-on-primary); }
      .badge[data-variant="solid"][data-tone="coral"] { background: var(--lilac-accent-coral); color: var(--lilac-accent-ink); }
      .badge[data-variant="outline"] { background: transparent; }
      .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }
      .dot[data-pulse] { animation: lilac-pulse-dot 1200ms var(--lilac-ease-standard) infinite; }
      .close { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-right: -6px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; }
      .close:hover { background: color-mix(in srgb, currentColor 16%, transparent); }
      .close:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
      @keyframes lilac-pulse-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .dot[data-pulse] { animation: none; } }
    `;
  }

  protected template(): string {
    return `<span class="badge" part="badge"><span class="dot" part="dot" hidden></span><slot></slot><button class="close" part="close" type="button" hidden aria-label="移除标签">${icon('x', 12)}</button></span>`;
  }

  protected onMount(): void {
    this.badge = this.q<HTMLElement>('.badge');
    this.q<HTMLButtonElement>('.close')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const allowed = this.emit('lilac-dismiss', { label: this.textContent?.trim() ?? '' }, { cancelable: true });
      if (allowed) this.remove();
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    const badge = this.badge;
    if (!badge || !this.isConnected) return;
    badge.dataset.tone = this.attr('tone', 'neutral');
    badge.dataset.variant = this.attr('variant', 'soft');
    const dot = this.q<HTMLElement>('.dot');
    if (dot) {
      dot.hidden = !this.flag('dot');
      if (this.flag('pulse')) dot.setAttribute('data-pulse', ''); else dot.removeAttribute('data-pulse');
    }
    const close = this.q<HTMLButtonElement>('.close');
    if (close) close.hidden = !this.flag('dismissible');
    const label = this.attr('label');
    if (label) badge.setAttribute('aria-label', label);
  }
}

defineElement('lilac-badge', LilacBadge);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
