import { UkElement } from '../core/uk-element';
type Chip = {
    id: string;
    label: string;
    active?: boolean;
};
/** uk-filter-bar：搜索 + 可切换筛选标签 + 清除全部 + 可选更多筛选插槽。 */
export declare class UkFilterBar extends UkElement {
    static observedAttributes: string[];
    private uid;
    private _chips;
    private searchInput;
    private active;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get chips(): Chip[];
    set chips(v: Chip[]);
    get query(): string;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private renderChips;
    private emitChange;
    private syncButtons;
    private clearAll;
}
export {};
