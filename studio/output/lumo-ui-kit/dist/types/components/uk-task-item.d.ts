import { UkElement } from '../core/uk-element';
/** uk-task-item：任务行，原生 checkbox 语义、可取消切换、优先级/截止日期与状态文本。 */
export declare class UkTaskItem extends UkElement {
    static observedAttributes: string[];
    private input;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    private syncFromState;
    attributeChangedCallback(): void;
    private sync;
}
