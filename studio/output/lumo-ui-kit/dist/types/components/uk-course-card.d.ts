import { UkElement } from '../core/uk-element';
import './uk-progress';
/** uk-course-card：课程卡，渐变封面与原创几何插画，支持 default/enrolled/locked/completed。 */
export declare class UkCourseCard extends UkElement {
    static observedAttributes: string[];
    private bar;
    private coverIcon;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
