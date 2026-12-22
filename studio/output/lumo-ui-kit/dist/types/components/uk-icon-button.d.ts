import { UkElement } from '../core/uk-element';
/** uk-icon-button：圆形/圆角图标按钮，强制可访问名称。 */
export declare class UkIconButton extends UkElement {
    static observedAttributes: string[];
    private button;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
