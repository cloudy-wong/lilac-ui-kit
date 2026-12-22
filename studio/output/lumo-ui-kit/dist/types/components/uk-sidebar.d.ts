import { UkElement } from '../core/uk-element';
type NavItem = {
    label: string;
    icon?: string;
    href?: string;
    active?: boolean;
    badge?: string;
    id?: string;
};
/** uk-sidebar：可折叠图标导航，支持 items JSON / 数组属性、active 指示与徽标。 */
export declare class UkSidebar extends UkElement {
    static observedAttributes: string[];
    private _items;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get items(): NavItem[];
    set items(value: NavItem[]);
    attributeChangedCallback(name: string): void;
    private render;
}
export {};
