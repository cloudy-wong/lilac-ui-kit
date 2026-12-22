import { LilacElement, defineElement } from '../core/lilac-element';

/** lilac-segmented-control：单选分段控制器，滑块使用 transform 过渡，支持方向键。 */
export class LilacSegmentedControl extends LilacElement {
  static observedAttributes = ['value', 'label', 'disabled', 'size', 'aria-label'];
  private segments: HTMLButtonElement[] = [];
  private group: HTMLElement | null = null;
  private thumb: HTMLElement | null = null;
  private current = '';
  private onResize = () => this.positionThumb();

  protected styles(): string {
    return `
      :host { display: inline-block; max-width: 100%; }
      .group { position: relative; display: inline-flex; align-items: center; padding: 4px; border-radius: var(--lilac-radius-pill); background: var(--lilac-color-surface-alt); border: 1px solid var(--lilac-color-border); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
      .group::-webkit-scrollbar { display: none; }
      .thumb { position: absolute; z-index: 0; top: 4px; left: 0; height: calc(100% - 8px); width: var(--seg-w, 0px); border-radius: var(--lilac-radius-pill); background: var(--lilac-color-surface); box-shadow: var(--lilac-shadow-sm); transform: translateX(var(--seg-x, 0px)); transition: transform var(--lilac-duration-normal) var(--lilac-ease-emphasized); pointer-events: none; }
      ::slotted(button) { position: relative; z-index: 1; flex: none; min-height: 36px; padding: 6px 14px; border: 0; border-radius: var(--lilac-radius-pill); background: transparent; color: var(--lilac-color-text-muted); font: inherit; font-size: var(--lilac-text-sm); font-weight: 600; white-space: nowrap; cursor: pointer; transition: color var(--lilac-duration-fast) var(--lilac-ease-standard); }
      ::slotted(button:hover) { color: var(--lilac-color-text); }
      ::slotted(button[aria-checked="true"]) { color: var(--lilac-color-text); }
      ::slotted(button:disabled) { opacity: 0.45; cursor: not-allowed; }
      ::slotted(button:focus-visible) { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 1px; }
      :host([size="sm"]) ::slotted(button) { min-height: 30px; padding: 4px 11px; font-size: var(--lilac-text-xs); }
      :host([disabled]) .group { opacity: 0.65; }
      @media (prefers-reduced-motion: reduce) { .thumb, ::slotted(button) { transition: none; } }
    `;
  }

  protected template(): string {
    return `<div class="group" part="group" role="radiogroup"><span class="thumb" part="thumb" aria-hidden="true"></span><slot></slot></div>`;
  }

  protected onMount(): void {
    this.group = this.q<HTMLElement>('.group');
    this.thumb = this.q<HTMLElement>('.thumb');
    this.addEventListener('click', (event) => {
      const path = event.composedPath();
      const btn = path.find((node) => node instanceof HTMLButtonElement) as HTMLButtonElement | undefined;
      if (btn) this.choose(btn.dataset.value ?? btn.textContent?.trim() ?? '', btn.textContent?.trim() ?? '', true);
    });
    this.addEventListener('keydown', (event) => this.onKeydown(event));
    window.addEventListener('resize', this.onResize);
    this.group?.setAttribute('aria-label', this.attr('aria-label', this.attr('label', '视图切换')));
    this.setup();
  }

  protected onUnmount(): void { window.removeEventListener('resize', this.onResize); }

  private setup(): void {
    const direct = Array.from(this.children).filter((el): el is HTMLButtonElement => el instanceof HTMLButtonElement);
    this.segments = direct.filter((b) => !b.hasAttribute('data-segment-ignore'));
    this.segments.forEach((btn, i) => {
      if (!btn.dataset.value) btn.dataset.value = btn.textContent?.trim() ?? String(i);
      btn.setAttribute('role', 'radio');
      btn.type = 'button';
    });
    const want = this.attr('value') || this.segments.find((b) => b.getAttribute('aria-checked') === 'true')?.dataset.value || this.segments[0]?.dataset.value || '';
    this.current = '';
    this.choose(want, '', false);
  }

  get value(): string { return this.current; }
  set value(v: string) { this.choose(v, '', false); }

  private choose(value: string, label: string, emit: boolean): void {
    if (this.flag('disabled')) return;
    const target = this.segments.find((b) => b.dataset.value === value);
    if (!target || target.disabled) return;
    if (value === this.current) { this.positionThumb(); return; }
    if (emit) {
      const allowed = this.emit('lilac-change', { value, label: label || target.textContent?.trim() || '' }, { cancelable: true });
      if (!allowed) return;
    }
    this.current = value;
    this.segments.forEach((b) => {
      const active = b.dataset.value === value;
      b.setAttribute('aria-checked', active ? 'true' : 'false');
      b.tabIndex = active ? 0 : -1;
    });
    if (this.attr('value') !== value) this.setAttribute('value', value);
    this.positionThumb();
  }

  private positionThumb(): void {
    const target = this.segments.find((b) => b.dataset.value === this.current);
    if (!target || !this.thumb) return;
    this.thumb.style.setProperty('--seg-w', `${target.offsetWidth}px`);
    this.thumb.style.setProperty('--seg-x', `${target.offsetLeft - 4}px`);
  }

  private onKeydown(event: KeyboardEvent): void {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const enabled = this.segments.filter((b) => !b.disabled);
    if (enabled.length === 0) return;
    const current = enabled.findIndex((b) => b.dataset.value === this.current);
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % enabled.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + enabled.length) % enabled.length;
    else if (event.key === 'Home') next = 0;
    else next = enabled.length - 1;
    event.preventDefault();
    const btn = enabled[next];
    btn.focus();
    this.choose(btn.dataset.value ?? '', btn.textContent?.trim() ?? '', true);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'value' && value !== null && this.segments.length > 0) this.choose(value, '', false);
    if (name === 'aria-label' || name === 'label') {
      this.group?.setAttribute('aria-label', this.attr('aria-label', this.attr('label', '视图切换')));
    }
  }
}

defineElement('lilac-segmented-control', LilacSegmentedControl);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
