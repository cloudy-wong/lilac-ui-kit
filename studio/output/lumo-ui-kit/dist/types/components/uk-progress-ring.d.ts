import { UkElement } from '../core/uk-element';
/** uk-progress-ring：环形进度，SVG stroke-dashoffset 动画；文本等价百分比与进度条语义。 */
export declare class UkProgressRing extends UkElement {
    static observedAttributes: string[];
    private ring;
    private circumference;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
