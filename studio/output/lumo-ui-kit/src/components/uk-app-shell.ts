import { UkElement, defineElement } from '../core/uk-element';

/** uk-app-shell：应用外壳，sidebar + topbar + main；支持折叠、移动端导航条与跳转主内容。 */
export class UkAppShell extends UkElement {
  static observedAttributes = ['sidebar-width', 'collapsed', 'label'];

  protected styles(): string {
    return `
      :host { display: block; min-height: 100vh; background: var(--uk-color-background); color: var(--uk-color-text); }
      .skip { position: fixed; top: -64px; left: 16px; z-index: 120; padding: 10px 16px; border-radius: var(--uk-radius-pill); background: var(--uk-color-primary); color: var(--uk-color-on-primary); font-size: var(--uk-text-sm); font-weight: 600; transition: transform var(--uk-duration-fast) var(--uk-ease-enter); }
      .skip:focus { transform: translateY(76px); }
      .shell { display: grid; grid-template-columns: var(--uk-shell-side, 248px) minmax(0, 1fr); min-height: 100vh; }
      .side { position: sticky; top: 0; align-self: start; height: 100vh; overflow: auto; z-index: 30; background: var(--uk-color-surface); }
      .content { min-width: 0; display: flex; flex-direction: column; }
      .top { flex: none; }
      main { flex: 1; min-width: 0; outline: none; }
      .mobile-bar { display: none; }
      :host([collapsed]) .shell { grid-template-columns: var(--uk-shell-side-collapsed, 84px) minmax(0, 1fr); }
      @media (max-width: 980px) {
        .shell, :host([collapsed]) .shell { grid-template-columns: minmax(0, 1fr); }
        .side { display: none; }
        .mobile-bar { display: flex; align-items: center; gap: 6px; padding: 10px 16px; background: var(--uk-color-surface); border-bottom: 1px solid var(--uk-color-border); overflow-x: auto; }
        .mobile-bar:empty { display: none; }
      }
      @media (prefers-reduced-motion: reduce) { .skip { transition: none; } }
    `;
  }

  protected template(): string {
    return `<a class="skip" href="#uk-main">跳到主要内容</a>
      <div class="shell" part="shell">
        <aside class="side" part="sidebar"><slot name="sidebar"></slot></aside>
        <div class="content" part="content">
          <div class="mobile-bar" part="mobile-bar"><slot name="mobile-nav"></slot></div>
          <div class="top" part="topbar"><slot name="topbar"></slot></div>
          <main id="uk-main" part="main" tabindex="-1"><slot></slot></main>
        </div>
      </div>`;
  }

  protected onMount(): void {
    this.q<HTMLAnchorElement>('.skip')?.addEventListener('click', (event) => {
      event.preventDefault();
      const main = this.q<HTMLElement>('main');
      main?.focus();
      main?.scrollIntoView({ block: 'start' });
    });
    this.update();
  }

  attributeChangedCallback(): void { this.update(); }

  private update(): void {
    if (!this.isConnected) return;
    const w = this.attr('sidebar-width', '248px');
    this.style.setProperty('--uk-shell-side', /^\d+$/.test(w) ? `${w}px` : w);
    this.q<HTMLElement>('.side')?.setAttribute('aria-label', this.attr('label', '侧边栏'));
  }
}

defineElement('uk-app-shell', UkAppShell);

// Native custom element: class extends HTMLElement (through UkElement) and is registered with customElements.define.
