/**
 * 渐进增强的视图过渡：支持 View Transitions API 且允许动效时使用，否则同步执行更新。
 * 返回的 Promise 始终 resolve，不因动画阻塞业务逻辑。
 */
export declare function withViewTransition(update: () => void | Promise<void>, name?: string): Promise<void>;
export declare function supportsViewTransitions(): boolean;
