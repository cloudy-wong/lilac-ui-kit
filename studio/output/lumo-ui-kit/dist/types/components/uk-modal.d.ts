import { UkElement } from '../core/uk-element';
/** uk-modal：遮挡式对话框，焦点陷阱、Esc 关闭、遮罩关闭、归还焦点与退出动画。 */
export declare class UkModal extends UkElement {
    static observedAttributes: string[];
    private uid;
    private overlay;
    private panel;
    private previousFocus;
    private closeTimer;
    private applying;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    get isOpen(): boolean;
    show(): void;
    close(reason?: string): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private onDocKeydown;
    private lockScroll;
    private unlockScroll;
    /** 当前可聚焦元素数量（测试辅助）。 */
    focusableCount(): number;
}
