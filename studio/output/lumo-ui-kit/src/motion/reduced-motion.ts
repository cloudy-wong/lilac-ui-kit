/** 减少动态效果检测：同时尊重系统偏好与页面显式设置。 */
export function prefersReducedMotion(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  if (document.documentElement.dataset.ukMotion === 'reduced') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/** 订阅降级偏好的变化；返回清理函数（移除监听）。 */
export function subscribeReducedMotion(callback: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMedia = (event: MediaQueryListEvent) => callback(event.matches || document.documentElement.dataset.ukMotion === 'reduced');
  const onCustom = () => callback(prefersReducedMotion());
  mql?.addEventListener?.('change', onMedia);
  document.addEventListener('uk-motion-change', onCustom);
  return () => {
    mql?.removeEventListener?.('change', onMedia);
    document.removeEventListener('uk-motion-change', onCustom);
  };
}

export function motionDuration(ms: number): number {
  return prefersReducedMotion() ? 0.01 : ms;
}
