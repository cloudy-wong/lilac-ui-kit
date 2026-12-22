import { UkElement, escapeHtml } from '../core/uk-element';
/** uk-input：表单关联输入框，支持 label、helper、error、clear、prefix/suffix 与校验。 */
export declare class UkInput extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private uid;
    private input;
    private verbatim;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get value(): string;
    set value(next: string);
    get name(): string;
    get disabled(): boolean;
    set disabled(v: boolean);
    get invalid(): boolean;
    set invalid(v: boolean);
    formResetCallback(): void;
    focus(options?: FocusOptions): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private syncClear;
    private update;
    private internals;
    constructor();
}
export { escapeHtml };
