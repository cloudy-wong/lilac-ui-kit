import { UkElement } from '../core/uk-element';
/** uk-avatar：图片 / 首字母回退 / 状态点 / +N 堆叠计数，原创渐变底。 */
export declare class UkAvatar extends UkElement {
    static observedAttributes: string[];
    private img;
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private initials;
    private update;
}
