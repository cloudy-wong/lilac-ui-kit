export interface FocusEntry {
    host: HTMLElement;
    target: HTMLElement;
}
/** 按 DOM 顺序返回可聚焦条目；自定义元素取其 Shadow DOM 内首个可聚焦控件。 */
export declare function focusEntries(scope: HTMLElement, shadow?: ShadowRoot | null): FocusEntry[];
export declare function getFocusable(scope: HTMLElement, shadow?: ShadowRoot | null): HTMLElement[];
export declare function focusFirst(scope: HTMLElement, shadow?: ShadowRoot | null): boolean;
/** 找到元素本身或其 Shadow DOM 内可实际接收焦点的目标。 */
export declare function deepFocusable(element: HTMLElement): HTMLElement | null;
export declare function restoreFocus(element: Element | null): void;
/** 让 Tab 在 [first, last] 之间循环；返回是否已处理该事件。 */
export declare function trapTabKey(event: KeyboardEvent, scope: HTMLElement, shadow?: ShadowRoot | null): boolean;
