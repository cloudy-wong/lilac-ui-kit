import { UkElement } from '../core/uk-element';
/** uk-app-shell：应用外壳，sidebar + topbar + main；支持折叠、移动端导航条与跳转主内容。 */
export declare class UkAppShell extends UkElement {
    static observedAttributes: string[];
    protected styles(): string;
    protected template(): string;
    protected onMount(): void;
    attributeChangedCallback(): void;
    private update;
}
