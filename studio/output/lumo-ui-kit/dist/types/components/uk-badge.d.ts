import { UkElement } from '../core/uk-element';
/** uk-badge：胶囊标签，多 tone/variant、可选状态点、脉冲与可关闭。 */
export declare class UkBadge extends UkElement {
    static observedAttributes: string[];
    private badge;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
