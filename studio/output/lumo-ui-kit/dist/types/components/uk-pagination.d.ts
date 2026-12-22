import { UkElement } from '../core/uk-element';
/** uk-pagination：页码、省略号与上一页/下一页，支持紧凑模式与可取消的翻页事件。 */
export declare class UkPagination extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    private get totalPages();
    private get current();
    attributeChangedCallback(): void;
    private render;
}
