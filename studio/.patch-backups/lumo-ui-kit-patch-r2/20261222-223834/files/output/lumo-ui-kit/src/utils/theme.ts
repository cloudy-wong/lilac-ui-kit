export type ThemeId = 'lavender' | 'playful' | 'saas-blue';
export type MotionMode = 'auto' | 'reduced';

export const THEMES: ThemeId[] = ['lavender', 'playful', 'saas-blue'];
export const THEME_LABELS: Record<ThemeId, string> = {
  lavender: 'Lavender', playful: 'Playful', 'saas-blue': 'SaaS Blue'
};
const THEME_KEY = 'uk-theme';
const MOTION_KEY = 'uk-motion';

function safeGet(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function safeSet(key: string, value: string): void {
  try { window.localStorage.setItem(key, value); } catch { /* 存储不可用时静默降级 */ }
}

export function isTheme(value: string | null | undefined): value is ThemeId {
  return value === 'lavender' || value === 'playful' || value === 'saas-blue';
}

export function applyTheme(theme: ThemeId, options: { persist?: boolean; animate?: boolean } = {}): void {
  const root = document.documentElement;
  const changed = root.dataset.ukTheme !== theme;
  if (options.animate && changed && currentMotionMode() !== 'reduced') {
    root.classList.add('uk-theme-transition');
    window.setTimeout(() => root.classList.remove('uk-theme-transition'), 240);
  }
  root.dataset.ukTheme = theme;
  if (options.persist) safeSet(THEME_KEY, theme);
  document.dispatchEvent(new CustomEvent('uk-theme-change', { detail: { theme } }));
}

export function initTheme(): ThemeId {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('theme');
  const stored = safeGet(THEME_KEY);
  const theme: ThemeId = isTheme(fromUrl) ? fromUrl : isTheme(stored) ? stored : 'lavender';
  applyTheme(theme, { animate: false });
  return theme;
}

export function currentMotionMode(): MotionMode {
  return document.documentElement.dataset.ukMotion === 'reduced' ? 'reduced' : 'auto';
}

export function applyMotionMode(mode: MotionMode, options: { persist?: boolean } = {}): void {
  const root = document.documentElement;
  if (mode === 'reduced') root.dataset.ukMotion = 'reduced';
  else delete root.dataset.ukMotion;
  if (options.persist) safeSet(MOTION_KEY, mode);
  document.dispatchEvent(new CustomEvent('uk-motion-change', { detail: { mode } }));
}

export function initMotion(): MotionMode {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('motion');
  const stored = safeGet(MOTION_KEY);
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const mode: MotionMode = fromUrl === 'reduced' || stored === 'reduced' || (prefersReduced && stored !== 'auto') ? 'reduced' : 'auto';
  applyMotionMode(mode, { persist: false });
  return mode;
}
