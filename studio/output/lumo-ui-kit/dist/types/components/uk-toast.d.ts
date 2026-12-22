import { UkElement } from '../core/uk-element';
/** uk-toast：状态通知，自动消失（悬停/聚焦暂停）、可手动关闭、role=status/alert。 */
export declare class UkToast extends UkElement {
    static observedAttributes: string[];
    private toast;
    private timer;
    private closeTimer;
    private remaining;
    private startedAt;
    private running;
    private closed;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    attributeChangedCallback(name: string): void;
    private update;
    private get duration();
    private startTimer;
    private pause;
    private resume;
    /** 请求关闭：可取消事件 uk-dismiss；退出动画结束后隐藏并触发 uk-toast-closed。 */
    dismiss(reason?: string): void;
    /** 重新显示（用于撤销场景）。 */
    reopen(): void;
}
