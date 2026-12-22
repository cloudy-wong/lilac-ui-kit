import { UkElement } from '../core/uk-element';
/** uk-tooltip：hover/focus 延迟展示的补充提示，Esc 关闭，不承载关键信息。 */
export declare class UkTooltip extends UkElement {
    static observedAttributes: string[];
    private uid;
    private timer;
    private bubble;
    private desc;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    /** 外部设置/移除 open 属性时同步气泡显隐；content 与 placement 变化做局部更新。 */
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    /** 触发元素优先取浅层可聚焦控件；否则取第一个 slotted 元素（如 uk-button 宿主）作为说明挂载点。 */
    private triggerTarget;
    private updateContent;
    private scheduleShow;
    private show;
    private reposition;
    /** 气泡固定定位并按视口边界夹紧与翻面：触发器贴边时也不会越出视口或被裁切。 */
    private positionBubble;
    private hide;
}
