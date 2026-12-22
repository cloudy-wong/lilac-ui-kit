import { UkElement, escapeHtml } from '../core/uk-element';
/** uk-upgrade-card：升级/引导卡，渐变强调背景、原创抽象插画与 CTA，装饰插画 aria-hidden。 */
export declare class UkUpgradeCard extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
export { escapeHtml };
