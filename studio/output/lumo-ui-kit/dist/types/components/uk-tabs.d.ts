import { UkElement, escapeHtml } from '../core/uk-element';
/** uk-tabs：以 data-tab-label 的直接子元素作为面板，生成 tablist 与滑动指示器。 */
export declare class UkTabs extends UkElement {
    static observedAttributes: string[];
    private uid;
    private panels;
    private tabButtons;
    private list;
    private indicator;
    private activeIndex;
    private onChange;
    private onResize;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    protected onUnmount(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private build;
    private select;
    private positionIndicator;
    private selectFromEvent;
    private onKeydown;
    /** 供外部设置选中面板（也会同步指示器位置）。 */
    selectTab(index: number): void;
}
export { escapeHtml };
