import { UkElement } from '../core/uk-element';
/** uk-skeleton：文本/标题/圆形/矩形/卡片/列表行骨架，shimmer 使用 transform 扫光，可降级。 */
export declare class UkSkeleton extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private bone;
    private render;
}
