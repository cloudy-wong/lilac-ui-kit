/** 减少动态效果检测：同时尊重系统偏好与页面显式设置。 */
export declare function prefersReducedMotion(): boolean;
/** 订阅降级偏好的变化；返回清理函数（移除监听）。 */
export declare function subscribeReducedMotion(callback: (reduced: boolean) => void): () => void;
export declare function motionDuration(ms: number): number;
