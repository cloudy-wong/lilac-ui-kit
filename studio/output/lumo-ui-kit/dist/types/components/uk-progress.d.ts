import { UkElement } from '../core/uk-element';
/** uk-progress：确定/不确定进度条，使用 scaleX 与 transform 动画，不触发布局重排。 */
export declare class UkProgress extends UkElement {
    static observedAttributes: string[];
    private bar;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get value(): number;
    set value(v: number);
    get max(): number;
    attributeChangedCallback(): void;
    private update;
}
