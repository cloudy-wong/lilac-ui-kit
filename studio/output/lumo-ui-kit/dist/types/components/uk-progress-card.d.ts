import { UkElement } from '../core/uk-element';
import './uk-progress';
/** uk-progress-card：课程/任务进度卡，包含标题、说明、进度条、状态徽标与操作插槽。 */
export declare class UkProgressCard extends UkElement {
    static observedAttributes: string[];
    private progressEl;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
