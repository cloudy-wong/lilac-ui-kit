import { UkElement } from '../core/uk-element';
import './uk-badge';
type Column = {
    key: string;
    label: string;
    sortable?: boolean;
    align?: 'left' | 'center' | 'right';
    width?: string;
};
type Row = Record<string, unknown>;
/** uk-data-table：语义 table，支持列配置、排序（aria-sort）、行选择、加载骨架与空状态。 */
export declare class UkDataTable extends UkElement {
    static observedAttributes: string[];
    private _columns;
    private _rows;
    private selected;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get columns(): Column[];
    set columns(v: Column[]);
    get rows(): Row[];
    set rows(v: Row[]);
    attributeChangedCallback(name: string): void;
    private keyOf;
    private onSort;
    private onRowToggle;
    private toggleAll;
    private sortedRows;
    private cellHtml;
    private render;
}
export {};
