import { UkElement } from '../core/uk-element';
/** uk-stat-card：统计卡，数字 + 趋势箭头 + 文本，可加载骨架与数字滚动。 */
export declare class UkStatCard extends UkElement {
    static observedAttributes: string[];
    private cancelCount;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    attributeChangedCallback(): void;
    private animateValue;
    private update;
}
