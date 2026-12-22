import { UkElement } from '../core/uk-element';
/** uk-segmented-control：单选分段控制器，滑块使用 transform 过渡，支持方向键。 */
export declare class UkSegmentedControl extends UkElement {
    static observedAttributes: string[];
    private segments;
    private group;
    private thumb;
    private current;
    private onResize;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    private setup;
    get value(): string;
    set value(v: string);
    private choose;
    private positionThumb;
    private onKeydown;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
