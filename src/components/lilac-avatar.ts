import { LilacElement, defineElement, escapeHtml } from '../core/lilac-element';

/** lilac-avatar：图片 / 首字母回退 / 状态点 / +N 堆叠计数，原创渐变底。 */
export class LilacAvatar extends LilacElement {
  static observedAttributes = ['src', 'name', 'alt', 'size', 'status', 'shape', 'count', 'decorative', 'tone'];
  private img: HTMLImageElement | null = null;

  protected styles(): string {
    return `
      :host { display: inline-flex; align-items: center; vertical-align: middle; }
      .wrap { position: relative; display: inline-flex; align-items: center; }
      .avatar { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; overflow: visible; flex: none; background: var(--lilac-gradient-violet); color: var(--lilac-on-dark); font-family: var(--lilac-font-display); font-weight: 700; font-size: 14px; line-height: 1; letter-spacing: -0.02em; box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--lilac-on-dark) 45%, transparent); }
      :host([shape="rounded"]) .avatar { border-radius: 30%; }
      .avatar[data-tone="1"] { background: var(--lilac-gradient-blue); }
      .avatar[data-tone="2"] { background: var(--lilac-gradient-coral); color: var(--lilac-accent-ink); }
      .avatar[data-tone="3"] { background: var(--lilac-gradient-mint); color: var(--lilac-accent-ink); }
      .avatar[data-tone="4"] { background: var(--lilac-gradient-pink); color: var(--lilac-accent-ink); }
      img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; opacity: 0; transition: opacity var(--lilac-duration-fast) var(--lilac-ease-standard); }
      img[data-loaded="true"] { opacity: 1; }
      .initials { user-select: none; }
      .status { position: absolute; right: -1px; bottom: -1px; width: 11px; height: 11px; border-radius: 50%; background: var(--lilac-color-border-strong); border: 2px solid var(--lilac-color-surface); }
      .status[data-status="online"] { background: var(--lilac-color-success); }
      .status[data-status="busy"] { background: var(--lilac-color-danger); }
      .status[data-status="away"] { background: var(--lilac-color-warning); }
      .more { display: inline-flex; align-items: center; justify-content: center; min-width: 34px; height: 34px; margin-left: -10px; padding: 0 8px; border-radius: 999px; background: var(--lilac-color-surface); color: var(--lilac-color-text); border: 2px solid var(--lilac-color-border); font-size: var(--lilac-text-xs); font-weight: 700; box-shadow: var(--lilac-shadow-sm); }
      :host([size="xs"]) .avatar { width: 26px; height: 26px; font-size: 10px; } :host([size="xs"]) .status { width: 8px; height: 8px; }
      :host([size="sm"]) .avatar { width: 32px; height: 32px; font-size: 11px; }
      :host([size="lg"]) .avatar { width: 52px; height: 52px; font-size: 17px; }
      :host([size="xl"]) .avatar { width: 68px; height: 68px; font-size: 22px; }
      @media (prefers-reduced-motion: reduce) { img { transition: none; } }
    `;
  }

  protected template(): string {
    return `<span class="wrap" part="wrap"><span class="avatar" part="avatar"><span class="initials" part="initials" aria-hidden="true"></span><img part="image" alt="" hidden /><span class="status" part="status" hidden></span></span><span class="more" part="more" hidden></span></span>`;
  }

  protected onMount(): void {
    this.img = this.q<HTMLImageElement>('img');
    this.img?.addEventListener('load', () => { if (this.img) this.img.dataset.loaded = 'true'; });
    this.img?.addEventListener('error', () => {
      if (this.img) { this.img.hidden = true; this.img.dataset.loaded = 'false'; }
      this.q<HTMLElement>('.avatar')?.setAttribute('data-fallback', 'true');
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) {
      const word = parts[0];
      return /[\u4e00-\u9fff]/.test(word) ? word.slice(0, 2) : word.slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  private update(): void {
    const avatar = this.q<HTMLElement>('.avatar');
    if (!avatar || !this.isConnected) return;
    const name = this.attr('name', '访客');
    const img = this.img;
    const src = this.attr('src');
    const alt = this.attr('alt', name);
    const decorative = this.flag('decorative');
    const initials = this.q<HTMLElement>('.initials');
    if (initials) initials.textContent = this.initials(name);
    if (img) {
      img.alt = decorative ? '' : alt;
      if (src) {
        img.hidden = false;
        if (img.getAttribute('src') !== src) { img.dataset.loaded = 'false'; img.src = src; }
      } else {
        img.hidden = true;
        img.removeAttribute('src');
      }
    }
    const status = this.q<HTMLElement>('.status');
    const st = this.attr('status');
    if (status) { status.hidden = !st; status.dataset.status = st; }
    const count = Number(this.attr('count', '0'));
    const more = this.q<HTMLElement>('.more');
    if (more) { more.hidden = !(count > 0); more.textContent = `+${count}`; }
    let tone = this.attr('tone');
    if (!tone) {
      let hash = 0;
      for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 5;
      tone = String(hash);
    }
    avatar.dataset.tone = tone;
    if (decorative) { this.setAttribute('aria-hidden', 'true'); this.removeAttribute('role'); this.removeAttribute('aria-label'); }
    else {
      this.removeAttribute('aria-hidden');
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', count > 0 ? `${escapeHtml(alt)}，以及另外 ${count} 位成员` : alt);
    }
  }
}

defineElement('lilac-avatar', LilacAvatar);

// Native custom element: class extends HTMLElement (through LilacElement) and is registered with customElements.define.
