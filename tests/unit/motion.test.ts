import { afterEach, describe, expect, it } from 'vitest';
import { animateElement, countUp, runStagger } from '../../src/motion/animate';
import { prefersReducedMotion, motionDuration, subscribeReducedMotion } from '../../src/motion/reduced-motion';

afterEach(() => {
  delete document.documentElement.dataset.lilacMotion;
});

describe('motion fallbacks', () => {
  it('detects reduced motion from the document preference', () => {
    delete document.documentElement.dataset.lilacMotion;
    expect(prefersReducedMotion()).toBe(false);
    document.documentElement.dataset.lilacMotion = 'reduced';
    expect(prefersReducedMotion()).toBe(true);
    expect(motionDuration(240)).toBeLessThan(1);
  });

  it('countUp writes the final value immediately when reduced', () => {
    document.documentElement.dataset.lilacMotion = 'reduced';
    const el = document.createElement('span');
    el.textContent = '0';
    const cancel = countUp(el, 0, 72, { duration: 320, format: (n) => `${Math.round(n)}%` });
    expect(el.textContent).toBe('72%');
    expect(typeof cancel).toBe('function');
    cancel();
  });

  it('animateElement and runStagger are no-ops under reduced motion', () => {
    document.documentElement.dataset.lilacMotion = 'reduced';
    const el = document.createElement('div');
    document.body.appendChild(el);
    expect(animateElement(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 })).toBeNull();
    const cleanup = runStagger([el, document.createElement('div')]);
    expect(typeof cleanup).toBe('function');
    cleanup();
    el.remove();
  });

  it('subscribes to motion changes and returns a working cleanup', () => {
    let calls = 0;
    const dispose = subscribeReducedMotion(() => { calls += 1; });
    document.dispatchEvent(new CustomEvent('lilac-motion-change', { detail: { mode: 'reduced' } }));
    expect(calls).toBe(1);
    dispose();
    document.dispatchEvent(new CustomEvent('lilac-motion-change', { detail: { mode: 'auto' } }));
    expect(calls).toBe(1);
  });
});
