import { BASE_CSS } from './styles';

/**
 * Lilac 自定义元素基类：一次渲染 Shadow DOM，属性变化由子类做局部更新，避免重建节点导致焦点丢失。
 */
export abstract class LilacElement extends HTMLElement {
  protected root: ShadowRoot;
  private rendered = false;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
  }

  /** 首次模板渲染并挂载后为 true；用于过滤升级阶段的 attributeChangedCallback。 */
  get isReady(): boolean { return this.rendered; }

  connectedCallback(): void {
    if (!this.rendered) {
      this.root.innerHTML = `<style>${BASE_CSS}${this.styles()}</style>${this.template()}`;
      this.rendered = true;
    }
    this.onMount();
  }

  disconnectedCallback(): void {
    this.onUnmount();
  }

  protected abstract styles(): string;
  protected abstract template(): string;
  protected onMount(): void {}
  protected onUnmount(): void {}

  protected attr(name: string, fallback = ''): string {
    return this.getAttribute(name) ?? fallback;
  }

  protected flag(name: string): boolean {
    return this.hasAttribute(name);
  }

  protected setFlag(name: string, value: boolean): void {
    if (value) this.setAttribute(name, '');
    else this.removeAttribute(name);
  }

  protected q<T extends Element = HTMLElement>(selector: string): T | null {
    return this.root.querySelector<T>(selector);
  }

  protected qa<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(this.root.querySelectorAll<T>(selector));
  }

  protected emit<T = unknown>(type: string, detail?: T, init: { cancelable?: boolean; bubbles?: boolean } = {}): boolean {
    return this.dispatchEvent(new CustomEvent(type, {
      detail,
      bubbles: init.bubbles ?? true,
      composed: true,
      cancelable: init.cancelable ?? false
    }));
  }

  /** 键盘事件是否来自文本输入控件（避免全局快捷键抢占输入）。 */
  protected isTypingTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }
}

export function defineElement(tag: string, ctor: CustomElementConstructor): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) {
    const proto = ctor.prototype as unknown as { attributeChangedCallback?: (...args: unknown[]) => void; __ukWrapped?: boolean };
    const original = proto.attributeChangedCallback;
    if (original && !proto.__ukWrapped) {
      proto.attributeChangedCallback = function wrapped(this: LilacElement, ...args: unknown[]) {
        if (!this.isReady) return;
        original.apply(this, args);
      };
      proto.__ukWrapped = true;
    }
    customElements.define(tag, ctor);
  }
}

/** 监听插槽内容变化并回调是否存在可见内容；返回清理函数。 */
export function watchSlot(slot: HTMLSlotElement | null | undefined, callback: (hasContent: boolean) => void): () => void {
  if (!slot) return () => {};
  const update = () => {
    const has = slot.assignedNodes({ flatten: true }).some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) return true;
      return node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim());
    });
    callback(has);
  };
  slot.addEventListener('slotchange', update);
  update();
  return () => slot.removeEventListener('slotchange', update);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch] as string));
}
