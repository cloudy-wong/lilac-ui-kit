import { UkElement } from '../core/uk-element';
/** uk-switch：role=switch，可取消变更事件，Enter/Space 切换。 */
export declare class UkSwitch extends UkElement {
    static formAssociated: boolean;
    static observedAttributes: string[];
    private button;
    private internals;
    constructor();
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get checked(): boolean;
    set checked(v: boolean);
    private toggle;
    formResetCallback(): void;
    attributeChangedCallback(): void;
    private sync;
}
