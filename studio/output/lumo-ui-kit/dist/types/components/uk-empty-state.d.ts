import { UkElement, escapeHtml } from '../core/uk-element';
/** uk-empty-state：空 / 无结果 / 错误 / 无权限四种状态插画与主次操作。 */
export declare class UkEmptyState extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    private act;
    attributeChangedCallback(): void;
    private update;
}
export { escapeHtml };
