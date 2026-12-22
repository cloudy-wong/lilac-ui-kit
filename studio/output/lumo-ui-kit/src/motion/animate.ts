import { prefersReducedMotion } from './reduced-motion';

type Cleanup = () => void;
const running = new WeakMap<Element, Set<Animation>>();

/** 在元素上播放 WAAPI 动画并登记，便于卸载或重播前取消。降级时直接应用终态。 */
export function animateElement(
  el: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
): Animation | null {
  if (prefersReducedMotion()) return null;
  if (typeof (el as HTMLElement).animate !== 'function') return null;
  cancelAnimations(el);
  let anim: Animation | null = null;
  try {
    anim = (el as HTMLElement).animate(keyframes, { ...options, fill: options.fill ?? 'both' });
  } catch {
    return null;
  }
  let set = running.get(el);
  if (!set) { set = new Set(); running.set(el, set); }
  set.add(anim);
  const release = () => {
    set?.delete(anim as Animation);
    if (set && set.size === 0) running.delete(el);
  };
  anim.finished.then(release).catch(release);
  return anim;
}

export function cancelAnimations(el: Element): void {
  const set = running.get(el);
  if (!set) return;
  set.forEach((anim) => { try { anim.cancel(); } catch { /* noop */ } });
  running.delete(el);
}

export function cancelAllAnimations(root: ParentNode): void {
  root.querySelectorAll('*').forEach((el) => cancelAnimations(el));
}

/** 逐项 stagger 进入；清理函数会取消所有已创建的动画。 */
export function runStagger(
  elements: Element[],
  keyframes: Keyframe[] = [
    { opacity: 0, transform: 'translateY(8px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ],
  options: { duration?: number; stagger?: number; easing?: string } = {}
): Cleanup {
  if (prefersReducedMotion()) return () => {};
  const duration = options.duration ?? 240;
  const stagger = options.stagger ?? 50;
  const easing = options.easing ?? 'cubic-bezier(0, 0, 0.2, 1)';
  const animations: Animation[] = [];
  elements.forEach((el, index) => {
    const anim = animateElement(el, keyframes, { duration, delay: index * stagger, easing });
    if (anim) animations.push(anim);
  });
  return () => animations.forEach((anim) => { try { anim.cancel(); } catch { /* noop */ } });
}

/** 数字滚动：使用 rAF 并返回取消函数；降级时立即显示最终值。 */
export function countUp(
  el: HTMLElement,
  from: number,
  to: number,
  options: { duration?: number; format?: (n: number) => string } = {}
): Cleanup {
  const format = options.format ?? ((n: number) => String(Math.round(n)));
  if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
    el.textContent = format(to);
    return () => {};
  }
  const duration = options.duration ?? 320;
  let raf = 0;
  let startTime = 0;
  let cancelled = false;
  const step = (time: number) => {
    if (cancelled) return;
    if (!startTime) startTime = time;
    const progress = Math.min(1, (time - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = format(from + (to - from) * eased);
    if (progress < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => { cancelled = true; cancelAnimationFrame(raf); };
}

/** 延迟执行并返回清理函数。 */
export function afterDelay(fn: () => void, ms: number): Cleanup {
  const id = window.setTimeout(fn, ms);
  return () => window.clearTimeout(id);
}

/** 账号/页面级清理辅助：移除监听与动画。 */
export function dispose(target: EventTarget, type: string, listener: EventListener, root?: ParentNode): void {
  target.removeEventListener(type, listener);
  if (root) cancelAllAnimations(root);
}
