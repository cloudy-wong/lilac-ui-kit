import { UkElement } from '../core/uk-element';
/** uk-card：通用卡片容器，支持变体、内边距、交互抬升、选中环与加载骨架。 */
export declare class UkCard extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
