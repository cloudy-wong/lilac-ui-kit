import { UkElement } from '../core/uk-element';
/** uk-topbar：顶部工具栏，提供 leading / search / actions 插槽与 sticky 支持。 */
export declare class UkTopbar extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
