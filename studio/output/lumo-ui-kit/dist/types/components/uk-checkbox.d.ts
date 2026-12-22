import { UkElement } from '../core/uk-element';
/** uk-checkbox：原生复选语义 + 自绘勾选，支持 indeterminate 与表单关联。 */
export declare class UkCheckbox extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private input;
    private internals;
    private syncing;
    constructor();
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get checked(): boolean;
    set checked(v: boolean);
    formResetCallback(): void;
    attributeChangedCallback(name: string): void;
    private sync;
}
