import { UkElement } from '../core/uk-element';
type TimelineEvent = {
    id: string;
    title: string;
    day: number | string;
    start: string;
    duration: number;
    tone?: string;
    location?: string;
};
/**
 * uk-schedule-timeline：周/日视图时间网格，事件块使用绝对定位 + 语义按钮；支持 now-line、空、加载。
 * 事件数据通过 events 属性（数组或 JSON 字符串）提供：{ id,title,day(0-4),start:"09:00",duration(分钟),tone,location }。
 */
export declare class UkScheduleTimeline extends UkElement {
    static observedAttributes: string[];
    private _events;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    get events(): TimelineEvent[];
    set events(value: TimelineEvent[]);
    protected attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
    private startDate;
    private render;
}
export {};
