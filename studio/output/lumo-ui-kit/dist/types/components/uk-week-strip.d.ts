import { UkElement } from '../core/uk-element';
/** uk-week-strip：一周日期条，radiogroup 语义、方向键/Home/End 切换与可选中的日期。 */
export declare class UkWeekStrip extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    private get startDate();
    protected onMount(): void;
    attributeChangedCallback(): void;
    private days;
    private render;
    private select;
    private onKeydown;
}
