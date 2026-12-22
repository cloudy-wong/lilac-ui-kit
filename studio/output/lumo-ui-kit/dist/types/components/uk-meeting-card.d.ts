import { UkElement } from '../core/uk-element';
import './uk-avatar';
/** uk-meeting-card：会议卡，显示标题、时间/时长/地点、参会人头像与操作插槽。 */
export declare class UkMeetingCard extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
