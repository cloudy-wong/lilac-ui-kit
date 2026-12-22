import { UkElement } from '../core/uk-element';
type Crumb = {
    label: string;
    href?: string;
};
/** uk-breadcrumb：通过 items 属性（JSON）或 items 属性对象提供层级路径，末项为当前页。 */
export declare class UkBreadcrumb extends UkElement {
    static observedAttributes: string[];
    private _items;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get items(): Crumb[];
    set items(value: Crumb[]);
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private render;
}
export {};
