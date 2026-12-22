export type ThemeId = 'lavender' | 'playful' | 'saas-blue';
export type MotionMode = 'auto' | 'reduced';

export const THEMES: ThemeId[] = ['lavender', 'playful', 'saas-blue'];
export const THEME_LABELS: Record<ThemeId, string> = {
  lavender: 'Lavender', playful: 'Playful', 'saas-blue': 'SaaS Blue'
};
const THEME_KEY = 'lilac-theme';
const MOTION_KEY = 'lilac-motion';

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
  const changed = root.dataset.lilacTheme !== theme;
  if (options.animate && changed && currentMotionMode() !== 'reduced') {
    root.classList.add('lilac-theme-transition');
    window.setTimeout(() => root.classList.remove('lilac-theme-transition'), 240);
  }
  root.dataset.lilacTheme = theme;
  if (options.persist) safeSet(THEME_KEY, theme);
  document.dispatchEvent(new CustomEvent('lilac-theme-change', { detail: { theme } }));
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
  return document.documentElement.dataset.lilacMotion === 'reduced' ? 'reduced' : 'auto';
}

export function applyMotionMode(mode: MotionMode, options: { persist?: boolean } = {}): void {
  const root = document.documentElement;
  if (mode === 'reduced') root.dataset.lilacMotion = 'reduced';
  else delete root.dataset.lilacMotion;
  if (options.persist) safeSet(MOTION_KEY, mode);
  document.dispatchEvent(new CustomEvent('lilac-motion-change', { detail: { mode } }));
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

export type ModeId = 'light' | 'dark' | 'auto';
export const MODES: ModeId[] = ['light', 'dark', 'auto'];
export const MODE_LABELS: Record<ModeId, string> = { light: '亮', dark: '暗', auto: '跟随系统' };
const MODE_KEY = 'lilac-mode';

export function isMode(value: string | null | undefined): value is ModeId {
  return value === 'light' || value === 'dark' || value === 'auto';
}

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;
}

/** 把用户选择（light/dark/auto）解析为实际生效的明暗。 */
export function resolveMode(mode: ModeId): 'light' | 'dark' {
  return mode === 'auto' ? (systemPrefersDark() ? 'dark' : 'light') : mode;
}

export function currentMode(): ModeId {
  const v = document.documentElement.dataset.lilacMode;
  return isMode(v) ? v : 'auto';
}

/** 应用明暗模式：data-lilac-mode 记录用户选择，data-lilac-resolved 记录实际生效值供 CSS 使用。 */
export function applyMode(mode: ModeId, options: { persist?: boolean } = {}): void {
  const root = document.documentElement;
  const resolved = resolveMode(mode);
  root.dataset.lilacMode = mode;
  root.dataset.lilacResolved = resolved;
  if (options.persist) safeSet(MODE_KEY, mode);
  document.dispatchEvent(new CustomEvent('lilac-mode-change', { detail: { mode, resolved } }));
}

/** 初始化明暗模式：URL ?mode= 优先，其次 localStorage 的 lilac-mode，默认跟随系统。 */
export function initMode(): ModeId {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('mode');
  const stored = safeGet(MODE_KEY);
  const mode: ModeId = isMode(fromUrl) ? fromUrl : isMode(stored) ? stored : 'auto';
  applyMode(mode, { persist: false });
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq && typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', () => {
      if (currentMode() === 'auto') applyMode('auto', { persist: false });
    });
  }
  return mode;
}
