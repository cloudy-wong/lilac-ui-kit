import { UkElement } from '../core/uk-element';
/** uk-textarea：多行输入，带字符计数、校验与表单关联。 */
export declare class UkTextarea extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private uid;
    private textarea;
    private internals;
    constructor();
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get value(): string;
    set value(next: string);
    get name(): string;
    formResetCallback(): void;
    focus(options?: FocusOptions): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private updateCounter;
    private updateValidity;
    private update;
}
