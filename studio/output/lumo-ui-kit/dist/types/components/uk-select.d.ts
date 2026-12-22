import { UkElement } from '../core/uk-element';
/** uk-select：基于原生 select 的增强封装，支持 label/helper/error、表单关联与动态 options。 */
export declare class UkSelect extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private uid;
    private select;
    private internals;
    private _options;
    constructor();
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get options(): Array<{
        label: string;
        value: string;
        disabled?: boolean;
    }>;
    set options(list: Array<{
        label: string;
        value: string;
        disabled?: boolean;
    }>);
    get value(): string;
    set value(next: string);
    private readLightOptions;
    private populate;
    formResetCallback(): void;
    attributeChangedCallback(name: string): void;
    private update;
}
