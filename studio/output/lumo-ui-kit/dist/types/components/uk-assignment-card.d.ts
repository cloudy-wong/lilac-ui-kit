import { UkElement } from '../core/uk-element';
/** uk-assignment-card：作业卡，高优先级/已提交/逾期有文本与图标双重标识。 */
export declare class UkAssignmentCard extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
