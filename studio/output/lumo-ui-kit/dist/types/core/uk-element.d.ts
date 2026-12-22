/**
 * Lumo 自定义元素基类：一次渲染 Shadow DOM，属性变化由子类做局部更新，避免重建节点导致焦点丢失。
 */
export declare abstract class UkElement extends HTMLElement {
    protected root: ShadowRoot;
    private rendered;
    constructor();
    /** 首次模板渲染并挂载后为 true；用于过滤升级阶段的 attributeChangedCallback。 */
    get isReady(): boolean;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected abstract styles(): string;
    protected abstract template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    protected attr(name: string, fallback?: string): string;
    protected flag(name: string): boolean;
    protected setFlag(name: string, value: boolean): void;
    protected q<T extends Element = HTMLElement>(selector: string): T | null;
    protected qa<T extends Element = HTMLElement>(selector: string): T[];
    protected emit<T = unknown>(type: string, detail?: T, init?: {
        cancelable?: boolean;
        bubbles?: boolean;
    }): boolean;
    /** 键盘事件是否来自文本输入控件（避免全局快捷键抢占输入）。 */
    protected isTypingTarget(target: EventTarget | null): boolean;
}
export declare function defineElement(tag: string, ctor: CustomElementConstructor): void;
/** 监听插槽内容变化并回调是否存在可见内容；返回清理函数。 */
export declare function watchSlot(slot: HTMLSlotElement | null | undefined, callback: (hasContent: boolean) => void): () => void;
export declare function clamp(value: number, min: number, max: number): number;
export declare function escapeHtml(value: unknown): string;
