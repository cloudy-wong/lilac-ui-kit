import { UkElement } from '../core/uk-element';
/** uk-dropdown：菜单按钮 + 浮层菜单；方向键/Home/End/Esc 导航，关闭归还焦点。 */
export declare class UkDropdown extends UkElement {
    static observedAttributes: string[];
    private uid;
    private triggerSlot;
    private menu;
    private triggerEl;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    /** 外部设置/移除 open 属性时同步菜单显隐；placement 与 disabled 变化做局部更新。 */
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private get trigger();
    /** 触发元素本身与内部原生按钮（例如 uk-button 的 Shadow DOM button）同步 ARIA 与焦点。 */
    private triggerFocusTarget;
    private setTriggerAria;
    private bindTrigger;
    private items;
    private syncItems;
    private open;
    private close;
    private onOutside;
    private onKeydown;
}
