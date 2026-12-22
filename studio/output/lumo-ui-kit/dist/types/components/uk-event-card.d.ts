import { UkElement } from '../core/uk-element';
/** uk-event-card：活动卡，含类型、状态文本、时间/地点与操作插槽；live 状态脉冲可降级。 */
export declare class UkEventCard extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
