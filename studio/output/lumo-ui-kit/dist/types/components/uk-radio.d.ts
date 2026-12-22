import { UkElement } from '../core/uk-element';
/** uk-radio：radiogroup 键盘模型，跨 Shadow DOM 自行管理同 name 分组。 */
export declare class UkRadio extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private internals;
    constructor();
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get checked(): boolean;
    set checked(v: boolean);
    get value(): string;
    private peers;
    private select;
    private moveFocus;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private reflect;
}
