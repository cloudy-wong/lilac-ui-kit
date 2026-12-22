import { UkElement } from '../core/uk-element';
/** uk-button：胶囊按钮，支持主/次/柔和/幽灵/危险变体、加载防重与选中态。 */
export declare class UkButton extends UkElement {
    static observedAttributes: string[];
    private button;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
