import { prefersReducedMotion } from './reduced-motion';

type ViewTransitionLike = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void>; skipTransition?: () => void };
type DocumentWithVT = Document & { startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionLike };

/**
 * 渐进增强的视图过渡：支持 View Transitions API 且允许动效时使用，否则同步执行更新。
 * 返回的 Promise 始终 resolve，不因动画阻塞业务逻辑。
 */
export function withViewTransition(update: () => void | Promise<void>, name = 'lilac-view'): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve(update()).then(() => undefined);
  const doc = document as DocumentWithVT;
  if (prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
    return Promise.resolve(update()).then(() => undefined);
  }
  document.documentElement.dataset.lilacViewTransition = name;
  try {
    const transition = doc.startViewTransition(update);
    return transition.finished.catch(() => undefined).then(() => {
      delete document.documentElement.dataset.lilacViewTransition;
    });
  } catch {
    delete document.documentElement.dataset.lilacViewTransition;
    return Promise.resolve(update()).then(() => undefined);
  }
}

export function supportsViewTransitions(): boolean {
  return typeof document !== 'undefined' && typeof (document as DocumentWithVT).startViewTransition === 'function';
}
