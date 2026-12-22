import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..', '..');
const read = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf-8'));

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const KEYS = ['background', 'surface', 'surface-alt', 'text', 'text-muted', 'primary', 'on-primary', 'border', 'border-strong', 'success', 'warning', 'danger', 'info',
  'on-danger', 'on-success', 'on-warning', 'on-info'];
const PAIRS: Array<[string, string, number]> = [
  ['text', 'background', 4.5], ['text', 'surface', 4.5], ['text-muted', 'surface', 4.5], ['on-primary', 'primary', 4.5],
  ['text', 'surface-alt', 4.5], ['text-muted', 'background', 4.5], ['primary', 'background', 4.5], ['border-strong', 'surface', 3]
];
// 组件级配对：语义色作背景时，前景须用配套的 on-<key>。
// 暗色下语义色为浅色，用浅前景会让对比度掉到 2:1 以下（违反 WCAG AA）。
const COMPONENT_PAIRS: Array<[string, string, number]> = [
  ['on-primary', 'primary', 4.5], ['on-danger', 'danger', 4.5], ['on-success', 'success', 4.5],
  ['on-warning', 'warning', 4.5], ['on-info', 'info', 4.5]
];

describe('tokens contract', () => {
  const base = read('tokens/design-tokens.json');
  const themes = ['lavender', 'playful', 'saas-blue'].map((id) => ({ id, ...read(`tokens/themes/${id}.json`) }));

  it('design tokens include every required foundation group', () => {
    expect(base.schema_version).toBeTruthy();
    for (const key of ['color', 'typography', 'spacing', 'radius', 'shadow', 'grid', 'icon', 'motion']) expect(base[key]).toBeTruthy();
    expect(base.color.semantic['on-primary']).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it('all three themes share the exact semantic key set', () => {
    for (const theme of themes) {
      expect(Object.keys(theme.color.semantic).sort()).toEqual([...KEYS].sort());
      expect(Object.keys(theme.color.semantic).sort()).toEqual(Object.keys(base.color.semantic).sort());
    }
  });

  it.each(themes.map((t) => [t.id, t] as const))('%s meets WCAG contrast pairs', (_id, theme) => {
    for (const [fg, bg, min] of PAIRS) {
      expect(contrast(theme.color.semantic[fg], theme.color.semantic[bg]), `${fg}/${bg}`).toBeGreaterThanOrEqual(min);
    }
  });

  it.each(themes.map((t) => [t.id, t] as const))('%s pairs semantic backgrounds with their on-* foregrounds', (_id, theme) => {
    for (const [fg, bg, min] of COMPONENT_PAIRS) {
      expect(contrast(theme.color.semantic[fg], theme.color.semantic[bg]), `${fg}/${bg}`).toBeGreaterThanOrEqual(min);
    }
  });

  it('each theme provides modes.dark with the same semantic keys and AA contrast', () => {
    const darkMap = (base as unknown as { modes?: { dark?: Record<string, { semantic: Record<string, string> }> } }).modes?.dark;
    expect(darkMap).toBeTruthy();
    for (const theme of themes) {
      const dark = (theme as unknown as { modes?: { dark?: { semantic: Record<string, string> } } }).modes?.dark?.semantic;
      expect(dark, `${theme.id} modes.dark.semantic`).toBeTruthy();
      expect(Object.keys(dark!).sort()).toEqual([...KEYS].sort());
      for (const [fg, bg, min] of PAIRS) {
        expect(contrast(dark![fg], dark![bg]), `${theme.id} dark ${fg}/${bg}`).toBeGreaterThanOrEqual(min);
      }
      for (const [fg, bg, min] of COMPONENT_PAIRS) {
        expect(contrast(dark![fg], dark![bg]), `${theme.id} dark ${fg}/${bg}`).toBeGreaterThanOrEqual(min);
      }
      expect(darkMap![theme.id]?.semantic).toEqual(dark);
    }
  });

  it('motion tokens define durations, easings, reduced motion and cleanup policy', () => {
    const motion = read('tokens/motion-tokens.json');
    for (const key of ['duration', 'easing', 'distance', 'scale', 'stagger', 'spring', 'themes', 'reducedMotion', 'performance']) expect(motion[key]).toBeTruthy();
    expect(motion.performance.forbiddenProperties).toEqual(expect.arrayContaining(['width', 'height', 'top', 'left']));
    expect(motion.performance.cleanupRequired).toBe(true);
    expect(motion.reducedMotion.strategy).toBe('remove-transform-and-loop');
    expect(Object.keys(motion.themes)).toEqual(expect.arrayContaining(['lavender', 'playful', 'saas-blue']));
  });
});
