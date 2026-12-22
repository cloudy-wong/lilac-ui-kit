type Cleanup = () => void;
/** 在元素上播放 WAAPI 动画并登记，便于卸载或重播前取消。降级时直接应用终态。 */
export declare function animateElement(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation | null;
export declare function cancelAnimations(el: Element): void;
export declare function cancelAllAnimations(root: ParentNode): void;
/** 逐项 stagger 进入；清理函数会取消所有已创建的动画。 */
export declare function runStagger(elements: Element[], keyframes?: Keyframe[], options?: {
    duration?: number;
    stagger?: number;
    easing?: string;
}): Cleanup;
/** 数字滚动：使用 rAF 并返回取消函数；降级时立即显示最终值。 */
export declare function countUp(el: HTMLElement, from: number, to: number, options?: {
    duration?: number;
    format?: (n: number) => string;
}): Cleanup;
/** 延迟执行并返回清理函数。 */
export declare function afterDelay(fn: () => void, ms: number): Cleanup;
/** 账号/页面级清理辅助：移除监听与动画。 */
export declare function dispose(target: EventTarget, type: string, listener: EventListener, root?: ParentNode): void;
export {};
