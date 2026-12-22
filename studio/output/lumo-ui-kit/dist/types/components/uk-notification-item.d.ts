import { UkElement } from '../core/uk-element';
/** uk-notification-item：通知条目，支持未读/已读/关闭、文字状态与键盘操作。 */
export declare class UkNotificationItem extends UkElement {
    static observedAttributes: string[];
    private collapseTimer;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    attributeChangedCallback(): void;
    private sync;
}
