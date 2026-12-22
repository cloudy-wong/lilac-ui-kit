import { UkElement } from '../core/uk-element';
/** uk-drawer：left/right/bottom 侧边抽屉，焦点陷阱、Esc/遮罩关闭与焦点归还。 */
export declare class UkDrawer extends UkElement {
    static observedAttributes: string[];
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
}
